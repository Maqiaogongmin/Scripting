// yours-backup v1 manifest, validation, and staged restore protocol.
// Mirrors Flutter Yours backup_archive_service.dart.

import type { KeyValueStore } from "./preferences"
import {
  PREF_KEYS,
  readAppSettingsForBackup,
  readSyncSettingsForBackup,
  shouldBackupPreference,
} from "./preferences"

export const BACKUP_FORMAT = "yours-backup"
export const BACKUP_FORMAT_VERSION = 1
export const TRAINING_DB_FILENAME = "local_training.sqlite"
export const EXERCISE_DB_FILENAME = "custom_exercises.sqlite"
export const STAGED_RESTORE_META_FILE = "pending-restore.json"
export const SAFETY_BACKUP_FILENAME = "yours-restore-safety.zip"

export interface BackupManifestFileEntry {
  path: string
  bytes?: number
  length?: number
  sha256: string
}

export interface BackupManifest {
  format: typeof BACKUP_FORMAT
  formatVersion: typeof BACKUP_FORMAT_VERSION
  createdAt: string
  databases: { localTraining: string; customExercises: string }
  contains: Record<string, boolean>
  settingsSchemaVersion: number
  syncSchemaVersion: number
  files: BackupManifestFileEntry[]
}

export interface BackupFsAdapter {
  exists(path: string): Promise<boolean>
  readText(path: string): Promise<string>
  writeText(path: string, content: string): Promise<void>
  readBytes(path: string): Promise<Uint8Array>
  writeBytes(path: string, bytes: Uint8Array): Promise<void>
  listDir(path: string): Promise<string[]>
  mkdir(path: string): Promise<void>
  remove(path: string): Promise<void>
  zip(srcDir: string, destZip: string): Promise<void>
  unzip(srcZip: string, destDir: string): Promise<void>
  sha256(bytes: Uint8Array): Promise<string>
}

export function joinPath(base: string, ...parts: string[]): string {
  let out = base.replace(/\/+$/, "")
  for (const part of parts) {
    const clean = part.replace(/^\/+|\/+$/g, "")
    if (clean) out = `${out}/${clean}`
  }
  return out
}

export function looksLikeZipBytes(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07) &&
    (bytes[3] === 0x04 || bytes[3] === 0x06 || bytes[3] === 0x08)
  )
}

export async function buildBackupManifest(
  entries: BackupManifestFileEntry[],
  createdAtIso: string
): Promise<BackupManifest> {
  return {
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_FORMAT_VERSION,
    createdAt: createdAtIso,
    databases: { localTraining: TRAINING_DB_FILENAME, customExercises: EXERCISE_DB_FILENAME },
    contains: {
      trainingPlans: true, trainingRecords: true, customExercises: true, exerciseImages: true,
      appSettings: true, syncSettings: true, secrets: false,
    },
    settingsSchemaVersion: 1,
    syncSchemaVersion: 2,
    files: entries,
  }
}

export interface ValidateBackupResult {
  valid: boolean
  errors: string[]
  manifest: BackupManifest | null
  dbFiles: string[]
  imageFiles: string[]
}

export async function validateExtractedBackup(
  fs: BackupFsAdapter,
  extractedDir: string
): Promise<ValidateBackupResult> {
  const errors: string[] = []
  const manifestPath = joinPath(extractedDir, "manifest.json")
  if (!(await fs.exists(manifestPath))) {
    return {
      valid: false,
      errors: ["缺少 manifest.json"],
      manifest: null,
      dbFiles: [],
      imageFiles: [],
    }
  }

  let manifest: BackupManifest | null = null
  try {
    manifest = JSON.parse(await fs.readText(manifestPath)) as BackupManifest
  } catch {
    return {
      valid: false,
      errors: ["manifest.json 无法解析"],
      manifest: null,
      dbFiles: [],
      imageFiles: [],
    }
  }

  if (manifest.format !== BACKUP_FORMAT || manifest.formatVersion !== BACKUP_FORMAT_VERSION) {
    errors.push(`不支持的备份格式或版本: ${manifest.format} v${manifest.formatVersion}`)
  }

  const dbDir = joinPath(extractedDir, "databases")
  const dbFiles = (await fs.exists(dbDir)) ? await fs.listDir(dbDir) : []
  if (!dbFiles.includes(TRAINING_DB_FILENAME)) {
    errors.push(`缺少 ${TRAINING_DB_FILENAME}`)
  }
  if (!dbFiles.includes(EXERCISE_DB_FILENAME)) {
    errors.push(`缺少 ${EXERCISE_DB_FILENAME}`)
  }

  // Verify checksums and lengths for every file listed in manifest
  for (const entry of manifest.files ?? []) {
    const filePath = joinPath(extractedDir, entry.path)
    if (!(await fs.exists(filePath))) {
      errors.push(`清单文件缺失: ${entry.path}`)
      continue
    }
    const bytes = await fs.readBytes(filePath)
    const expectedSize = entry.bytes ?? entry.length
    if (expectedSize != null && bytes.length !== expectedSize) {
      errors.push(`文件大小不匹配: ${entry.path}`)
      continue
    }
    if (entry.sha256) {
      const digest = await fs.sha256(bytes)
      if (digest.toLowerCase() !== entry.sha256.toLowerCase()) {
        errors.push(`SHA-256 校验失败: ${entry.path}`)
      }
    }
  }

  const imagesDir = joinPath(extractedDir, "images/exercises")
  const imageFiles = (await fs.exists(imagesDir)) ? await fs.listDir(imagesDir) : []

  return {
    valid: errors.length === 0,
    errors,
    manifest,
    dbFiles,
    imageFiles,
  }
}

export interface CreateBackupOptions {
  fs: BackupFsAdapter
  dataDir: string
  tempDir: string
  outputZipPath: string
  store: KeyValueStore
  vacuumSnapshot?: (dbName: string, targetPath: string) => Promise<void>
  protocolVersion?: number
}

export interface CreateBackupResult {
  zipPath: string
  fileCount: number
  createdAt: string
  manifest: BackupManifest
}

/**
 * Exports a consistent yours-backup v1 ZIP using VACUUM INTO snapshots when available.
 * Excludes Keychain tokens and non-backupable preferences automatically.
 */
export async function createBackupZip(options: CreateBackupOptions): Promise<CreateBackupResult> {
  const { fs, dataDir, tempDir, outputZipPath, store, vacuumSnapshot } = options
  const protocolVersion = options.protocolVersion ?? 2
  const createdAt = new Date().toISOString()
  const staging = joinPath(tempDir, `yours-backup-${Date.now()}`)
  const dbStaging = joinPath(staging, "databases")
  const imgStaging = joinPath(staging, "images/exercises")
  const settingsStaging = joinPath(staging, "settings")

  await fs.mkdir(dbStaging)
  await fs.mkdir(imgStaging)
  await fs.mkdir(settingsStaging)

  const manifestEntries: BackupManifestFileEntry[] = []
  const registerFile = async (relPath: string, fullPath: string) => {
    const bytes = await fs.readBytes(fullPath)
    const sha256 = await fs.sha256(bytes)
    manifestEntries.push({ path: relPath, bytes: bytes.length, length: bytes.length, sha256 })
  }

  // Databases (VACUUM INTO preferred for consistent snapshot without WAL/SHM drift)
  for (const dbName of [TRAINING_DB_FILENAME, EXERCISE_DB_FILENAME]) {
    const target = joinPath(dbStaging, dbName)
    if (vacuumSnapshot) {
      await vacuumSnapshot(dbName, target)
    } else {
      const src = joinPath(dataDir, dbName)
      if (await fs.exists(src)) {
        await fs.writeBytes(target, await fs.readBytes(src))
      }
    }
    if (await fs.exists(target)) {
      await registerFile(`databases/${dbName}`, target)
    }
  }

  // Exercise images
  const srcImagesDir = joinPath(dataDir, "images/exercises")
  if (await fs.exists(srcImagesDir)) {
    for (const file of await fs.listDir(srcImagesDir)) {
      const srcPath = joinPath(srcImagesDir, file)
      const dstPath = joinPath(imgStaging, file)
      await fs.writeBytes(dstPath, await fs.readBytes(srcPath))
      await registerFile(`images/exercises/${file}`, dstPath)
    }
  }

  // Settings (schema 1 & schema 2 — no tokens)
  const settings = readAppSettingsForBackup(store)
  const appSettingsText = JSON.stringify({
    schemaVersion: 1, exportedAt: createdAt,
    sharedPreferences: {
      yours_theme_mode: settings.themeMode, yours_locale: settings.locale,
      "profile.volumeRange": settings.volumeRange,
      "home.widgets.calendar": settings.homeCalendar.showCalendar,
    },
    extra: settings.extra,
  }, null, 2)
  const appSettingsPath = joinPath(settingsStaging, "app_settings.json")
  await fs.writeText(appSettingsPath, appSettingsText)
  await registerFile("settings/app_settings.json", appSettingsPath)

  const syncSettingsText = JSON.stringify(
    readSyncSettingsForBackup(store, createdAt, protocolVersion),
    null,
    2
  )
  const syncSettingsPath = joinPath(settingsStaging, "sync_settings.json")
  await fs.writeText(syncSettingsPath, syncSettingsText)
  await registerFile("settings/sync_settings.json", syncSettingsPath)

  const manifest = await buildBackupManifest(manifestEntries, createdAt)
  await fs.writeText(joinPath(staging, "manifest.json"), JSON.stringify(manifest, null, 2))

  if (await fs.exists(outputZipPath)) {
    await fs.remove(outputZipPath)
  }
  await fs.zip(staging, outputZipPath)
  await fs.remove(staging)

  store.set(PREF_KEYS.lastBackupAt, createdAt)
  const today = createdAt.slice(0, 10)
  store.set(PREF_KEYS.lastBackupDateKey, today)

  return {
    zipPath: outputZipPath,
    fileCount: manifestEntries.length + 1,
    createdAt,
    manifest,
  }
}

// Device-local pointer, deliberately excluded from exported preferences.
const ACTIVE_FOLDER = "local.yours.activeFolder"

export function activeDataDir(root: string, store: KeyValueStore): string {
  const folder = store.get<string>(ACTIVE_FOLDER)
  return folder && /^restore-\d+$/.test(folder) ? joinPath(root, folder) : root
}

export async function restoreLive(
  fs: BackupFsAdapter, root: string, temp: string, zip: string, store: KeyValueStore,
  verify: (dir: string) => Promise<void>,
) {
  // Never replace files underneath an open SQLite handle.
  let stamp = Date.now()
  while (await fs.exists(joinPath(root, `restore-${stamp}`))) stamp++
  const folder = `restore-${stamp}`
  const dir = joinPath(root, folder)
  await fs.mkdir(dir)
  const staged = await stageRestoreBackup(fs, dir, dir, zip)
  if (!staged.staged) throw new Error(staged.errors.join("; "))
  const prefs = new Map<string, unknown>()
  const result = await applyStagedRestoreIfPending(fs, dir, temp, {
    ...store, set: (key, value) => { prefs.set(key, value) },
  })
  if (!result.applied) throw new Error(result.error || "Restore failed")
  await verify(dir)
  store.set(ACTIVE_FOLDER, folder)
  if (activeDataDir(root, store) !== dir) throw new Error("Unable to activate backup")
  for (const [key, value] of prefs) store.set(key, value)
}

export async function stageRestoreBackup(
  fs: BackupFsAdapter,
  dataDir: string,
  tempDir: string,
  backupZipPath: string
): Promise<{ staged: boolean; errors: string[] }> {
  const verifyDir = joinPath(tempDir, `yours-restore-verify-${Date.now()}`)
  await fs.mkdir(verifyDir)
  try {
    await fs.unzip(backupZipPath, verifyDir)
    const result = await validateExtractedBackup(fs, verifyDir)
    if (!result.valid) {
      return { staged: false, errors: result.errors }
    }
    const stagedZip = joinPath(dataDir, "staged-restore.zip")
    await fs.writeBytes(stagedZip, await fs.readBytes(backupZipPath))
    await fs.writeText(
      joinPath(dataDir, STAGED_RESTORE_META_FILE),
      JSON.stringify({
        stagedZip,
        stagedAt: new Date().toISOString(),
        backupCreatedAt: result.manifest?.createdAt ?? null,
      })
    )
    return { staged: true, errors: [] }
  } finally {
    if (await fs.exists(verifyDir)) await fs.remove(verifyDir)
  }
}

/**
 * Applies a staged restore BEFORE opening SQLite databases.
 * Creates a safety copy first and rolls back automatically if swapping fails.
 */
export async function applyStagedRestoreIfPending(
  fs: BackupFsAdapter,
  dataDir: string,
  tempDir: string,
  store: KeyValueStore
): Promise<{ applied: boolean; restoredFiles: number; error?: string }> {
  const metaPath = joinPath(dataDir, STAGED_RESTORE_META_FILE)
  if (!(await fs.exists(metaPath))) {
    return { applied: false, restoredFiles: 0 }
  }

  let stagedZip = joinPath(dataDir, "staged-restore.zip")
  try {
    const meta = JSON.parse(await fs.readText(metaPath)) as { stagedZip?: string }
    if (meta.stagedZip) stagedZip = meta.stagedZip
  } catch {
    // use default path
  }

  if (!(await fs.exists(stagedZip))) {
    await fs.remove(metaPath)
    return { applied: false, restoredFiles: 0, error: "暂存恢复包不存在" }
  }

  const extractDir = joinPath(tempDir, `yours-restore-apply-${Date.now()}`)
  const safetyDir = joinPath(tempDir, `yours-restore-safety-${Date.now()}`)
  await fs.mkdir(extractDir)
  await fs.mkdir(safetyDir)

  try {
    await fs.unzip(stagedZip, extractDir)
    const validation = await validateExtractedBackup(fs, extractDir)
    if (!validation.valid) {
      await fs.remove(metaPath)
      return { applied: false, restoredFiles: 0, error: validation.errors.join("; ") }
    }

    // Back up current DB file families before deleting
    for (const dbName of [TRAINING_DB_FILENAME, EXERCISE_DB_FILENAME]) {
      for (const suffix of ["", "-wal", "-shm"]) {
        const current = joinPath(dataDir, dbName + suffix)
        if (await fs.exists(current)) {
          await fs.writeBytes(joinPath(safetyDir, dbName + suffix), await fs.readBytes(current))
        }
      }
    }

    // Remove old DB families cleanly (including stale -wal / -shm)
    for (const dbName of [TRAINING_DB_FILENAME, EXERCISE_DB_FILENAME]) {
      for (const suffix of ["", "-wal", "-shm"]) {
        const current = joinPath(dataDir, dbName + suffix)
        if (await fs.exists(current)) await fs.remove(current)
      }
    }

    let restoredFiles = 0
    for (const name of validation.dbFiles) {
      const src = joinPath(extractDir, "databases", name)
      const dst = joinPath(dataDir, name)
      await fs.writeBytes(dst, await fs.readBytes(src))
      restoredFiles += 1
    }

    // Restore exercise images
    const dstImages = joinPath(dataDir, "images/exercises")
    await fs.mkdir(dstImages)
    for (const img of validation.imageFiles) {
      await fs.writeBytes(
        joinPath(dstImages, img),
        await fs.readBytes(joinPath(extractDir, "images/exercises", img))
      )
      restoredFiles += 1
    }

    // Restore safe preferences (never touching Keychain tokens)
    const appSettingsPath = joinPath(extractDir, "settings/app_settings.json")
    if (await fs.exists(appSettingsPath)) {
      const parsed = JSON.parse(await fs.readText(appSettingsPath)) as {
        sharedPreferences?: Record<string, unknown>
        themeMode?: string
        locale?: string
        volumeRange?: string
        extra?: Record<string, unknown>
      }
      const prefs = parsed.sharedPreferences
      const theme = parsed.themeMode ?? prefs?.yours_theme_mode
      const locale = parsed.locale ?? prefs?.yours_locale
      const range = parsed.volumeRange ?? prefs?.["profile.volumeRange"] ?? prefs?.["flutter.profile.volumeRange"]
      const calendar = prefs?.["home.widgets.calendar"] ?? prefs?.["flutter.home.widgets.calendar"]
      if (theme) store.set(PREF_KEYS.themeMode, theme)
      if (locale) store.set(PREF_KEYS.locale, locale)
      if (range) store.set(PREF_KEYS.volumeRange, range)
      if (typeof calendar === "boolean") store.set(PREF_KEYS.homeShowCalendar, calendar)
      if (parsed.extra) {
        for (const [k, v] of Object.entries(parsed.extra)) {
          if (shouldBackupPreference(k)) store.set(k, v)
        }
      }
    }

    await fs.remove(metaPath)
    await fs.remove(stagedZip)
    return { applied: true, restoredFiles }
  } catch (err) {
    // Roll back DB families from safety directory
    for (const dbName of [TRAINING_DB_FILENAME, EXERCISE_DB_FILENAME]) {
      for (const suffix of ["", "-wal", "-shm"]) {
        const backupFile = joinPath(safetyDir, dbName + suffix)
        if (await fs.exists(backupFile)) {
          await fs.writeBytes(joinPath(dataDir, dbName + suffix), await fs.readBytes(backupFile))
        }
      }
    }
    return {
      applied: false,
      restoredFiles: 0,
      error: err instanceof Error ? err.message : String(err),
    }
  } finally {
    if (await fs.exists(extractDir)) await fs.remove(extractDir)
    if (await fs.exists(safetyDir)) await fs.remove(safetyDir)
  }
}
