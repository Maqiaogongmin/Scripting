// yours-vault v1 export & inbox import (exercises first, then plans, archive on success).
// Mirrors Flutter Yours yours_vault_{service,export,import,exercise_import}.dart.

import type { CustomExerciseRepository } from "../data/exercise-repo"
import { EXERCISE_SEED_ITEMS } from "../assets/exercise-seed"
import { parsePlan, importExercises, exerciseKey, vaultAction } from "./vault-codec"
import type { TrainingDay } from "../data/models"
import { formatLocalDateKey } from "../data/models"
import type { LocalTrainingRepository } from "../data/training-repo"
import { joinPath } from "./backup-v1"

export const VAULT_FORMAT = "yours-vault"
export const VAULT_VERSION = 1

export interface VaultFsAdapter {
  exists(path: string): Promise<boolean>
  readText(path: string): Promise<string>
  writeText(path: string, content: string): Promise<void>
  listDir(path: string): Promise<string[]>
  mkdir(path: string): Promise<void>
  move(src: string, dst: string): Promise<void>
}

export interface VaultExportResult {
  vaultDir: string
  planCount: number
  workoutCount: number
  exerciseCount: number
  exportedAt: string
}

export interface VaultImportFileResult {
  fileName: string
  type: "exercise" | "plan"
  status: "imported" | "failed" | "skipped"
  message: string
  missingExercises: string[]
}

export interface VaultImportResult {
  importedPlans: number
  importedExercises: number
  importedFiles: string[]
  fileResults: VaultImportFileResult[]
}

function safeSlug(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\/\\:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
  return cleaned || "item"
}

export async function exportVault(
  fs: VaultFsAdapter,
  vaultDir: string,
  trainingRepo: LocalTrainingRepository,
  exerciseRepo: CustomExerciseRepository
): Promise<VaultExportResult> {
  const exportedAt = new Date().toISOString()
  const plansDir = joinPath(vaultDir, "plans")
  const logsDir = joinPath(vaultDir, "logs")
  const exercisesDir = joinPath(vaultDir, "exercises")
  const inboxDir = joinPath(vaultDir, "inbox")
  const importedDir = joinPath(vaultDir, "inbox/imported")
  const reportsDir = joinPath(vaultDir, "reports")

  for (const dir of [vaultDir, plansDir, logsDir, exercisesDir, inboxDir, importedDir, reportsDir]) {
    await fs.mkdir(dir)
  }

  // Export plans
  const routines = await trainingRepo.listRoutines({ includeArchived: true, includeDeleted: false })
  for (const r of routines) {
    const days = await trainingRepo.listDaysForRoutine(r.id)
    const weeks = new Map<number, TrainingDay[]>()
    for (const d of days) {
      if (!weeks.has(d.week)) weeks.set(d.week, [])
      weeks.get(d.week)!.push(d)
    }
    const planPayload = {
      format: "yours-plan",
      formatVersion: VAULT_VERSION,
      id: r.id,
      syncStatus: r.syncStatus,
      name: r.name,
      totalWeeks: r.totalWeeks,
      daysPerWeek: r.daysPerWeek,
      archived: r.archived,
      completedWeeks: r.completedWeeks,
      weeks: Array.from(weeks, ([week, group]) => ({
        week,
        days: group.map(d => ({ id: d.id, day: d.day, name: d.name, actions: d.actions.map(vaultAction) })),
      })),
    }
    const fileName = `${safeSlug(r.name)}-${r.id}.plan.json`
    await fs.writeText(joinPath(plansDir, fileName), JSON.stringify(planPayload, null, 2))
  }

  // Export workout logs by year/month
  const allSessions = (await trainingRepo.listAllSessionsWithLogs()).filter(item => item.logs.length > 0)
  for (const item of allSessions) {
    const { session, logs } = item
    const dateKey = formatLocalDateKey(session.startedAt)
    const [year, month] = dateKey.split("-")
    const monthDir = joinPath(logsDir, year, month)
    await fs.mkdir(monthDir)
    const payload = {
      format: "yours-workout",
      formatVersion: VAULT_VERSION,
      id: session.id,
      routineId: session.routineId,
      dayId: session.dayId,
      routineName: session.routineNameSnapshot,
      dayName: session.dayNameSnapshot,
      startedAt: new Date(session.startedAt * 1000).toISOString(),
      endedAt: session.endedAt ? new Date(session.endedAt * 1000).toISOString() : null,
      mood: session.mood || undefined,
      note: session.note,
      incomplete: session.note.includes("未完成训练计划"),
      logs: logs.sort((a,b) => a.createdAt - b.createdAt || a.setIndex - b.setIndex).map((l) => ({
        id: l.id,
        exercise: l.exerciseName,
        setIndex: l.setIndex,
        recordMode: l.recordMode === "free" ? "free" : undefined,
        createdAt: new Date(l.createdAt * 1000).toISOString(),
        rir: l.rir,
        hasActualValues: l.hasActualValues || undefined,
        actualWeight: l.actualWeight ?? undefined,
        actualReps: l.actualReps ?? undefined,
        actualDurationSeconds: l.actualDurationSeconds ?? undefined,
        weight: l.weight,
        reps: l.reps,
        durationSeconds: l.durationSeconds,
        restSeconds: l.restSeconds ?? undefined,
        note: l.note,
      })),
    }
    const fileName = `${dateKey}-session-${session.id}.workout.json`
    await fs.writeText(joinPath(monthDir, fileName), JSON.stringify(payload, null, 2))
  }

  // Export custom exercises
  const exercises = await exerciseRepo.listExercises({ includeDeleted: false })
  await fs.writeText(
    joinPath(exercisesDir, "custom-exercises.json"),
    JSON.stringify(
      {
        format: "yours-custom-exercises",
        formatVersion: VAULT_VERSION,
        exercises: exercises.map(({ syncId, createdAt, updatedAt, ...row }) => ({
          ...row, createdAt: new Date(createdAt * 1000).toISOString(), updatedAt: new Date(updatedAt * 1000).toISOString(),
        })),
      },
      null,
      2
    )
  )

  const readmePath = joinPath(inboxDir, "README.txt")
  if (!(await fs.exists(readmePath))) {
    await fs.writeText(
      readmePath,
      "将 *.exercise.json 和 *.plan.json 放入此目录，然后在「有思 Yours」中点击导入。\n" +
        "导入顺序：先动作，后计划。成功导入的文件会自动移入 imported/。\n"
    )
  }

  const reportReadme = joinPath(reportsDir, "README.txt")
  if (!(await fs.exists(reportReadme))) await fs.writeText(reportReadme, "Yours Vault reports\n")
  await fs.writeText(
    joinPath(vaultDir, "manifest.json"),
    JSON.stringify(
      {
        format: VAULT_FORMAT,
        formatVersion: VAULT_VERSION,
        appName: "Yours",
        exportedAt,
        contains: {
          plans: routines.length,
          workouts: allSessions.length,
          customExercises: exercises.length,
          reports: true,
        },
        directories: {
          plans: "plans",
          logs: "logs",
          exercises: "exercises",
          inbox: "inbox",
          reports: "reports",
        },
      },
      null,
      2
    )
  )

  return {
    vaultDir,
    planCount: routines.length,
    workoutCount: allSessions.length,
    exerciseCount: exercises.length,
    exportedAt,
  }
}

/**
 * Scans vault/inbox for *.exercise.json (imported first) and *.plan.json (second).
 * Updates existing plans by syncId/name while preserving workout history.
 * Only moves files into inbox/imported/ after successful DB write.
 */
export async function importVaultInbox(
  fs: VaultFsAdapter,
  vaultDir: string,
  trainingRepo: LocalTrainingRepository,
  exerciseRepo: CustomExerciseRepository
): Promise<VaultImportResult> {
  const inboxDir = joinPath(vaultDir, "inbox")
  const importedDir = joinPath(vaultDir, "inbox/imported")
  await fs.mkdir(importedDir)

  const result: VaultImportResult = {
    importedPlans: 0,
    importedExercises: 0,
    importedFiles: [],
    fileResults: [],
  }

  if (!(await fs.exists(inboxDir))) return result
  const entries = (await fs.listDir(inboxDir)).sort()
  const exerciseFiles = entries.filter((f) => f.endsWith(".exercise.json"))
  const planFiles = entries.filter((f) => f.endsWith(".plan.json"))

  // 1. Exercises first
  for (const fileName of exerciseFiles) {
    const src = joinPath(inboxDir, fileName)
    try {
      result.importedExercises += await importExercises(JSON.parse(await fs.readText(src)), exerciseRepo)
      await fs.move(src, joinPath(importedDir, fileName))
      result.importedFiles.push(fileName)
      result.fileResults.push({
        fileName,
        type: "exercise",
        status: "imported",
        message: "动作已导入",
        missingExercises: [],
      })
    } catch (err) {
      result.fileResults.push({
        fileName,
        type: "exercise",
        status: "failed",
        message: err instanceof Error ? err.message : String(err),
        missingExercises: [],
      })
    }
  }

  // 2. Plans second (verify referenced exercises exist)
  const knownExercises = await exerciseRepo.listExercises()
  const knownNames = new Set<string>()
  for (const ex of knownExercises) {
    knownNames.add(exerciseKey(ex.chineseName))
    if (ex.englishName) knownNames.add(exerciseKey(ex.englishName))
    const seed = EXERCISE_SEED_ITEMS.find(s => s.remoteId === ex.remoteId)
    if (seed) knownNames.add(exerciseKey(seed.key))
  }

  for (const fileName of planFiles) {
    const src = joinPath(inboxDir, fileName)
    try {
      const plan = await parsePlan(JSON.parse(await fs.readText(src)), trainingRepo)
      const missingExercises = [...new Set(plan.days.flatMap(d => d.actions.map(a => a.exerciseName)))]
        .filter(name => !knownNames.has(exerciseKey(name)))
      if (missingExercises.length > 0) {
        result.fileResults.push({
          fileName,
          type: "plan",
          status: "failed",
          message: `缺少动作: ${missingExercises.join("、")}`,
          missingExercises,
        })
        continue
      }

      await trainingRepo.saveRoutine(plan)
      result.importedPlans += 1
      await fs.move(src, joinPath(importedDir, fileName))
      result.importedFiles.push(fileName)
      result.fileResults.push({
        fileName,
        type: "plan",
        status: "imported",
        message: "计划已导入",
        missingExercises: [],
      })
    } catch (err) {
      result.fileResults.push({
        fileName,
        type: "plan",
        status: "failed",
        message: err instanceof Error ? err.message : String(err),
        missingExercises: [],
      })
    }
  }

  return result
}
