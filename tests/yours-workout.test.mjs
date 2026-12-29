import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import { DatabaseSync } from "node:sqlite"
import test from "node:test"

const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !/\.[a-z]+$/i.test(specifier) &&
      context.parentURL?.includes("/src/Yours/")
    ) {
      return next(`${specifier}.ts`, context)
    }
    return next(specifier, context)
  },
})

const { migrateLocalTrainingDatabase } = await import("../src/Yours/data/schema.ts")
const { LocalTrainingRepository } = await import("../src/Yours/data/training-repo.ts")
const { WorkoutSessionController } = await import("../src/Yours/workout/session-controller.ts")
const { computeCardPose, resolveDeckDropIndex, deckPosition, deckLayers } = await import("../src/Yours/workout/deck.ts")
const { computeScrubberGeometry, createScrubHandler } = await import("../src/Yours/workout/scrubber-geometry.ts")
const { sheenStart, SHEEN_MS, adjustRestTimer, evaluateRestTimer, startRestTimer } = await import("../src/Yours/workout/rest-timer.ts")
const { captureWorkout, resumeWorkout, restKey, openReminder, claimWriter, ALERT_KEY, RESUME_KEY } = await import('../src/Yours/workout/resume.ts')
const { createMemoryStore, readAppSettingsForBackup } = await import('../src/Yours/transfer/preferences.ts')
const { restAlerts } = await import('../src/Yours/workout/rest-alerts.ts')
hooks.deregister()

test("scrubbing cleans up on cancellation, ignores extra fingers and commits once", () => {
  const previews = [], ends = []
  const handle = createScrubHandler(x => previews.push(x), x => ends.push(x))
  const send = (touchId, phase, x) => handle({ touchId, phase, location: { x } })
  send("a", "began", 20)
  send("a", "moved", 110)
  send("a", "moved", 110)
  send("b", "began", 250)
  send("b", "ended", 250)
  send("a", "cancelled", 110)
  send("a", "ended", 130)
  send("c", "began", 110)
  send("c", "ended", 141)
  send("c", "ended", 141)
  assert.deepEqual(previews, [20, 110, 110])
  assert.deepEqual(ends, [null, 141])
})

test("the incoming card is readable by midpoint; only nearby bodies stay mounted", () => {
  for (let step = 0; step <= 1000; step++) {
    const pos = 5 + step / 1000
    const visible = deckLayers(pos, 200, true).filter(layer => layer.contentOpacity > 0)
    assert.ok(visible.length <= 3)
    const nearest = visible.find(layer => layer.index === Math.round(pos))
    assert.ok(nearest.contentOpacity >= 0.9)
  }
})

test("scrubber coordinate round trips across irregular groups and clamped edges", () => {
  for (const width of [120, 404, 900]) {
    const geom = computeScrubberGeometry(width, [3, 1, 2, 4, 1])
    assert.equal(geom.posFor(-1), 0)
    assert.equal(geom.posFor(width + 10), 10)
    for (let step = 0; step <= 1000; step++) {
      const pos = step / 100
      assert.ok(Math.abs(geom.posFor(geom.xFor(pos)) - pos) < 1e-9)
    }
  }
})

test("card snapshots use the latest log and keep draft priority", () => {
  const ctrl = new WorkoutSessionController({ repo: {} })
  const first = { actionIndex: 0, setIndex: 1, weight: 30 }
  const last = { ...first, weight: 45 }
  ctrl.load({ actionsSnapshot: [{ targetSets: 3 }] }, [first, last],
    [{ actionIndex: 0, setIndex: 1, weightText: "47." }])
  const cards = ctrl.getCardViewModels()
  assert.equal(cards[0].savedLog, last)
  assert.equal(cards[0].inputs.weightText, "47.")
  assert.deepEqual(cards.map(c => c.status), ["done", "expected", "pending"])
  ctrl.drafts.clear()
  assert.equal(ctrl.getCardViewModels()[0].inputs.weightText, "45")
})

test("sheen follows the rest target without replay on remount", () => {
  const timer = startRestTimer(0, 5, 2, 1)
  assert.equal(sheenStart(timer, 2, 4999), null)
  const { nextState } = evaluateRestTimer(timer, 5000)
  assert.equal(sheenStart(nextState, 1, 5000), null)
  assert.equal(sheenStart(nextState, 2, 5400), 5000)
  assert.equal(sheenStart(nextState, 2, 5000 + SHEEN_MS), null)
  assert.equal(sheenStart(adjustRestTimer(nextState, 15, 5100), 2, 5200), null)
})

test("drag retains departing layer across a card boundary without extra idle layers", () => {
  for (const p of [1.99, 2, 2.34]) assert.equal(deckLayers(p, 5, true).at(-1).index, 1)
  assert.equal(deckLayers(2.36, 5, true).at(-1).index, 2)
  assert.equal(deckLayers(2, 5).at(-1).index, 2)
})

test("rest ticks do not invalidate the app, haptics fire once, and elapsed time freezes at finish", () => {
  let changes = 0, haptics = 0
  const ctrl = new WorkoutSessionController({
    repo: {}, nowMs: () => 62000,
    onChange: () => changes++, onRestOvertimeHaptic: () => haptics++,
  })
  ctrl.session = { startedAt: 1, endedAt: null }
  ctrl.restTimer = startRestTimer(1000, 60, 1, 1)
  for (let ms = 1100; ms <= 62000; ms += 100) ctrl.tickRest(ms)
  assert.equal(changes, 0)
  assert.equal(haptics, 1)
  assert.equal(ctrl.elapsedSeconds, 61)
  ctrl.session.endedAt = 42
  assert.equal(ctrl.elapsedSeconds, 41)
})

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

test('last five seconds cannot be cut and an extended rest only buzzes once', () => {
  const timer = startRestTimer(0, 30, 1, 99)
  for (const now of [25000, 27000, 31000]) assert.equal(adjustRestTimer(timer, -15, now), timer)
  const expired = evaluateRestTimer(timer, 31000).nextState
  const extended = adjustRestTimer(expired, 15, 31000)
  assert.equal(evaluateRestTimer(extended, 31000).snapshot.remainingSeconds, 14)
  assert.equal(evaluateRestTimer(extended, 46000).snapshot.shouldFireOvertimeHaptic, false)
})

test("history commits edits and backfill together, preserving dates, IDs and deletion events", async () => {
  const db = createDb()
  await migrateLocalTrainingDatabase(db)
  const repo = new LocalTrainingRepository(db, () => 'test')
  const routine = await repo.saveRoutine({ name: 'A', totalWeeks: 1, daysPerWeek: 1,
    days: [{ week: 1, day: 1, name: 'Day', actions: [{ exerciseName: 'Bench', targetSets: 2 }] }] })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const s = await repo.startSessionFromDay(routine.id, day.id)
  const ctrl = new WorkoutSessionController({ repo })
  ctrl.load(s, [], [])
  await ctrl.submitSet(0, 2, { weightText: '45', repsText: '8' })
  const [original] = await repo.getLogsForSession(s.id)
  const meta = { startedAt: 1700000000, endedAt: 1700000060, note: 'updated', mood: 'good' }
  const changes = [{ sessionId: s.id, meta, logs: [
    { ...original, weight: 52.5, actualWeight: 52.5 },
    { ...original, id: -1, exerciseName: 'Row' },
  ] }]
  await assert.rejects(repo.saveHistory(changes), /active/)
  await repo.finishSession(s.id)
  const before = await repo.countPendingSyncEvents()
  await db.execute(`CREATE TRIGGER fail_extra BEFORE INSERT ON local_workout_logs BEGIN SELECT RAISE(ABORT, 'blocked'); END`)
  await assert.rejects(repo.saveHistory(changes), /blocked/)
  assert.equal(await repo.countPendingSyncEvents(), before)
  assert.equal((await repo.getSession(s.id)).startedAt, s.startedAt)
  assert.deepEqual(await repo.getLogsForSession(s.id), [original])
  await db.execute('DROP TRIGGER fail_extra')
  await repo.saveHistory(changes)
  const logs = await repo.getLogsForSession(s.id)
  assert.equal(logs.length, 2)
  const edited = logs.find(log => log.id === original.id)
  const added = logs.find(log => log.id !== original.id)
  assert.equal(edited.weight, 52.5)
  assert.equal(edited.syncId, original.syncId)
  assert.equal(added.createdAt, meta.startedAt)
  assert.equal(added.actionIndex, 1)
  assert.equal(added.exerciseName, 'Row')
  assert.equal((await repo.getSession(s.id)).note, 'updated')
  await repo.deleteSession(s.id)
  assert.equal(await repo.getSession(s.id), null)
  assert.deepEqual(await repo.getLogsForSession(s.id), [])
  assert.equal(await repo.countPendingSyncEvents(), before + 6)
})

test("manual duration survives card switches and is not overwritten by elapsed time", async () => {
  const adapter = createDb()
  await migrateLocalTrainingDatabase(adapter)
  const repo = new LocalTrainingRepository(adapter, () => "dev-test")
  const routine = await repo.saveRoutine({ name: "自由", totalWeeks: 1, daysPerWeek: 1,
    days: [{ week: 1, day: 1, name: "训练", actions: [
      { exerciseName: "跑步", recordMode: "free", targetDurationSeconds: 60, targetSets: 1 },
      { exerciseName: "卧推", recordMode: "standard", targetSets: 1 },
    ] }],
  })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const session = await repo.startSessionFromDay(routine.id, day.id)
  let now = 0
  const ctrl = new WorkoutSessionController({ repo, nowMs: () => now })
  ctrl.load(session, [], [])
  await ctrl.updateDraft(0, 1, { durationText: "76" })
  ctrl.jumpToFlat(1)
  now += 87000
  ctrl.jumpToFlat(0)
  assert.equal((await repo.getDraftsForSession(session.id))[0].durationText, "76")
  assert.ok((await ctrl.submitSet(0, 1)).ok)
  assert.equal(ctrl.logs[0].actualDurationSeconds, 76)
  assert.equal(ctrl.flatIndex, 1)
})

test("month records use local leap-day boundaries; weather skips future and empty finished sessions", async () => {
  const db = createDb()
  await migrateLocalTrainingDatabase(db)
  const repo = new LocalTrainingRepository(db, () => "dev-test")
  const routine = await repo.saveRoutine({ name: "月", totalWeeks: 1, daysPerWeek: 1,
    days: [{ week: 1, day: 1, name: "训练", actions: [{ exerciseName: "跑步", recordMode: "free", targetSets: 1 }] }],
  })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const start = new Date(2024, 1, 1).getTime() / 1000
  const end = new Date(2024, 2, 1).getTime() / 1000
  for (const [at, mood, ended] of [[start-1, 'great', null], [start, '', null], [end-1, '', null], [end, 'meh', end], [end+86400, 'good', null]]) {
    const s = await repo.startSessionFromDay(routine.id, day.id)
    await db.execute('UPDATE local_workout_sessions SET started_at=?, mood=?, ended_at=? WHERE id=?', [at, mood, ended, s.id])
  }
  assert.deepEqual([...(await repo.getMonthRecords(2024, 2)).keys()], ['2024-02-01', '2024-02-29'])
  assert.equal(await repo.latestMood(new Date(2024, 2, 1)), 'great')
})

test("undo keeps free duration, note and blank weight across restart behind newer empty sessions", async () => {
  const adapter = createDb()
  await migrateLocalTrainingDatabase(adapter)
  const repo = new LocalTrainingRepository(adapter, () => "dev-test")
  const routine = await repo.saveRoutine({ name: "自由", totalWeeks: 1, daysPerWeek: 1,
    days: [{ week: 1, day: 1, name: "训练", actions: [
      { exerciseName: "跑步", recordMode: "free", targetDurationSeconds: 60, targetSets: 1 },
      { exerciseName: "卧推", recordMode: "standard", targetSets: 1 },
    ] }],
  })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const session = await repo.startSessionFromDay(routine.id, day.id)
  const ctrl = new WorkoutSessionController({ repo })
  ctrl.load(session, [], [])
  const inputs = { durationText: "95", weightText: "", noteText: "慢跑", noteEdited: true }
  assert.ok((await ctrl.submitSet(0, 1, inputs)).ok)
  await ctrl.undoSet(0, 1)
  assert.equal(ctrl.logs.length, 0)
  assert.equal(ctrl.expectedFlat, 0)
  for (let i = 0; i < 11; i++) await repo.startSessionFromDay(routine.id, day.id)
  const resumed = await repo.findResumableSession()
  assert.equal(resumed.session.id, session.id)
  const restored = new WorkoutSessionController({ repo })
  restored.load(resumed.session, resumed.logs, resumed.drafts)
  for (const [key, value] of Object.entries(inputs)) assert.equal(restored.resolveInputs(0, 1)[key], value)
})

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
  const savedFrames = []
  const ctrl = new WorkoutSessionController({
    onChange: () => {
      if (ctrl.logs.length) savedFrames.push([ctrl.flatIndex, ctrl.restTimer.targetFlat])
    },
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
  assert.deepEqual(savedFrames, [[1, 1]])

  // 2. Type half-typed decimal in set 2 draft and swipe away without completing
  await ctrl.updateDraft(0, 2, { weightText: "62." })
  ctrl.jumpToFlat(2) // view free record
  assert.equal(ctrl.expectedFlat, 1) // viewing does NOT move expectedFlat

  // 3. Complete free record (action 1, set 1) and final bench (action 2, set 1)
  ctrl.adjustRest(15)
  await adapter.execute(`CREATE TRIGGER reject_set BEFORE INSERT ON local_workout_logs
    BEGIN SELECT RAISE(ABORT, 'write failed'); END`)
  assert.equal((await ctrl.submitSet(1, 1)).ok, false)
  assert.equal((await repo.getLogsForSession(session.id))[0].restSeconds, 90)
  assert.equal(ctrl.restTimer.plannedSeconds, 105)
  await adapter.execute('DROP TRIGGER reject_set')
  const rFree = await ctrl.submitSet(1, 1, { weightText: "0", durationText: "45" })
  assert.equal(rFree.ok, true)
  assert.equal(rFree.finishedNow, false)
  assert.equal((await repo.getLogsForSession(session.id))[0].restSeconds, 105)
  assert.equal(ctrl.logs[0].restSeconds, 105)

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

  clockMs += 12_500
  await adapter.execute(`CREATE TRIGGER reject_rest BEFORE UPDATE ON local_workout_logs
    BEGIN SELECT RAISE(ABORT, 'rest failed'); END`)
  await ctrl.skipRest()
  assert.equal(ctrl.restTimer.active, true)
  assert.match(ctrl.lastError, /rest failed/)
  await adapter.execute('DROP TRIGGER reject_rest')
  await ctrl.skipRest()
  assert.equal(ctrl.restTimer.active, false)
  assert.equal((await repo.getLogsForSession(session.id)).find(l => l.actionIndex === 2).restSeconds, 12)

  // 5. Complete second bench set -> enters completion card
  const r2 = await ctrl.submitSet(0, 2, { weightText: "62.5", repsText: "8" })
  assert.equal(r2.ok, true)
  assert.equal(r2.finishedNow, true)
  assert.equal(ctrl.finished, true)

  // 6. Undo from completion card, simulate app restart & resume, then finish
  await adapter.execute(`CREATE TRIGGER reject_undo BEFORE DELETE ON local_workout_logs
    BEGIN SELECT RAISE(ABORT, 'undo failed'); END`)
  await ctrl.undoLastFromCompletion()
  assert.match(ctrl.lastError, /undo failed/)
  assert.equal(ctrl.finished, true)
  assert.equal(ctrl.saving, false)
  assert.equal((await repo.getLogsForSession(session.id)).length, 4)
  assert.equal((await repo.getDraftsForSession(session.id)).length, 0)
  await adapter.execute('DROP TRIGGER reject_undo')
  await Promise.all([ctrl.undoLastFromCompletion(), ctrl.undoLastFromCompletion()])
  assert.equal(ctrl.finished, false)
  assert.equal(ctrl.lastError, null)
  assert.equal(ctrl.resolveInputs(0, 2).weightText, "62.5")

  const resumable = await repo.findResumableSession()
  assert.ok(resumable)
  const ctrl2 = new WorkoutSessionController({ repo, nowMs: () => clockMs })
  ctrl2.load(resumable.session, resumable.logs, resumable.drafts)
  assert.equal(ctrl2.finished, false)
  assert.equal(ctrl2.logs.length, 3)

  assert.equal(ctrl2.resolveInputs(0, 2).weightText, "62.5")
  const rFinishSet = await ctrl2.submitSet(ctrl2.exerciseIndex, ctrl2.setIndex)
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

test("replacement rolls back, rejects double taps and remaps rest", async () => {
  const db = createDb()
  await migrateLocalTrainingDatabase(db)
  const repo = new LocalTrainingRepository(db, () => "dev-test")
  const routine = await repo.saveRoutine({ name: "替换", days: [{ week: 1, day: 1, name: "测试", actions: [
    { exerciseName: "平板支撑", targetSets: 3, recordMode: "free" },
    { exerciseName: "卧推", targetSets: 2, recordMode: "standard" },
  ] }] })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const session = await repo.startSessionFromDay(routine.id, day.id)
  const ctrl = new WorkoutSessionController({ repo, nowMs: () => 1000 })
  ctrl.load(session, [], [])
  ctrl.jumpToFlat(1)
  await ctrl.updateDraft(0, 2, { note: "保留" })
  ctrl.restTimer = startRestTimer(1000, 60, 4, null)
  const replacement = { name: "卷腹", targetSets: 1 }
  await db.execute(`CREATE TRIGGER block_replace BEFORE DELETE ON local_workout_set_drafts BEGIN SELECT RAISE(ABORT, 'blocked'); END`)
  assert.equal(await ctrl.replaceAction(0, replacement), false)
  assert.match(ctrl.lastError, /blocked/)
  assert.equal((await repo.getSession(session.id)).actionsSnapshot[0].exerciseName, "平板支撑")
  assert.equal(ctrl.restTimer.targetFlat, 4)
  assert.equal(ctrl.drafts.size, 1)
  await db.execute('DROP TRIGGER block_replace')
  const first = ctrl.replaceAction(0, replacement)
  assert.equal(await ctrl.replaceAction(0, { name: "重复" }), false)
  assert.equal(await first, true)
  assert.equal(ctrl.lastError, null)
  assert.equal(ctrl.drafts.size, 0)
  assert.equal(ctrl.expectedFlat, 2)
  assert.equal(ctrl.restTimer.deadlineMs, 61000)
  assert.deepEqual(ctrl.flatSets[ctrl.restTimer.targetFlat], { exerciseIndex: 1, setIndex: 2 })
})

test("completed note saves independently, clearing and retry preserve actual values and rest", async () => {
  const db = createDb()
  await migrateLocalTrainingDatabase(db)
  const repo = new LocalTrainingRepository(db, () => 'test')
  const routine = await repo.saveRoutine({ name: '备注', days: [{ week: 1, day: 1, name: '测试', actions: [
    { exerciseName: '卧推', targetSets: 2, recordMode: 'standard', targetWeight: 40 },
  ] }] })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const session = await repo.startSessionFromDay(routine.id, day.id)
  const ctrl = new WorkoutSessionController({ repo })
  ctrl.load(session, [], [])
  await ctrl.submitSet(0, 1, { weightText: '52.5', repsText: '8', restText: '90' })
  const rest = ctrl.restTimer
  await ctrl.updateDraft(0, 1, { weightText: '62.' })
  const type = noteText => ctrl.updateDraft(0, 1, { noteText, noteEdited: true })
  await Promise.all([type('慢'), type('慢下放'), ctrl.saveNote(0, 1)])
  const [log] = await repo.getLogsForSession(session.id)
  assert.equal(log.note, '慢下放')
  assert.equal(log.actualWeight, 52.5)
  assert.equal(log.actualReps, 8)
  assert.equal((await repo.getDraftsForSession(session.id))[0].weightText, '62.')
  await type('')
  await db.execute(`CREATE TRIGGER fail_note BEFORE UPDATE OF note ON local_workout_logs BEGIN SELECT RAISE(ABORT, 'blocked'); END`)
  assert.equal(await ctrl.saveNote(0, 1), false)
  assert.equal(ctrl.logs[0].note, '慢下放')
  assert.equal(ctrl.resolveInputs(0, 1).noteText, '')
  await db.execute('DROP TRIGGER fail_note')
  assert.equal(await ctrl.saveNote(0, 1), true)
  assert.equal(ctrl.restTimer, rest)
  await ctrl.finishWorkout()
  const logs = await repo.getLogsForSession(session.id)
  assert.equal(logs.length, 1)
  assert.equal(logs[0].id, log.id)
  assert.equal(logs[0].note, '')
  assert.equal(logs[0].noteEdited, true)
})

test('startup skips stale, future and zero-action workouts without changing history', async () => {
  const db = createDb()
  await migrateLocalTrainingDatabase(db)
  const repo = new LocalTrainingRepository(db, () => 'test')
  const routine = await repo.saveRoutine({ name: '恢复', days: [{ week: 1, day: 1, name: '测试', actions: [
    { exerciseName: '卧推', targetSets: 2, recordMode: 'standard' },
  ] }] })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const session = await repo.startSessionFromDay(routine.id, day.id)
  const ctrl = new WorkoutSessionController({ repo })
  ctrl.load(session, [], [])
  await ctrl.submitSet(0, 1, { weightText: '40', repsText: '8' })
  const now = Math.floor(Date.now() / 1000)
  for (const hours of [5210, -1, 2]) {
    await db.execute('UPDATE local_workout_sessions SET started_at = ? WHERE id = ?', [now - hours * 3600, session.id])
    assert.equal((await repo.findResumableSession())?.session.id, hours === 2 ? session.id : undefined)
  }
  await db.execute(`UPDATE local_workout_sessions SET actions_snapshot_json = '[]' WHERE id = ?`, [session.id])
  assert.equal(await repo.findResumableSession(), null)
  assert.equal((await repo.getLogsForSession(session.id)).length, 1)
  assert.equal((await repo.getSession(session.id)).endedAt, null)
})

test('finish restores pending notes atomically without submitting other drafts or finishing twice', async () => {
  const db = createDb()
  await migrateLocalTrainingDatabase(db)
  const repo = new LocalTrainingRepository(db, () => 'test')
  const routine = await repo.saveRoutine({ name: '恢复', days: [{ week: 1, day: 1, name: '测试', actions: [
    { exerciseName: '卧推', targetSets: 2, recordMode: 'standard' },
  ] }] })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const session = await repo.startSessionFromDay(routine.id, day.id)
  const ctrl = new WorkoutSessionController({ repo })
  ctrl.load(session, [], [])
  await ctrl.submitSet(0, 1, { weightText: '52.5', repsText: '8', noteText: '旧' })
  await ctrl.updateDraft(0, 1, { noteText: '新', noteEdited: true, weightText: '62.' })
  await ctrl.updateDraft(0, 2, { noteText: '未完成', noteEdited: true })
  const restored = new WorkoutSessionController({ repo })
  const logs = () => repo.getLogsForSession(session.id)
  restored.load(session, await logs(), await repo.getDraftsForSession(session.id))
  await db.execute(`CREATE TRIGGER fail_finish BEFORE UPDATE OF ended_at ON local_workout_sessions BEGIN SELECT RAISE(ABORT, 'blocked'); END`)
  await assert.rejects(restored.finishWorkout(), /blocked/)
  assert.equal((await logs())[0].note, '旧')
  assert.equal(restored.logs[0].note, '旧')
  assert.equal(restored.saving, false)
  await db.execute('DROP TRIGGER fail_finish')
  await Promise.all([restored.finishWorkout({ note: '首次' }), restored.finishWorkout({ note: '重复' })])
  const saved = await logs()
  assert.equal(saved.length, 1)
  assert.equal(saved[0].note, '新')
  assert.equal(saved[0].actualWeight, 52.5)
  assert.equal(restored.logs[0].note, '新')
  assert.equal((await repo.getSession(session.id)).note, '首次')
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

test("deck previews both directions and dampens only the overshoot", () => {
  assert.equal(deckPosition(1, -153, 360, 4), 1.5)
  assert.equal(deckPosition(2, 153, 360, 4), 1.5)
  assert.equal(deckPosition(1, 612, 360, 4), -0.3)
  assert.equal(deckPosition(2, -612, 360, 4), 3.3)
  assert.deepEqual(deckLayers(0, 0), [])
  const layers = deckLayers(5.5, 10)
  assert.deepEqual(layers.map(l => l.index), [9, 8, 7, 6, 5])
  assert.equal(layers.at(-1).d, -0.5)
  assert.equal(layers.at(-1).contentOpacity, 1)
  assert.ok(layers.at(-2).contentOpacity > 0 && layers.at(-2).contentOpacity < 1)
  assert.equal(layers.at(-3).contentOpacity, 0)
  assert.equal(deckLayers(3, 4).length, 1)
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

  // targetFlat & progress are preserved on RestTimerSnapshot (drives rest frost UI)
  const restWithTarget = evaluateRestTimer(startRestTimer(start, 180, 1, 99), start + 1_000)
  assert.equal(restWithTarget.snapshot.targetFlat, 1)
  assert.ok(restWithTarget.snapshot.progress > 0.99)

  // Crossing zero fires haptic exactly once
  let s2 = startRestTimer(start, 10, 1, 99)
  const eval1 = evaluateRestTimer(s2, start + 12_000)
  assert.equal(eval1.snapshot.isOvertime, true)
  assert.equal(eval1.snapshot.shouldFireOvertimeHaptic, true)
  const eval2 = evaluateRestTimer(eval1.nextState, start + 15_000)
  assert.equal(eval2.snapshot.isOvertime, true)
  assert.equal(eval2.snapshot.shouldFireOvertimeHaptic, false)

  // 3D stacked card pose math (Flutter yours_workout_deck.dart:124-136)
  const front = computeCardPose(0, 396, 410)
  assert.equal(front.scale, 1)
  assert.equal(front.opacity, 1)
  assert.equal(front.dim, 0)

  const rear1 = computeCardPose(1, 396, 410)
  assert.ok(rear1.scale < 1 && rear1.scale > 0.9, "rear card 1 scales down smoothly")
  assert.ok(rear1.dim > 0, "rear card 1 applies progressive depth dimming")
  const peekTopPt = -rear1.offsetY - ((1 - rear1.scale) * 410) / 2
  assert.ok(peekTopPt >= 12, `rear card 1 should peek >= 12pt above front card, got ${peekTopPt}`)

  const swipedLeft = computeCardPose(-0.5, 396, 410)
  assert.ok(swipedLeft.offsetX < -150, "left-swiped card translates left")
  assert.ok(swipedLeft.rotateYDeg > 0, "left-swiped card tilts in 3D")
})

test("computeScrubberGeometry matches Flutter gapIn=2 / gapOut=5 and round-trips xFor/posFor", () => {
  const geom = computeScrubberGeometry(320, [3, 2, 1])
  assert.equal(geom.segs.length, 6)
  assert.equal(geom.isEmpty, false)

  // Intra-exercise gap (gapIn=2) between seg 0 and seg 1
  const gapInActual = geom.segs[1].x - (geom.segs[0].x + geom.segs[0].width)
  assert.ok(Math.abs(gapInActual - 2) < 0.01)

  // Inter-exercise gap (gapOut=5) between seg 2 (end of ex 0) and seg 3 (start of ex 1)
  const gapOutActual = geom.segs[3].x - (geom.segs[2].x + geom.segs[2].width)
  assert.ok(Math.abs(gapOutActual - 5) < 0.01)

  // Round-trip xFor <-> posFor across integer and fractional positions
  for (const p of [0, 0.5, 1, 2.3, 4, 5]) {
    const x = geom.xFor(p)
    const back = geom.posFor(x)
    assert.ok(Math.abs(back - p) < 0.001, `expected ${p}, got ${back}`)
  }
})

test("replaceAction supports full _ReplacementActionSheet parameter overrides", async () => {
  const adapter = createDb()
  await migrateLocalTrainingDatabase(adapter)
  const repo = new LocalTrainingRepository(adapter, () => "dev-test")
  const routine = await repo.saveRoutine({
    name: "覆盖测试",
    days: [
      {
        week: 1,
        day: 1,
        name: "推",
        actions: [
          { exerciseName: "卧推", targetSets: 4, targetReps: 8, targetWeight: 60, restSeconds: 90, recordMode: "standard" },
        ],
      },
    ],
  })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const session = await repo.startSessionFromDay(routine.id, day.id)
  const ctrl = new WorkoutSessionController({ repo })
  ctrl.load(session, [], [])
  ctrl.jumpToFlat(3) // viewing set 4

  await ctrl.replaceAction(0, {
    name: "上斜哑铃卧推",
    recordMode: "standard",
    targetSets: 2,
    targetReps: 12,
    targetWeight: 22.5,
    restSeconds: 60,
    note: "慢下放",
  })

  assert.equal(ctrl.actions[0].exerciseName, "上斜哑铃卧推")
  assert.equal(ctrl.actions[0].targetSets, 2)
  assert.equal(ctrl.actions[0].targetReps, 12)
  assert.equal(ctrl.actions[0].targetWeight, 22.5)
  assert.equal(ctrl.actions[0].restSeconds, 60)
  assert.equal(ctrl.actions[0].note, "慢下放")
  assert.equal(ctrl.flatSets.length, 2)
  assert.equal(ctrl.setIndex, 2) // clamped safely when sets shrank from 4 to 2
})

async function startRestFixture() {
  const db = createDb()
  await migrateLocalTrainingDatabase(db)
  const repo = new LocalTrainingRepository(db, () => 'local')
  const routine = await repo.saveRoutine({ name: 'Rest', totalWeeks: 1, daysPerWeek: 1,
    days: [{ week: 1, day: 1, name: 'Day', actions: [{ exerciseName: 'Bench', targetSets: 5, restSeconds: 120 }] }] })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const s = await repo.startSessionFromDay(routine.id, day.id)
  const now = s.startedAt * 1000 + 1000
  const c = new WorkoutSessionController({ repo, nowMs: () => now })
  c.load(s, [], [])
  return { db, repo, c, s, now }
}

test('cold start recovers empty first set only with a valid device-local workout point', async () => {
  const { repo, c, now } = await startRestFixture()
  const p = captureWorkout(c, true)
  assert.equal((await resumeWorkout(repo, p, now)).point.visible, true)
  assert.equal(await resumeWorkout(repo, null, now), null)
  assert.equal(await resumeWorkout(repo, { ...p, syncId: 'different' }, now), null)
  assert.equal(await resumeWorkout(repo, p, now + 86400000), null)
  const store = createMemoryStore({ [RESUME_KEY]: p, [ALERT_KEY]: true })
  claimWriter(store, assert.fail)
  assert.deepEqual(readAppSettingsForBackup(store).extra, {})
})

test('rest is deadline based across process loss; restore viewed and expected cards separately', async () => {
  const { repo, c, now, s } = await startRestFixture()
  await c.submitSet(0, 3)
  const old = restKey(c)
  c.adjustRest(15)
  c.jumpToFlat(1)
  await c.updateDraft(0, 2, { weightText: '42.' })
  const p = JSON.parse(JSON.stringify(captureWorkout(c, true)))
  for (const delay of [30, 134, 135, 165, 600]) {
    const time = now + delay * 1000
    const { data, point } = await resumeWorkout(repo, p, time)
    const restored = new WorkoutSessionController({ repo, nowMs: () => time, onRestOvertimeHaptic: assert.fail })
    restored.load(data.session, data.logs, data.drafts, point)
    restored.tickRest()
    assert.equal(restored.flatIndex, 1)
    assert.equal(restored.expectedFlat, 3)
    assert.equal(restored.resolveInputs(0, 2).weightText, '42.')
    assert.equal(restored.elapsedSeconds, 1 + delay)
    assert.equal(evaluateRestTimer(restored.restTimer, time).snapshot.remainingSeconds || 0, 135 - delay)
    assert.equal(openReminder(restored, old), false)
    assert.equal(openReminder(restored, restKey(c)), true)
    assert.equal(restored.flatIndex, 3)
    if (delay === 600) await restored.submitSet(0, 4)
  }
  assert.equal((await repo.getLogsForSession(s.id))[0].restSeconds, 135)
  assert.equal((await resumeWorkout(repo, p, now)).point, undefined)
})

test('invalid rest, skip, undo and finish invalidate old notification routes', async () => {
  const { repo, c, now } = await startRestFixture()
  await c.submitSet(0, 1)
  const p = captureWorkout(c, true)
  const key = restKey(c)
  for (const bad of [{ targetFlat: 0 }, { targetFlat: 99 }, { sourceLogId: 999 }, { deadlineMs: NaN }]) {
    const other = new WorkoutSessionController({ repo, nowMs: () => now })
    other.load(c.session, c.logs, [], { ...p, rest: { ...p.rest, ...bad } })
    assert.equal(other.restTimer.active, false)
  }
  await c.skipRest()
  assert.equal(openReminder(c, key), false)
  await c.undoSet(0, 1)
  assert.equal(restKey(c), null)
  await c.submitSet(0, 1)
  assert.equal(openReminder(c, key), false)
  await c.finishWorkout()
  assert.equal(captureWorkout(c, true), null)
  assert.equal(await resumeWorkout(repo, p, now), null)
})

test('old instance cannot write drafts or commit transactions; simultaneous inserts have one winner', async () => {
  const { db, s, repo, c } = await startRestFixture()
  const store = createMemoryStore()
  let stale = 0
  const old = claimWriter(store, () => stale++).guard(db)
  claimWriter(store, assert.fail)
  await assert.rejects(old.execute('SELECT 1'), /another window/)
  await assert.rejects(old.transaction([]), /another window/)
  assert.equal(stale, 2)
  const other = new WorkoutSessionController({ repo })
  other.load(s, [], [])
  const before = await repo.countPendingSyncEvents()
  const result = await Promise.all([c.submitSet(0, 1), other.submitSet(0, 1)])
  assert.equal(result.filter(r => r.ok).length, 1)
  assert.equal((await repo.getLogsForSession(s.id)).length, 1)
  assert.equal(await repo.countPendingSyncEvents(), before + 1)
})

test('pending typing cannot recreate a draft after submission', async () => {
  const { c, repo, s } = await startRestFixture()
  const write = repo.upsertSetDraft.bind(repo)
  let release
  const barrier = new Promise(r => { release = r })
  repo.upsertSetDraft = async draft => { await barrier; await write(draft) }
  const edit = c.updateDraft(0, 1, { weightText: '3' })
  await Promise.resolve()
  const next = c.updateDraft(0, 1, { weightText: '35' })
  const submit = c.submitSet(0, 1)
  release()
  await Promise.all([edit, next, submit])
  assert.equal((await repo.getLogsForSession(s.id))[0].weight, 35)
  assert.equal((await repo.getDraftsForSession(s.id)).length, 0)
})

test('notification changes during scheduling converge to one alert; preserve unrelated IDs', async () => {
  const request = key => ({ identifier: key, content: { userInfo: { yoursRest: key } } })
  let pending = [{ identifier: 'other', content: { userInfo: {} } }]
  let delivered = [{ request: request('old') }]
  let failures = 0, calls = 0
  let release, entered
  const barrier = new Promise(r => { release = r })
  const ready = new Promise(r => { entered = r })
  const update = restAlerts({
    getAllPendingsOfCurrentScript: async () => pending,
    getAllDeliveredsOfCurrentScript: async () => delivered,
    removePendings: async ids => { pending = pending.filter(item => !ids.includes(item.identifier)) },
    removeDelivereds: async ids => { delivered = delivered.filter(item => !ids.includes(item.request.identifier)) },
  }, async ({ key }) => {
    calls++
    entered()
    await barrier
    if (key === 'denied') return false
    pending.push(request(key))
    return true
  }, () => true, () => failures++)
  const set = key => update({ key, deadline: Date.now() + 10000 })
  void set('a')
  await ready
  void set('b')
  void set('c')
  release()
  await set('c')
  assert.equal(calls, 2)
  assert.deepEqual(pending.map(p => p.identifier), ['other', 'c'])
  assert.deepEqual(delivered, [])
  await update(null)
  await set('denied')
  assert.equal(failures, 1)
  assert.deepEqual(pending.map(p => p.identifier), ['other'])
})
