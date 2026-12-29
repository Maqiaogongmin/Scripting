// Drift stores LocalTrainingActionModel.toJson() in both day and session rows.
// Its syncId belongs to the action, not to the linked exercise.
import type { DbExecutor, TransactionStep } from "./db"
import { normalizeRecordMode, normalizeTargetSetsForRecordMode, type TrainingAction } from "./models"

type Action = Partial<TrainingAction> & { name?: string; targetRestSeconds?: number }

export function normalizeAction(value: Action | string): TrainingAction {
  const a = typeof value === "string" ? { name: value } : value
  const recordMode = normalizeRecordMode(a.recordMode)
  return {
    ...(a.syncId ? { syncId: a.syncId } : {}),
    exerciseName: String(a.name ?? a.exerciseName ?? "").trim(),
    exerciseId: a.exerciseId ?? null,
    exerciseSyncId: a.exerciseSyncId ?? null,
    targetSets: normalizeTargetSetsForRecordMode(recordMode, a.targetSets),
    targetReps: a.targetReps ?? (recordMode === "free" ? null : 8),
    targetWeight: a.targetWeight ?? null,
    targetDurationSeconds: a.targetDurationSeconds ?? (recordMode === "free" ? 0 : null),
    restSeconds: a.targetRestSeconds ?? a.restSeconds ?? null,
    recordMode,
    note: a.note ?? "",
  }
}

export function driftAction(value: Action) {
  const a = normalizeAction(value)
  return {
    syncId: a.syncId || undefined,
    name: a.exerciseName,
    targetSets: a.targetSets,
    targetReps: a.targetReps ?? 8,
    targetWeight: a.targetWeight ?? undefined,
    targetRestSeconds: a.restSeconds ?? undefined,
    targetDurationSeconds: a.targetDurationSeconds ?? undefined,
    recordMode: a.recordMode === "free" ? "free" : undefined,
    note: a.note?.trim() || undefined,
    // Optional local disambiguators for namesakes. Drift ignores unknown keys.
    exerciseId: a.exerciseId ?? undefined,
    exerciseSyncId: a.exerciseSyncId ?? undefined,
  }
}

// Same user_version as Flutter. Convert only pre-1.0.12 rows, never re-save a
// routine or touch log IDs, timestamps, completion, drafts or sync status.
export async function upgradeActionJson(db: DbExecutor) {
  for (const [table, column] of [["local_training_days", "actions_json"], ["local_workout_sessions", "actions_snapshot_json"]]) {
    let cursor = 0
    while (true) {
      const rows = await db.fetchAll<{ id: number; raw: string }>(
        `SELECT id, ${column} AS raw FROM ${table} WHERE id > ? AND instr(${column}, '"exerciseName"') > 0 ORDER BY id LIMIT 100`, [cursor])
      const steps: TransactionStep[] = []
      for (const { id, raw } of rows) {
        cursor = id
        let items: unknown
        try { items = JSON.parse(raw) } catch { continue }
        if (!Array.isArray(items)) continue
        let changed = false
        const next = items.map(item => {
          if (!item || typeof item.exerciseName !== "string" || item.name != null) return item
          changed = true
          const { exerciseName, restSeconds, ...rest } = item
          return { ...rest, name: exerciseName, targetRestSeconds: rest.targetRestSeconds ?? restSeconds ?? undefined }
        })
        if (changed) steps.push({ sql: `UPDATE ${table} SET ${column} = ? WHERE id = ? AND ${column} = ?`, args: [JSON.stringify(next), id, raw] })
      }
      if (steps.length) await db.transaction(steps)
      if (rows.length < 100) break
    }
  }
}
