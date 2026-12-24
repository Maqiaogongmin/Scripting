import { Path } from "scripting"

export interface RomEntry {
  fileName: string
  displayName: string
  size: number
  modifiedAt: number
}

export interface EmulatorPrefs {
  skin: "purple" | "silver" | "midnight" | "atomic"
  soundEnabled: boolean
  hapticsEnabled: boolean
  showFps: boolean
  lastRom?: string
}

export const DEFAULT_PREFS: EmulatorPrefs = {
  skin: "purple",
  soundEnabled: true,
  hapticsEnabled: true,
  showFps: false,
}

const PREFS_KEY = "delta_gba_prefs_v1"
const CHEATS_PREFIX = "delta_gba_cheats_v1_"
const MAX_ROM_BYTES = 32 * 1024 * 1024
const CHUNK_BYTES = 1024 * 1024 // 1 MB per IPC chunk
export const BATTERY_BYTES = 0x20000 + 0x2000

let cachedRomName: string | null = null
let cachedRomData: Data | null = null

function getRootDir(): string {
  return Path.join(FileManager.documentsDirectory, "DeltaGBA")
}

function getRomsDir(): string {
  return Path.join(getRootDir(), "roms")
}

function getSavesDir(): string {
  return Path.join(getRootDir(), "saves")
}

export async function ensureDirectories(): Promise<void> {
  const dirs = [getRootDir(), getRomsDir(), getSavesDir()]
  for (const dir of dirs) {
    if (!(await FileManager.exists(dir))) {
      await FileManager.createDirectory(dir, true)
    }
  }
}

export function sanitizeFileName(raw: string): string {
  const base = Path.basename(raw || "").trim()
  const cleaned = base.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_")
  return cleaned || "game.gba"
}

export function sanitizeGameId(raw: string): string {
  const cleaned = (raw || "unknown")
    .trim()
    .replace(/[^a-zA-Z0-9._\-\u4e00-\u9fff]/g, "_")
    .slice(0, 80)
  return cleaned || "unknown"
}

function stripGbaExtension(fileName: string): string {
  return fileName.replace(/\.gba$/i, "")
}

export function loadPrefs(): EmulatorPrefs {
  try {
    const raw = Storage.get<string>(PREFS_KEY)
    if (typeof raw === "string" && raw.trim().startsWith("{")) {
      const parsed = JSON.parse(raw)
      return {
        skin: ["purple", "silver", "midnight", "atomic"].includes(parsed.skin)
          ? parsed.skin
          : DEFAULT_PREFS.skin,
        soundEnabled:
          typeof parsed.soundEnabled === "boolean"
            ? parsed.soundEnabled
            : DEFAULT_PREFS.soundEnabled,
        hapticsEnabled:
          typeof parsed.hapticsEnabled === "boolean"
            ? parsed.hapticsEnabled
            : DEFAULT_PREFS.hapticsEnabled,
        showFps:
          typeof parsed.showFps === "boolean"
            ? parsed.showFps
            : DEFAULT_PREFS.showFps,
        lastRom: typeof parsed.lastRom === "string" ? parsed.lastRom : undefined,
      }
    }
  } catch {
    // Fall back to defaults.
  }
  return { ...DEFAULT_PREFS }
}

export function savePrefs(patch: Partial<EmulatorPrefs>): EmulatorPrefs {
  const next: EmulatorPrefs = { ...loadPrefs(), ...patch }
  Storage.set(PREFS_KEY, JSON.stringify(next))
  return next
}

export function loadCheats(gameId: string): string {
  try {
    const val = Storage.get<string>(CHEATS_PREFIX + sanitizeGameId(gameId))
    return typeof val === "string" ? val : ""
  } catch {
    return ""
  }
}

export function saveCheats(gameId: string, code: string): void {
  Storage.set(CHEATS_PREFIX + sanitizeGameId(gameId), String(code || ""))
}

export async function listRoms(): Promise<RomEntry[]> {
  await ensureDirectories()
  const romsDir = getRomsDir()
  const rawNames = await FileManager.readDirectory(romsDir)

  const entries: RomEntry[] = []
  for (const rawEntry of rawNames) {
    const fullPath = Path.isAbsolute(rawEntry) ? rawEntry : Path.join(romsDir, rawEntry)
    const name = Path.basename(fullPath)
    if (!name.toLowerCase().endsWith(".gba")) continue
    try {
      if (!(await FileManager.isFile(fullPath))) continue
      const st = await FileManager.stat(fullPath)
      entries.push({
        fileName: name,
        displayName: stripGbaExtension(name),
        size: st.size,
        modifiedAt: st.modificationDate || 0,
      })
    } catch {
      // Skip unreadable entries.
    }
  }

  entries.sort((a, b) => b.modifiedAt - a.modifiedAt || a.displayName.localeCompare(b.displayName))
  return entries
}

export async function importRomFromPicker(): Promise<{
  cancelled?: boolean
  error?: string
  rom?: RomEntry
}> {
  await ensureDirectories()
  try {
    const picked = await DocumentPicker.pickFiles({
      allowsMultipleSelection: false,
      shouldShowFileExtensions: true,
    })
    if (!picked || picked.length === 0) {
      return { cancelled: true }
    }
    const srcPath = picked[0]
    const safeName = sanitizeFileName(Path.basename(srcPath))
    if (!safeName.toLowerCase().endsWith(".gba")) {
      return { error: "请选择 .gba 格式的游戏 ROM 文件。" }
    }
    const st = await FileManager.stat(srcPath)
    if (st.size <= 0 || st.size > MAX_ROM_BYTES) {
      return { error: "ROM 文件大小异常（需在 1B 到 32MB 之间）。" }
    }

    const dstPath = Path.join(getRomsDir(), safeName)
    // The picker may return a path already in the library.
    if (srcPath !== dstPath) {
      if (await FileManager.exists(dstPath)) {
        return { error: "游戏库已有同名 ROM。请重命名要导入的文件。" }
      }
      await FileManager.copyFile(srcPath, dstPath)
    }

    const dstStat = await FileManager.stat(dstPath)
    return {
      rom: {
        fileName: safeName,
        displayName: stripGbaExtension(safeName),
        size: dstStat.size,
        modifiedAt: dstStat.modificationDate || Date.now(),
      },
    }
  } catch (err) {
    return { error: `导入失败：${String(err)}` }
  } finally {
    try {
      DocumentPicker.stopAcessingSecurityScopedResources()
    } catch {
      // Ignore cleanup errors.
    }
  }
}

export async function deleteRom(fileName: string): Promise<{ ok: boolean; error?: string }> {
  await ensureDirectories()
  const safeName = sanitizeFileName(fileName)
  const target = Path.join(getRomsDir(), safeName)
  try {
    if (!/\.gba$/i.test(safeName) || !(await FileManager.isFile(target))) {
      return { ok: false, error: "未找到该 ROM 文件。" }
    }
    if (cachedRomName === safeName) {
      releaseRomCache()
    }
    await FileManager.remove(target)
    return { ok: true }
  } catch (err) {
    return { ok: false, error: String(err) }
  }
}

export async function getRomMeta(fileName: string): Promise<{
  ok: boolean
  error?: string
  fileName?: string
  size?: number
  chunkSize?: number
}> {
  await ensureDirectories()
  const safeName = sanitizeFileName(fileName)
  const target = Path.join(getRomsDir(), safeName)
  if (!/\.gba$/i.test(safeName) || !(await FileManager.isFile(target))) {
    return { ok: false, error: "未找到该 ROM 文件。" }
  }
  const data = await FileManager.readAsData(target)
  if (!data || data.size === 0 || data.size > MAX_ROM_BYTES) {
    return { ok: false, error: "ROM 文件无法读取或超过 32MB 限制。" }
  }
  cachedRomName = safeName
  cachedRomData = data
  return {
    ok: true,
    fileName: safeName,
    size: data.size,
    chunkSize: CHUNK_BYTES,
  }
}

export async function readRomChunk(
  fileName: string,
  offset: number,
  length: number
): Promise<{ ok: boolean; base64?: string; error?: string }> {
  const safeName = sanitizeFileName(fileName)
  if (cachedRomName !== safeName || !cachedRomData) {
    const meta = await getRomMeta(safeName)
    if (!meta.ok || !cachedRomData) {
      return { ok: false, error: meta.error || "ROM 缓存未就绪。" }
    }
  }
  const start = Math.max(0, Math.min(offset, cachedRomData.size))
  const end = Math.max(start, Math.min(start + length, cachedRomData.size))
  const slice = cachedRomData.slice(start, end)
  return { ok: true, base64: slice.toBase64String() }
}

export function releaseRomCache(): void {
  cachedRomName = null
  cachedRomData = null
}

function getSavePath(gameId: string): string {
  return Path.join(getSavesDir(), `${sanitizeGameId(gameId)}.sav`)
}

export async function loadSaveBase64(gameId: string): Promise<{ exists: boolean; base64?: string }> {
  await ensureDirectories()
  const path = getSavePath(gameId)
  if (!(await FileManager.exists(path))) {
    return { exists: false }
  }
  const data = await FileManager.readAsData(path)
  if (!data || data.size === 0) {
    return { exists: false }
  }
  return { exists: true, base64: data.toBase64String() }
}

export async function saveBatteryBase64(
  gameId: string,
  base64: string
): Promise<{ ok: boolean; error?: string }> {
  await ensureDirectories()
  try {
    const data = Data.fromBase64String(base64)
    if (!data || data.size === 0 || data.size > BATTERY_BYTES) {
      return { ok: false, error: "存档数据解码失败。" }
    }
    await FileManager.writeAsData(getSavePath(gameId), data)
    return { ok: true }
  } catch (err) {
    return { ok: false, error: String(err) }
  }
}

export async function exportSave(
  gameId: string,
  displayName?: string
): Promise<{ ok: boolean; cancelled?: boolean; error?: string }> {
  await ensureDirectories()
  const path = getSavePath(gameId)
  if (!(await FileManager.exists(path))) {
    return { ok: false, error: "当前游戏还没有可导出的存档。" }
  }
  try {
    const data = await FileManager.readAsData(path)
    if (!data) {
      return { ok: false, error: "无法读取存档文件。" }
    }
    const exportName = `${sanitizeGameId(displayName || gameId)}.sav`
    const exported = await DocumentPicker.exportFiles({
      files: [{ data, name: exportName }],
    })
    if (!exported || exported.length === 0) {
      return { ok: false, cancelled: true }
    }
    return { ok: true }
  } catch (err) {
    return { ok: false, error: String(err) }
  }
}

export async function importSave(
  gameId: string
): Promise<{ ok: boolean; cancelled?: boolean; base64?: string; error?: string }> {
  await ensureDirectories()
  try {
    const picked = await DocumentPicker.pickFiles({
      allowsMultipleSelection: false,
      shouldShowFileExtensions: true,
    })
    if (!picked || picked.length === 0) {
      return { ok: false, cancelled: true }
    }
    const srcPath = picked[0]
    if (!/\.sav$/i.test(srcPath)) {
      return { ok: false, error: "请选择 .sav 格式的存档文件。" }
    }
    const stat = await FileManager.stat(srcPath)
    if (stat.size <= 0 || stat.size > BATTERY_BYTES) {
      return { ok: false, error: "该存档的大小不适用于 GBA 电池存档。" }
    }
    const data = await FileManager.readAsData(srcPath)
    if (!data || data.size === 0 || data.size > BATTERY_BYTES) {
      return { ok: false, error: "无法读取该电池存档。" }
    }
    await FileManager.writeAsData(getSavePath(gameId), data)
    return { ok: true, base64: data.toBase64String() }
  } catch (err) {
    return { ok: false, error: String(err) }
  } finally {
    try {
      DocumentPicker.stopAcessingSecurityScopedResources()
    } catch {
      // Ignore cleanup errors.
    }
  }
}

export function triggerHaptic(style?: string): void {
  try {
    switch (style) {
      case "medium":
        HapticFeedback.mediumImpact()
        break
      case "selection":
        HapticFeedback.selection()
        break
      case "success":
        HapticFeedback.notificationSuccess()
        break
      default:
        HapticFeedback.lightImpact()
        break
    }
  } catch {
    // Ignore on unsupported devices.
  }
}
