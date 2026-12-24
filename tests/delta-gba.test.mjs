import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { registerHooks } from 'node:module'
import path from 'node:path'
import vm from 'node:vm'
import test from 'node:test'

const root = new URL('../scripts/Delta-GBA/', import.meta.url)
const nativePath = 'data:text/javascript,export%20%7Bdefault%20as%20Path%7D%20from%20%22node:path/posix%22'
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.startsWith(root.href)) {
      if (specifier === 'scripting') return nextResolve(nativePath, context)
      if (specifier === 'node:fs/promises') {
        return nextResolve('data:text/javascript,export const open = (...args) => globalThis.openRomFixture(...args)', context)
      }
      if (specifier.startsWith('./')) return nextResolve(specifier + '.ts', context)
    }
    return nextResolve(specifier, context)
  },
})
const storage = await import(new URL('storage-bridge.ts', root))
const { buildEmulatorHtml } = await import(new URL('emulator-html.ts', root))
const { EMU_JS_SOURCE, EMU_WASM_BASE64, EMU_WASM_BYTE_LENGTH } = await import(new URL('emu-core.ts', root))
const { audioInputStep, buildGbaColorTable } = await import(new URL('playback.ts', root))
hooks.deregister()

const documents = '/Documents'
const roms = path.join(documents, 'DeltaGBA', 'roms')
const files = new Map()
const data = (bytes) => ({
  size: bytes.length,
  slice: (start, end) => data(bytes.subarray(start, end)),
  toUint8Array: () => bytes,
  toBase64String: () => bytes.toString('base64'),
})

globalThis.FileManager = {
  documentsDirectory: documents,
  exists: async (file) => files.has(file),
  createDirectory: async (directory) => files.set(directory, null),
  isFile: async (file) => Buffer.isBuffer(files.get(file)),
  stat: async (file) => ({ size: files.get(file)?.length, modificationDate: 1 }),
  readDirectory: async (directory) => [...files.keys()]
    .filter((file) => path.dirname(file) === directory),
  readAsData: async (file) => data(files.get(file)),
  writeAsData: async (file, value) => files.set(file, Buffer.from(value.toBase64String(), 'base64')),
  remove: async (file) => files.delete(file),
  rename: async (source, target) => {
    assert.ok(files.has(source))
    assert.ok(!files.has(target))
    files.set(target, files.get(source))
    files.delete(source)
  },
}
globalThis.Data = { fromBase64String: (base64) => data(Buffer.from(base64, 'base64')) }
globalThis.Crypto = {
  sha256: (value) => ({ toHexString: () => createHash('sha256').update(value.toUint8Array()).digest('hex') }),
}
globalThis.Dialog = { confirm: async () => true }
globalThis.openRomFixture = async (file) => ({
  async read(buffer, offset, length, position) {
    const bytes = files.get(file).subarray(position, position + length)
    buffer.set(bytes, offset)
    return { bytesRead: bytes.length, buffer }
  },
  async close() {},
})

test('the packaged HTML contains executable scripts and a local single-threaded WASM core', () => {
  const html = buildEmulatorHtml(storage.DEFAULT_PREFS)
  for (const [, source] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(source)
  assert.match(html, /wasmBinary: base64ToUint8Array/)
  const binary = Buffer.from(EMU_WASM_BASE64, 'base64')
  assert.equal(binary.length, EMU_WASM_BYTE_LENGTH)
  assert.ok(WebAssembly.validate(binary))
})

test('the WASM core resumes a serialized game and keeps the newer battery bytes', async () => {
  const core = {
    Module: {
      wasmBinary: Buffer.from(EMU_WASM_BASE64, 'base64'),
      print() {},
    },
    console,
    writeAudio() {},
    TextDecoder,
    TextEncoder,
  }
  const ready = new Promise((resolve) => { core.wasmReady = resolve })
  vm.runInNewContext(EMU_JS_SOURCE, core)
  await ready
  const module = core.Module
  const heap = module.HEAPU8
  const rom = module._emuGetSymbol(1)
  const battery = module._emuGetSymbol(2)
  const framebuffer = module._emuGetSymbol(3)
  const state = module._emuGetSymbol(5)
  // A synthetic GBA cartridge runs one ARM branch to itself. No external ROM is needed.
  heap.set([0xfe, 0xff, 0xff, 0xea], rom)
  heap.set(Buffer.from('TEST PROGRAMTEST'), rom + 0xa0)
  heap[rom + 0xb2] = 0x96
  module._emuLoadROM(0xc0)
  module._emuResetCpu()
  module._emuRunFrame(0)
  const size = module._emuWriteState()
  assert.equal(size, module._emuStateSize())
  assert.ok(size > 0)
  const snapshot = heap.slice(state, state + size)
  const pixels = heap.slice(framebuffer, framebuffer + 240 * 160 * 4)
  module._emuRunFrame(1)
  heap[battery] = 0x37
  heap.set(snapshot, state)
  assert.equal(module._emuReadState(size - 1), 0)
  assert.equal(module._emuReadState(size), 1)
  assert.equal(heap[battery], 0x37)
  assert.deepEqual(heap.slice(framebuffer, framebuffer + pixels.length), pixels)
  module._emuRunFrame(0)
})

test('the game library handles either form of directory listing and skips .gba directories', async () => {
  const rom = Buffer.alloc(0xc0)
  rom.write('BPEJ01', 0xac)
  rom[0xb2] = 0x96
  files.set(path.join(roms, 'test.gba'), rom)
  await storage.saveBatteryBase64('BPEJ01', Buffer.alloc(128 * 1024, 0x9b).toString('base64'))
  files.set(path.join(roms, 'directory.gba'), null)
  const readDirectory = FileManager.readDirectory
  const open = globalThis.openRomFixture
  let headerReads = 0
  globalThis.openRomFixture = (...args) => {
    headerReads++
    return open(...args)
  }
  try {
    const library = await storage.listRoms()
    assert.deepEqual(library.map((entry) => entry.fileName), ['test.gba'])
    assert.equal(library[0].gameId, 'BPEJ01')
    assert.equal(library[0].battery.size, 128 * 1024)
    FileManager.readDirectory = async (directory) => (await readDirectory(directory)).map((file) => path.basename(file))
    assert.deepEqual((await storage.listRoms()).map((entry) => entry.fileName), ['test.gba'])
    assert.equal(headerReads, 1)
  } finally {
    FileManager.readDirectory = readDirectory
    globalThis.openRomFixture = open
  }
})

test('ROM chunks preserve exact bytes, including the last partial chunk', async () => {
  const rom = Buffer.alloc(2 * 1024 * 1024 + 19, 0xe7)
  rom[0xb2] = 0x96
  rom[1024 * 1024] = 0x23
  files.set(path.join(roms, 'chunk.gba'), rom)
  try {
    const meta = await storage.getRomMeta('chunk.gba')
    assert.equal(meta.size, rom.length)
    assert.equal(meta.romDigest, createHash('sha256').update(rom).digest('hex'))
    assert.equal(meta.chunkSize, 1024 * 1024)
    const bytes = []
    for (let offset = 0; offset < meta.size; offset += meta.chunkSize) {
      const chunk = await storage.readRomChunk(meta.fileName, offset, meta.chunkSize)
      bytes.push(Buffer.from(chunk.base64, 'base64'))
    }
    assert.equal(bytes.at(-1).length, 19)
    assert.deepEqual(Buffer.concat(bytes), rom)
  } finally {
    storage.releaseRomCache()
  }
})

test('instant states are listed with a date and preview and require the same ROM', async () => {
  const fileName = 'test.gba'
  const digest = '1'.repeat(64)
  const state = Buffer.from('serialized CPU state').toString('base64')
  const preview = Buffer.from('local preview').toString('base64')
  const id = await storage.writeSaveState(fileName, digest, state, preview)
  const { states: [entry] } = await storage.listSaveStates(fileName)
  assert.deepEqual(entry, { id, savedAt: Number(id.slice(0, 13)) })
  assert.equal(await storage.readStatePreview(fileName, id), preview)
  assert.equal(await storage.readSaveState(fileName, id, digest), state)
  await assert.rejects(storage.readSaveState(fileName, id, '2'.repeat(64)), /ROM 不匹配/)
  assert.equal((await storage.listRoms()).find((game) => game.fileName === fileName).previewId, id)
  await storage.removeSaveState(fileName, id)
  assert.deepEqual((await storage.listSaveStates(fileName)).states, [])
  assert.ok(await storage.getBatteryInfo('BPEJ01'))
})

test('the automatic resume slot rolls forward independently of manual states and battery backups', async (context) => {
  let time = 1_700_000_000_000
  context.mock.method(Date, 'now', () => time++)
  const fileName = 'test.gba'
  const digest = '3'.repeat(64)
  const first = Buffer.from('first position').toString('base64')
  const latest = Buffer.from('latest position').toString('base64')
  const manual = await storage.writeSaveState(fileName, digest, first, '')
  const oldResume = await storage.writeSaveState(fileName, digest, first, '', true)
  const resumeId = await storage.writeSaveState(fileName, digest, latest, '', true)
  const saves = await storage.listSaveStates(fileName)
  assert.equal(saves.resume.id, resumeId)
  assert.deepEqual(saves.states.map(({ id }) => id), [manual])
  assert.equal(await storage.readSaveState(fileName, resumeId, digest), latest)
  await assert.rejects(storage.readSaveState(fileName, oldResume, digest), /未找到/)
  const original = await storage.loadSaveBase64('BPEJ01')
  await storage.backupBattery('BPEJ01')
  await storage.saveBatteryBase64('BPEJ01', latest)
  assert.equal((await storage.loadSaveBase64('BPEJ01')).base64, latest)
  assert.equal(files.get(path.join(documents, 'DeltaGBA', 'saves', 'BPEJ01.sav.bak')).toString('base64'), original.base64)
})

test('audio queue correction holds its target under sustained hardware clock drift', () => {
  for (const drift of [-0.003, 0.003]) {
    let queued = 2048
    for (let block = 0; block < 40_000; block++) {
      queued += 1024 * (1 + drift - audioInputStep(queued, 2048))
      assert.ok(queued > 1500 && queued < 2800)
    }
  }
  assert.equal(audioInputStep(2048, 2048), 1)
})

test('the GBA LCD color table preserves black and softens saturated primaries', () => {
  const table = buildGbaColorTable()
  assert.deepEqual([...table.slice(0, 3)], [0, 0, 0])
  const pureRed = (31 << 10) * 3
  assert.ok(table[pureRed] < 255)
  assert.ok(table[pureRed + 1] > 0)
  assert.ok(table[pureRed] > table[pureRed + 2])
})

test('battery load, manual write, export and import share the same bytes and path', async () => {
  const gameId = 'TEST01'
  const first = Buffer.alloc(storage.BATTERY_BYTES, 0xf3)
  const replacement = Buffer.alloc(128 * 1024, 0xb6)
  let exportBytes
  let stopCount = 0
  globalThis.DocumentPicker = {
    exportFiles: async ({ files: [file] }) => {
      exportBytes = Buffer.from(file.data.toBase64String(), 'base64')
      return [file.name]
    },
    pickFiles: async () => ['/tmp/replacement.sav'],
    stopAcessingSecurityScopedResources: () => { stopCount++ },
  }
  files.set('/tmp/replacement.sav', replacement)
  assert.deepEqual(await storage.loadSaveBase64(gameId), { exists: false })
  assert.deepEqual(await storage.saveBatteryBase64(gameId, first.toString('base64')), { ok: true })
  assert.equal((await storage.exportSave(gameId)).ok, true)
  assert.deepEqual(exportBytes, first)
  assert.equal((await storage.importSave(gameId)).ok, true)
  assert.equal(stopCount, 1)
  assert.deepEqual(files.get(path.join(documents, 'DeltaGBA', 'saves', gameId + '.sav')), replacement)
  assert.equal((await storage.loadSaveBase64(gameId)).base64, replacement.toString('base64'))
})
