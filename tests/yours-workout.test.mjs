import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import { DatabaseSync } from "node:sqlite"
import test from "node:test"

const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !/\.[a-z]+$/i.test(specifier) &&
      context.parentURL?.includes("/scripts/Yours/")
    ) {
      return next(`${specifier}.ts`, context)
    }
    return next(specifier, context)
  },
})

const { migrateLocalTrainingDatabase } = await import("../scripts/Yours/data/schema.ts")
const { LocalTrainingRepository } = await import("../scripts/Yours/data/training-repo.ts")
const { WorkoutSessionController } = await import("../scripts/Yours/workout/session-controller.ts")
const { resolveDeckDropIndex } = await import("../scripts/Yours/workout/deck.ts")
const { adjustRestTimer, evaluateRestTimer, startRestTimer } = await import("../scripts/Yours/workout/rest-timer.ts")
hooks.deregister()

function createDb() {
  const db = new DatabaseSync(":memory:")
  db.exec("PRAGMA foreign_keys = ON;")
  return {
    async schemaVersion() {
      return Number(db.prepare("PRAGMA user_version").get()?.user_version ?? 0)
    },
    async execute(sql, args = []) {
      if (!args || args.length === 0) db.exec(sql)
      else db.prepare(sql).run(...args)
    },
    async fetchAll(sql, args = []) {
      return args && args.length > 0 ? db.prepare(sql).all(...args) : db.prepare(sql).all()
    },
    async fetchOne(sql, args = []) {
      return (args && args.length > 0 ? db.prepare(sql).get(...args) : db.prepare(sql).get()) ?? null
    },
    async transaction(steps) {
      db.exec("BEGIN IMMEDIATE")
      try {
        for (const s of steps) {
          const args = s.args ?? []
          if (args.length === 0) db.exec(s.sql)
          else db.prepare(s.sql).run(...args)
        }
        db.exec("COMMIT")
      } catch (e) {
        db.exec("ROLLBACK")
        throw e
      }
    },
  }
}

test("Section 4.1 canonical scenario: Bench x2, Free x1, Bench x1 with drafts, wrap-around, edit, undo, resume", async () => {
  const adapter = createDb()
  await migrateLocalTrainingDatabase(adapter)
  const repo = new LocalTrainingRepository(adapter, () => "dev-test")

  const routine = await repo.saveRoutine({
    name: "样稿计划",
    totalWeeks: 4,
    daysPerWeek: 4,
    days: [
      {
        week: 1,
        day: 1,
        name: "样稿日",
        actions: [
          { exerciseName: "卧推", targetSets: 2, targetReps: 8, targetWeight: 60, restSeconds: 90, recordMode: "standard" },
          { exerciseName: "自由活动", targetSets: 1, targetDurationSeconds: 0, recordMode: "free" },
          { exerciseName: "卧推", targetSets: 1, targetReps: 10, targetWeight: 50, restSeconds: 60, recordMode: "standard" },
        ],
      },
    ],
  })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const session = await repo.startSessionFromDay(routine.id, day.id)

  let clockMs = 1_700_000_000_000
  let hapticFires = 0
  const ctrl = new WorkoutSessionController({
    repo,
    nowMs: () => clockMs,
    onRestOvertimeHaptic: () => { hapticFires += 1 },
  })
  ctrl.load(session, [], [])

  assert.equal(ctrl.flatSets.length, 4)

  // 1. Complete first bench set (action 0, set 1)
  const r1 = await ctrl.submitSet(0, 1, { weightText: "60", repsText: "8", restText: "90" })
  assert.equal(r1.ok, true)
  assert.equal(r1.targetFlat, 1) // points to action 0, set 2
  assert.equal(ctrl.restTimer.active, true)
  ctrl.advanceToFlat(r1.targetFlat)

  // 2. Type half-typed decimal in set 2 draft and swipe away without completing
  await ctrl.updateDraft(0, 2, { weightText: "62." })
  ctrl.jumpToFlat(2) // view free record
  assert.equal(ctrl.expectedFlat, 1) // viewing does NOT move expectedFlat

  // 3. Complete free record (action 1, set 1) and final bench (action 2, set 1)
  const rFree = await ctrl.submitSet(1, 1, { weightText: "0", durationText: "45" })
  assert.equal(rFree.ok, true)
  assert.equal(rFree.finishedNow, false)

  const rLast = await ctrl.submitSet(2, 1, { weightText: "50", repsText: "10" })
  assert.equal(rLast.ok, true)
  // Wraps around back to uncompleted set 2 (flat index 1)
  assert.equal(rLast.targetFlat, 1)
  assert.equal(ctrl.resolveInputs(0, 2).weightText, "62.") // draft preserved!

  // 4. Edit already-completed first set -> must NOT duplicate, restart rest, or shift expectedFlat
  const prevExpected = ctrl.expectedFlat
  const rEdit = await ctrl.submitSet(0, 1, { weightText: "65", repsText: "8" })
  assert.equal(rEdit.ok, true)
  assert.equal(rEdit.isUpdate, true)
  assert.equal(ctrl.expectedFlat, prevExpected)

  // 5. Complete second bench set -> enters completion card
  const r2 = await ctrl.submitSet(0, 2, { weightText: "62.5", repsText: "8" })
  assert.equal(r2.ok, true)
  assert.equal(r2.finishedNow, true)
  assert.equal(ctrl.finished, true)

  // 6. Undo from completion card, simulate app restart & resume, then finish
  await ctrl.undoLastFromCompletion()
  assert.equal(ctrl.finished, false)

  const resumable = await repo.findResumableSession()
  assert.ok(resumable)
  const ctrl2 = new WorkoutSessionController({ repo, nowMs: () => clockMs })
  ctrl2.load(resumable.session, resumable.logs, resumable.drafts)
  assert.equal(ctrl2.finished, false)
  assert.equal(ctrl2.logs.length, 3)

  const rFinishSet = await ctrl2.submitSet(ctrl2.exerciseIndex, ctrl2.setIndex, { weightText: "62.5", repsText: "8" })
  assert.equal(rFinishSet.finishedNow, true)

  // Verify 4 distinct logs in SQLite and both bench blocks isolated
  const allLogs = await repo.getLogsForSession(session.id)
  assert.equal(allLogs.length, 4)
  assert.equal(allLogs.filter((l) => l.actionIndex === 0).length, 2)
  assert.equal(allLogs.filter((l) => l.actionIndex === 2).length, 1)
  const summary = ctrl2.getSummaryCounts()
  assert.equal(summary.doneFreeRecords, 1)
  assert.equal(summary.totalVolume, 65 * 8 + 62.5 * 8 + 50 * 10)
  assert.equal(hapticFires, 0)
})

test("mid-workout replacement isolates targeted action block and clears stale drafts", async () => {
  const adapter = createDb()
  await migrateLocalTrainingDatabase(adapter)
  const repo = new LocalTrainingRepository(adapter, () => "dev-test")

  const routine = await repo.saveRoutine({
    name: "替换测试",
    days: [
      {
        week: 1,
        day: 1,
        name: "胸",
        actions: [
          { exerciseName: "卧推", targetSets: 2, targetReps: 8, targetWeight: 60, recordMode: "standard" },
          { exerciseName: "卧推", targetSets: 1, targetReps: 10, targetWeight: 50, recordMode: "standard" },
        ],
      },
    ],
  })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const session = await repo.startSessionFromDay(routine.id, day.id)
  const ctrl = new WorkoutSessionController({ repo })
  ctrl.load(session, [], [])

  await ctrl.updateDraft(0, 1, { weightText: "70" })
  await ctrl.replaceAction(0, { name: "哑铃卧推" })

  assert.equal(ctrl.actions[0].exerciseName, "哑铃卧推")
  assert.equal(ctrl.actions[1].exerciseName, "卧推") // duplicate block untouched
  assert.equal(ctrl.drafts.size, 0) // stale draft cleared

  const originalDay = await repo.getTrainingDay(day.id)
  assert.equal(originalDay.actions[0].exerciseName, "卧推") // plan untouched
})

test("drag drop math & rest timer clamp / single-fire overtime haptic", () => {
  // Velocity thresholds ±400 pt/s
  assert.equal(resolveDeckDropIndex(1, -20, -450, 360, 4), 2)
  assert.equal(resolveDeckDropIndex(1, 20, 450, 360, 4), 0)
  // Short drag snaps back
  assert.equal(resolveDeckDropIndex(1, -40, 0, 360, 4), 1)
  // Long drag jumps directly, clamped
  assert.equal(resolveDeckDropIndex(0, -1000, 0, 360, 4), 3)

  // Rest timer
  const start = 10_000
  let state = startRestTimer(start, 20, 1, 99)
  state = adjustRestTimer(state, -30, start + 2_000)
  assert.ok(state.plannedSeconds >= 5)

  state = adjustRestTimer(state, 5000, start + 2_000)
  assert.equal(state.plannedSeconds, 3600)

  // Crossing zero fires haptic exactly once
  let s2 = startRestTimer(start, 10, 1, 99)
  const eval1 = evaluateRestTimer(s2, start + 12_000)
  assert.equal(eval1.snapshot.isOvertime, true)
  assert.equal(eval1.snapshot.shouldFireOvertimeHaptic, true)
  const eval2 = evaluateRestTimer(eval1.nextState, start + 15_000)
  assert.equal(eval2.snapshot.isOvertime, true)
  assert.equal(eval2.snapshot.shouldFireOvertimeHaptic, false)
})
