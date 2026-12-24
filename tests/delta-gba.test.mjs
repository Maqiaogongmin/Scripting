import assert from 'node:assert/strict'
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
      if (specifier.startsWith('./')) return nextResolve(specifier + '.ts', context)
    }
    return nextResolve(specifier, context)
  },
})
const storage = await import(new URL('storage-bridge.ts', root))
const { buildEmulatorHtml } = await import(new URL('emulator-html.ts', root))
const { EMU_WASM_BASE64, EMU_WASM_BYTE_LENGTH } = await import(new URL('emu-core.ts', root))
hooks.deregister()

const documents = '/Documents'
const roms = path.join(documents, 'DeltaGBA', 'roms')
const files = new Map()
const data = (bytes) => ({
  size: bytes.length,
  slice: (start, end) => data(bytes.subarray(start, end)),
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
}
globalThis.Data = { fromBase64String: (base64) => data(Buffer.from(base64, 'base64')) }

test('the packaged HTML contains executable scripts and a local single-threaded WASM core', () => {
  const html = buildEmulatorHtml(storage.DEFAULT_PREFS)
  for (const [, source] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(source)
  assert.match(html, /wasmBinary: base64ToUint8Array/)
  const binary = Buffer.from(EMU_WASM_BASE64, 'base64')
  assert.equal(binary.length, EMU_WASM_BYTE_LENGTH)
  assert.ok(WebAssembly.validate(binary))
})

test('the game library handles either form of directory listing and skips .gba directories', async () => {
  files.set(path.join(roms, 'test.gba'), Buffer.alloc(32))
  files.set(path.join(roms, 'directory.gba'), null)
  const readDirectory = FileManager.readDirectory
  try {
    assert.deepEqual((await storage.listRoms()).map((entry) => entry.fileName), ['test.gba'])
    FileManager.readDirectory = async (directory) => (await readDirectory(directory)).map((file) => path.basename(file))
    assert.deepEqual((await storage.listRoms()).map((entry) => entry.fileName), ['test.gba'])
  } finally {
    FileManager.readDirectory = readDirectory
  }
})

test('ROM chunks preserve exact bytes, including the last partial chunk', async () => {
  const rom = Buffer.alloc(2 * 1024 * 1024 + 19, 0xe7)
  rom[1024 * 1024] = 0x23
  files.set(path.join(roms, 'chunk.gba'), rom)
  try {
    const meta = await storage.getRomMeta('chunk.gba')
    assert.equal(meta.size, rom.length)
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
