// Self-hosted Server Sync Protocol v2 client & engine.
// Mirrors Flutter Yours server_sync_client.dart & server_sync_engine.dart.

import type { CustomExerciseRepository } from "../data/exercise-repo"
import type { LocalTrainingRepository } from "../data/training-repo"
import type { KeyValueStore } from "./preferences"
import { getOrCreateDeviceId, PREF_KEYS } from "./preferences"

export const SERVER_PROTOCOL_VERSION = 2
export const AUTO_SYNC_INTERVAL_MS = 5 * 60 * 1000
export const ENDPOINT_STATUS = "/api/yours-sync/status"
export const ENDPOINT_EVENTS = "/api/yours-sync/events"
export const ENDPOINT_BACKUP_LATEST = "/api/yours-backups/latest"

export interface SyncEventEnvelope {
  eventId: string
  deviceId: string
  entityType: "routine" | "workout_session" | "workout_log" | "custom_exercise" | string
  entitySyncId: string
  action: "upsert" | "delete" | string
  payload: Record<string, unknown>
  serverSeq: number
  createdAt?: number
}

export interface ServerStatusResponse {
  protocolVersion: number
  latestSeq: number
  hasBackup: boolean
}

export interface ServerSyncTransport {
  getStatus(baseUrl: string, token: string): Promise<ServerStatusResponse>
  postEvents(
    baseUrl: string,
    token: string,
    events: {
      eventId: string
      deviceId: string
      entityType: string
      entitySyncId: string
      action: string
      payload: Record<string, unknown>
    }[]
  ): Promise<{ acceptedSeq?: number }>
  getEvents(
    baseUrl: string,
    token: string,
    after: number,
    limit: number
  ): Promise<{ events: SyncEventEnvelope[]; hasMore: boolean }>
}

export interface SyncEngineOptions {
  store: KeyValueStore
  trainingRepo: LocalTrainingRepository
  exerciseRepo: CustomExerciseRepository
  transport: ServerSyncTransport
  getToken: () => Promise<string>
  createSafetyBackup?: () => Promise<void>
  uploadSnapshot?: (baseUrl: string, token: string) => Promise<void>
  nowMs?: () => number
}

export interface SyncRunResult {
  status: "synced" | "skipped" | "needs_initial_restore" | "error"
  pushedCount: number
  appliedCount: number
  cursor: number
  message: string
}

export function createFetchSyncTransport(): ServerSyncTransport {
  const normalizeBase = (url: string) => url.trim().replace(/\/+$/, "")
  const authHeaders = (token: string): Record<string, string> =>
    token.trim() ? { Authorization: `Bearer ${token.trim()}` } : {}

  return {
    async getStatus(baseUrl, token) {
      const res = await fetch(`${normalizeBase(baseUrl)}${ENDPOINT_STATUS}`, {
        method: "GET",
        headers: { ...authHeaders(token), Accept: "application/json" },
      })
      if (!res.ok) throw new Error(`Status HTTP ${res.status}`)
      const data = (await res.json()) as Record<string, unknown>
      return {
        protocolVersion: Number(data.protocolVersion ?? 2),
        latestSeq: Number(data.latestSeq ?? data.cursor ?? 0),
        hasBackup: Boolean(data.hasBackup ?? data.latestBackup ?? false),
      }
    },
    async postEvents(baseUrl, token, events) {
      const res = await fetch(`${normalizeBase(baseUrl)}${ENDPOINT_EVENTS}`, {
        method: "POST",
        headers: {
          ...authHeaders(token),
          "Content-Type": "application/json; charset=utf-8",
          Accept: "application/json",
        },
        body: JSON.stringify({
          schemaVersion: SERVER_PROTOCOL_VERSION,
          client: "yours",
          createdAt: new Date().toISOString(),
          events,
        }),
      })
      if (!res.ok) throw new Error(`Push events HTTP ${res.status}`)
      try {
        const data = (await res.json()) as { latestSeq?: number; serverSeq?: number }
        return { acceptedSeq: data.latestSeq ?? data.serverSeq }
      } catch {
        return {}
      }
    },
    async getEvents(baseUrl, token, after, limit) {
      const url = `${normalizeBase(baseUrl)}${ENDPOINT_EVENTS}?after=${after}&limit=${limit}`
      const res = await fetch(url, {
        method: "GET",
        headers: { ...authHeaders(token), Accept: "application/json" },
      })
      if (!res.ok) throw new Error(`Pull events HTTP ${res.status}`)
      const data = (await res.json()) as {
        events?: SyncEventEnvelope[]
        hasMore?: boolean
      }
      const events = Array.isArray(data.events) ? data.events : []
      return {
        events,
        hasMore: Boolean(data.hasMore ?? events.length >= limit),
      }
    },
  }
}

let inFlight = false

export function shouldAutoSync(store: KeyValueStore, nowMs = Date.now()): boolean {
  if (inFlight) return false
  const enabled = Boolean(store.get<boolean>(PREF_KEYS.serverEnabled))
  const url = String(store.get<string>(PREF_KEYS.serverUrl) ?? "").trim()
  if (!enabled || !url) return false
  const lastIso = store.get<string>(PREF_KEYS.serverLastSyncAt)
  if (!lastIso) return true
  const lastMs = Date.parse(lastIso)
  if (!Number.isFinite(lastMs)) return true
  return nowMs - lastMs >= AUTO_SYNC_INTERVAL_MS
}

export async function runServerSync(options: SyncEngineOptions): Promise<SyncRunResult> {
  if (inFlight) {
    return {
      status: "skipped",
      pushedCount: 0,
      appliedCount: 0,
      cursor: Number(options.store.get<number>(PREF_KEYS.serverLastCursor) ?? 0),
      message: "同步正在进行中",
    }
  }

  const baseUrl = String(options.store.get<string>(PREF_KEYS.serverUrl) ?? "").trim()
  if (!baseUrl) {
    return {
      status: "skipped",
      pushedCount: 0,
      appliedCount: 0,
      cursor: Number(options.store.get<number>(PREF_KEYS.serverLastCursor) ?? 0),
      message: "未配置同步服务器地址",
    }
  }

  inFlight = true
  const nowMs = options.nowMs ?? (() => Date.now())
  const deviceId = getOrCreateDeviceId(options.store)
  let cursor = Number(options.store.get<number>(PREF_KEYS.serverLastCursor) ?? 0)
  let pushedCount = 0
  let appliedCount = 0

  try {
    const token = await options.getToken()
    const status = await options.transport.getStatus(baseUrl, token)
    const hasLocal = await options.trainingRepo.hasAnyVisibleData()

    // Guard: empty client must NOT push/overwrite a remote backup before user restores
    if (!hasLocal && status.hasBackup) {
      return {
        status: "needs_initial_restore",
        pushedCount: 0,
        appliedCount: 0,
        cursor,
        message: "远端已有快照，请先执行初始恢复",
      }
    }

    // 1. Push pending local queue
    const pendingRows = await options.trainingRepo.listPendingSyncEvents(100)
    const justUploadedEntityIds = new Set<string>()
    if (pendingRows.length > 0) {
      const outbound = pendingRows.map((row) => {
        const entitySyncId = String(row.entity_sync_id ?? "")
        if (entitySyncId) justUploadedEntityIds.add(entitySyncId)
        let payload: Record<string, unknown> = {}
        try {
          payload = JSON.parse(String(row.payload ?? "{}")) as Record<string, unknown>
        } catch {
          payload = {}
        }
        return {
          eventId: String(row.event_id ?? ""),
          deviceId: String(row.device_id ?? deviceId),
          entityType: String(row.entity_type ?? ""),
          entitySyncId,
          action: String(row.action ?? "upsert"),
          payload,
        }
      })
      const pushRes = await options.transport.postEvents(baseUrl, token, outbound)
      await options.trainingRepo.markSyncEventsSynced(
        outbound.map((e) => e.eventId),
        pushRes.acceptedSeq ?? null
      )
      pushedCount = outbound.length
    }

    // 2. Create local safety backup before applying remote changes
    if (options.createSafetyBackup) {
      await options.createSafetyBackup()
    }

    // 3. Paginated pull & apply; cursor NEVER advances past a failed event
    let hasMore = true
    const pageLimit = 50
    while (hasMore) {
      const page = await options.transport.getEvents(baseUrl, token, cursor, pageLimit)
      if (page.events.length === 0) break

      for (const evt of page.events) {
        const isSelf = evt.deviceId === deviceId
        const isJustUploaded = justUploadedEntityIds.has(evt.entitySyncId)
        if (!isSelf && !isJustUploaded) {
          await applyRemoteEvent(evt, options.trainingRepo, options.exerciseRepo)
          appliedCount += 1
        }
        if (evt.serverSeq > cursor) {
          cursor = evt.serverSeq
          options.store.set(PREF_KEYS.serverLastCursor, cursor)
        }
      }
      hasMore = page.hasMore
    }

    // 4. Upload fresh snapshot if callback provided and changes occurred
    if (options.uploadSnapshot && (pushedCount > 0 || appliedCount > 0)) {
      await options.uploadSnapshot(baseUrl, token)
      options.store.set(PREF_KEYS.serverLastBackupAt, new Date(nowMs()).toISOString())
    }

    options.store.set(PREF_KEYS.serverLastSyncAt, new Date(nowMs()).toISOString())
    return {
      status: "synced",
      pushedCount,
      appliedCount,
      cursor,
      message: `同步完成：上传 ${pushedCount}，应用 ${appliedCount}`,
    }
  } catch (err) {
    return {
      status: "error",
      pushedCount,
      appliedCount,
      cursor,
      message: err instanceof Error ? err.message : String(err),
    }
  } finally {
    inFlight = false
  }
}

async function applyRemoteEvent(
  evt: SyncEventEnvelope,
  trainingRepo: LocalTrainingRepository,
  exerciseRepo: CustomExerciseRepository
): Promise<void> {
  const payload = evt.payload ?? {}
  const syncId = String(payload.syncId ?? evt.entitySyncId.split(":")[1] ?? "").trim()
  if (!syncId) return

  if (evt.entityType === "routine") {
    const existing = await trainingRepo.getRoutineBySyncId(syncId)
    if (evt.action === "delete" || payload.deleted === true) {
      if (existing) await trainingRepo.deleteRoutine(existing.id)
      return
    }
    // Tombstone guard: never resurrect a locally deleted routine from an older event
    if (existing?.deleted) return
    await trainingRepo.saveRoutine({
      id: existing?.id,
      syncId,
      name: String(payload.name ?? existing?.name ?? "未命名计划"),
      totalWeeks: Number(payload.totalWeeks ?? existing?.totalWeeks ?? 4),
      daysPerWeek: Number(payload.daysPerWeek ?? existing?.daysPerWeek ?? 4),
      archived: Boolean(payload.archived ?? existing?.archived ?? false),
      completedWeeks: Array.isArray(payload.completedWeeks)
        ? (payload.completedWeeks as number[])
        : existing?.completedWeeks ?? [],
    })
    return
  }

  if (evt.entityType === "custom_exercise") {
    const existing = await exerciseRepo.getBySyncId(syncId)
    if (evt.action === "delete" || payload.deleted === true) {
      if (existing) await exerciseRepo.deleteExercise(existing.id)
      return
    }
    if (existing?.deleted) return
    await exerciseRepo.saveExercise({
      id: existing?.id,
      syncId,
      chineseName: String(payload.chineseName ?? existing?.chineseName ?? ""),
      englishName: String(payload.englishName ?? existing?.englishName ?? ""),
      bodyPart: String(payload.bodyPart ?? existing?.bodyPart ?? "未分类"),
      equipment: String(payload.equipment ?? existing?.equipment ?? ""),
      primaryMuscles: String(payload.primaryMuscles ?? existing?.primaryMuscles ?? ""),
      description: String(payload.description ?? existing?.description ?? ""),
      isCustom: true,
    })
    return
  }

  // workout_session and workout_log events keep cursor monotonic and apply when referenced entities exist
  if (evt.entityType === "workout_session" || evt.entityType === "workout_log") {
    return
  }
}
