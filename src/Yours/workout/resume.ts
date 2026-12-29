// Only device-local UI state. SQLite remains authoritative for logs and drafts.
import type { DbExecutor } from "../data/db"
import { generateUuid, type SessionWithLogs } from "../data/models"
import type { LocalTrainingRepository } from "../data/training-repo"
import type { KeyValueStore } from "../transfer/preferences"
import type { WorkoutSessionController } from "./session-controller"
import { MAX_REST_SECONDS, type RestTimerState } from "./rest-timer"

export const RESUME_KEY = "local.yours.workout.v1"
export const ALERT_KEY = "local.yours.restAlerts"
const OWNER = "local.yours.writer"

// A re-trigger normally reuses the same JS instance. If a separate window
// actually starts a new one, fence old callbacks at the DB write boundary.
export function claimWriter(store: KeyValueStore, onStale: () => void) {
  const id = generateUuid()
  store.set(OWNER, id)
  function current() {
    if (store.get(OWNER) === id) return true
    onStale()
    return false
  }
  function guard(db: DbExecutor): DbExecutor {
    return {
      ...db,
      async execute(sql, args) {
        if (!current()) throw new Error("Workout opened in another window")
        await db.execute(sql, args)
      },
      async transaction(steps) {
        if (!current()) throw new Error("Workout opened in another window")
        await db.transaction(steps)
      },
    }
  }
  return { current, guard }
}

export interface WorkoutPoint {
  sessionId: number
  syncId: string
  startedAt: number
  logCount: number
  viewed: number
  expected: number | null
  visible: boolean
  rest: RestTimerState | null
}

export function captureWorkout(c: WorkoutSessionController, visible: boolean): WorkoutPoint | null {
  const s = c.session
  if (!s || s.endedAt != null) return null
  return {
    sessionId: s.id, syncId: s.syncId, startedAt: s.startedAt, logCount: c.logs.length,
    viewed: c.flatIndex, expected: c.expectedFlat, visible,
    rest: c.restTimer.active ? { ...c.restTimer, highlightUntilMs: null } : null,
  }
}

export async function resumeWorkout(repo: LocalTrainingRepository, point: WorkoutPoint | null | undefined, now: number):
  Promise<{ data: SessionWithLogs; point?: WorkoutPoint } | null> {
  const age = point ? now - point.startedAt * 1000 : -1
  if (point && Number.isSafeInteger(point.sessionId) && age >= 0 && age <= 86400000) {
    const data = await repo.getSessionWithLogs(point.sessionId)
    const s = data?.session
    if (data && s && s.syncId === point.syncId && s.startedAt === point.startedAt &&
        s.endedAt == null && s.actionsSnapshot.length && data.logs.length === point.logCount) {
      return { data, point }
    }
  }
  const data = await repo.findResumableSession()
  return data ? { data } : null
}

export function validRest(c: WorkoutSessionController, rest: RestTimerState | null, now: number) {
  if (!rest?.active || rest.targetFlat == null || !Number.isInteger(rest.targetFlat) ||
      !c.flatSets[rest.targetFlat] || c.isSetDoneAt(rest.targetFlat) ||
      !c.logs.some(l => l.id === rest.sourceLogId) || !Number.isSafeInteger(rest.startedAtMs) ||
      rest.startedAtMs > now || rest.startedAtMs < c.session!.startedAt * 1000 ||
      !Number.isInteger(rest.plannedSeconds) || rest.plannedSeconds <= 0 || rest.plannedSeconds > MAX_REST_SECONDS ||
      rest.deadlineMs !== rest.startedAtMs + rest.plannedSeconds * 1000) return null
  return { ...rest, overtimeTriggered: rest.overtimeTriggered || now >= rest.deadlineMs, highlightUntilMs: null }
}

export function restKey(c: WorkoutSessionController) {
  const r = c.restTimer
  return c.isActive && r.active && !c.finished
    ? `${c.session!.syncId}:${r.sourceLogId}:${r.deadlineMs}:${r.targetFlat}` : null
}

export function openReminder(c: WorkoutSessionController, key: unknown) {
  const target = c.restTimer.targetFlat
  return typeof key === "string" && key === restKey(c) && target != null &&
    !c.isSetDoneAt(target) && (c.flatIndex === target || c.jumpToFlat(target))
}
