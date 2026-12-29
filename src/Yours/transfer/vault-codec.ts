// Flutter Yours Vault v1 is the write format. Pre-1.0.12 flat plans remain readable.
import { EXERCISE_SEED_ITEMS } from "../assets/exercise-seed"
import { normalizeAction } from "../data/action-json"
import type { TrainingAction } from "../data/models"
import type { LocalTrainingRepository } from "../data/training-repo"
import type { CustomExerciseRepository } from "../data/exercise-repo"

type Row = Record<string, unknown>
function row(value: unknown): Row {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("需要 JSON 对象")
  return value as Row
}
function text(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}
function integer(v: unknown, min = 1): number {
  if (typeof v !== "number" || !Number.isSafeInteger(v) || v < min) throw new Error("无效的整数")
  return v
}
function checkVersion(p: Row, ...formats: string[]) {
  if ((p.format != null && !formats.includes(text(p.format))) || (p.formatVersion ?? p.schemaVersion ?? 1) !== 1) {
    throw new Error("不支持的 Vault 文件格式或版本")
  }
}
function key(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff]+/g, " ").trim() || value.trim()
}
const aliases = new Map<string, string>([
  ["barbell bench press", "built_in:bench_press"], ["deadlift", "built_in:deadlift"],
  ["lateral raise", "built_in:lateral_raise"], ["深蹲", "built_in:barbell_squat"],
  ["barbell squat", "built_in:barbell_squat"], ["squat", "built_in:barbell_squat"],
])
for (const ex of EXERCISE_SEED_ITEMS) {
  for (const label of [ex.key, ex.chineseName, ex.englishName, ex.japaneseName]) if (label) aliases.set(key(label), ex.key)
}
function canonical(name: string) { return aliases.get(key(name)) ?? name }
export function exerciseKey(name: string) { return key(canonical(name)) }

export function vaultAction(a: TrainingAction) {
  return {
    exercise: canonical(a.exerciseName), sets: a.targetSets, reps: a.targetReps ?? 8,
    weight: a.targetWeight ?? null, restSeconds: a.restSeconds ?? null,
    durationSeconds: a.targetDurationSeconds ?? null,
    recordMode: a.recordMode === "free" ? "free" : undefined, note: a.note ?? "",
  }
}

function parseAction(input: unknown): TrainingAction {
  const a = row(input)
  const name = text(a.exercise ?? a.name ?? a.exerciseName)
  if (!name) throw new Error("缺少动作名称")
  const sets = a.sets ?? a.targetSets
  const reps = a.reps ?? a.targetReps
  const weight = a.weight ?? a.targetWeight
  const rest = a.restSeconds ?? a.targetRestSeconds
  const duration = a.durationSeconds ?? a.targetDurationSeconds
  if (weight != null && (typeof weight !== "number" || !Number.isFinite(weight))) throw new Error("无效的重量")
  return normalizeAction({
    exerciseName: canonical(name), recordMode: a.recordMode === "free" ? "free" : "standard",
    targetSets: sets == null ? undefined : Math.min(20, integer(sets)),
    targetReps: typeof reps === "string" ? Number(reps.match(/\d+/)?.[0] ?? 8) : integer(reps ?? 8, 0),
    targetWeight: weight ?? null,
    restSeconds: rest == null ? null : integer(rest, 0),
    targetDurationSeconds: duration == null ? null : integer(duration, 0), note: text(a.note),
  })
}

export async function parsePlan(input: unknown, repo: LocalTrainingRepository) {
  const p = row(input)
  checkVersion(p, "yours-plan", "yours-vault")
  const name = text(p.name)
  const legacy = p.weeks == null && p.format !== "yours-plan"
  const op = text(p.action ?? "upsert").toLowerCase()
  if (!name || !["create", "update", "upsert"].includes(op)) throw new Error("计划名称或操作无效")
  const days: { week: number; day: number; name: string; actions: TrainingAction[] }[] = []
  const seen = new Set<string>()
  function addDays(items: unknown, week?: number) {
    if (!Array.isArray(items)) throw new Error("缺少 days")
    for (const item of items) {
      const d = row(item)
      const w = week ?? integer(d.week)
      const day = integer(d.day)
      const id = `${w}-${day}`
      if (seen.has(id) || !Array.isArray(d.actions)) throw new Error(`训练日 ${id} 重复或缺少动作列表`)
      seen.add(id)
      days.push({ week: w, day, name: text(d.name) || `D${day}`, actions: d.actions.map(parseAction) })
    }
  }
  if (legacy) addDays(p.days)
  else {
    if (!Array.isArray(p.weeks) || p.days != null) throw new Error("计划应包含 weeks[].days[]")
    for (const item of p.weeks) {
      const w = row(item)
      addDays(w.days, integer(w.week))
    }
  }
  if (!days.length) throw new Error("计划没有训练日")
  const maxWeek = Math.max(...days.map(d => d.week))
  const maxDay = Math.max(...days.map(d => d.day))
  const totalWeeks = integer(p.totalWeeks ?? Math.max(legacy ? 4 : 1, maxWeek))
  const daysPerWeek = integer(p.daysPerWeek ?? (legacy ? Math.max(4, maxDay) : 7))
  if (totalWeeks < maxWeek || daysPerWeek < maxDay || totalWeeks > 12 || daysPerWeek > 7) throw new Error("训练日超出计划范围")

  // Local row IDs belong to the source database. Never overwrite an unrelated
  // routine just because its numeric ID happens to be the same on this device.
  const all = op === "create" ? [] : await repo.listRoutines({ includeArchived: true })
  const syncId = text(p.syncId)
  const match = text(p.matchName) || name
  const same = all.filter(r => legacy ? r.name.trim().toLowerCase() === match.toLowerCase() : r.name.trim() === match)
  const bySync = syncId ? all.find(r => r.syncId === syncId) : undefined
  if (!bySync && same.length > 1) throw new Error(`同名计划不唯一：${match}`)
  const existing = bySync ?? same[0]
  if (op === "update" && !existing) throw new Error(`找不到要更新的计划：${match}`)
  return {
    id: existing?.id, syncId: existing?.syncId || (op !== "create" && syncId ? syncId : undefined),
    name, totalWeeks, daysPerWeek, days, archived: existing?.archived ?? (p.archived === true),
    completedWeeks: existing?.completedWeeks ?? (Array.isArray(p.completedWeeks) ? p.completedWeeks.map(v => integer(v)) : []),
  }
}

export async function importExercises(input: unknown, repo: CustomExerciseRepository) {
  const p = row(input)
  checkVersion(p, "yours-exercise", "yours-custom-exercises", "yours-vault")
  const items = Array.isArray(p.exercises) ? p.exercises.map(row) : [p]
  if (!items.length) throw new Error("空动作文件")
  const existing = await repo.listExercises()
  const changes = items.map(item => {
    const name = text(item.chineseName ?? item.name)
    const op = text(item.action ?? "upsert").toLowerCase()
    if (!name || !["upsert", "create", "update"].includes(op)) throw new Error("动作名称或操作无效")
    const syncId = text(item.syncId)
    const match = text(item.matchName ?? item.oldName)
    const keys = (match ? [match] : [name, text(item.englishName)]).filter(Boolean).map(exerciseKey)
    const found = existing.filter(e => [e.chineseName, e.englishName].some(v => v && keys.includes(exerciseKey(v))))
    const bySync = syncId ? existing.find(e => e.syncId === syncId) : undefined
    if (!bySync && found.length > 1) throw new Error(`同名动作不唯一：${name}`)
    const before = bySync ?? found[0]
    if ((op === "update" && !before) || (op === "create" && before)) throw new Error(`动作冲突：${name}`)
    return {
      id: before?.id, syncId: before?.syncId || syncId || undefined,
      chineseName: name, englishName: text(item.englishName) || before?.englishName,
      bodyPart: text(item.category1 ?? item.bodyPart) || before?.bodyPart || "未分类",
      equipment: text(item.category2 ?? item.equipment) || before?.equipment,
      primaryMuscles: text(item.primaryMuscles) || before?.primaryMuscles,
      description: text(item.description) || before?.description,
      imagePaths: Array.isArray(item.imagePaths) ? item.imagePaths.filter((x): x is string => typeof x === "string") : before?.imagePaths,
      isCustom: before?.isCustom ?? true,
    }
  })
  for (const change of changes) await repo.saveExercise(change)
  return changes.length
}
