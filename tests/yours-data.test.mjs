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

const { migrateCustomExercisesDatabase, migrateLocalTrainingDatabase } = await import("../scripts/Yours/data/schema.ts")
const { LocalTrainingRepository } = await import("../scripts/Yours/data/training-repo.ts")
const { CustomExerciseRepository } = await import("../scripts/Yours/data/exercise-repo.ts")
const { EXERCISE_SEED_ITEMS } = await import("../scripts/Yours/assets/exercise-seed.ts")
const { groupExercisesByBodyPart, matchesExerciseQuery } = await import("../scripts/Yours/data/exercise-identity.ts")
const { volumeRangeStart } = await import("../scripts/Yours/data/stats.ts")
hooks.deregister()

function createNodeDbAdapter() {
  const db = new DatabaseSync(":memory:")
  db.exec("PRAGMA foreign_keys = ON;")
  const adapter = {
    async schemaVersion() {
      const row = db.prepare("PRAGMA user_version").get()
      return Number(row?.user_version ?? 0)
    },
    async execute(sql, args = []) {
      if (!args || args.length === 0) db.exec(sql)
      else db.prepare(sql).run(...args)
    },
    async fetchAll(sql, args = []) {
      return args && args.length > 0 ? db.prepare(sql).all(...args) : db.prepare(sql).all()
    },
    async fetchOne(sql, args = []) {
      const row = args && args.length > 0 ? db.prepare(sql).get(...args) : db.prepare(sql).get()
      return row ?? null
    },
    async transaction(steps) {
      db.exec("BEGIN IMMEDIATE")
      try {
        for (const step of steps) {
          const args = step.args ?? []
          if (args.length === 0) db.exec(step.sql)
          else db.prepare(step.sql).run(...args)
        }
        db.exec("COMMIT")
      } catch (err) {
        db.exec("ROLLBACK")
        throw err
      }
    },
  }
  return { db, adapter }
}

test("fresh local_training v11 & custom_exercises v2 schemas create cleanly and seed built-in exercises", async () => {
  const t = createNodeDbAdapter()
  const e = createNodeDbAdapter()
  await migrateLocalTrainingDatabase(t.adapter)
  await migrateCustomExercisesDatabase(e.adapter)

  assert.equal(await t.adapter.schemaVersion(), 11)
  assert.equal(await e.adapter.schemaVersion(), 2)

  const exRepo = new CustomExerciseRepository(e.adapter)
  const seeded = await exRepo.seedIfEmpty(EXERCISE_SEED_ITEMS)
  assert.equal(seeded, EXERCISE_SEED_ITEMS.length)
  assert.ok(seeded > 0)

  const all = await exRepo.listExercises()
  const groups = groupExercisesByBodyPart(all)
  assert.ok(groups.length > 0)
  assert.ok(all.filter((x) => matchesExerciseQuery(x, all[0].chineseName.slice(0, 1))).length >= 1)
})

test("v10 to v11 migration preserves existing sessions and initializes empty mood", async () => {
  const { db, adapter } = createNodeDbAdapter()
  db.exec(`
    CREATE TABLE local_routines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sync_id TEXT NOT NULL DEFAULT 'r1',
      remote_id INTEGER NULL,
      name TEXT NOT NULL,
      total_weeks INTEGER NOT NULL DEFAULT 4,
      days_per_week INTEGER NOT NULL DEFAULT 4,
      archived INTEGER NOT NULL DEFAULT 0,
      completed_weeks_json TEXT NOT NULL DEFAULT '[]',
      sync_status TEXT NOT NULL DEFAULT 'pending',
      deleted INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE local_workout_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sync_id TEXT NOT NULL DEFAULT 's1',
      remote_id INTEGER NULL,
      routine_id INTEGER NOT NULL,
      day_id INTEGER NULL,
      routine_name_snapshot TEXT NOT NULL DEFAULT 'Old Routine',
      routine_sync_id_snapshot TEXT NOT NULL DEFAULT 'r1',
      day_name_snapshot TEXT NOT NULL DEFAULT 'Day 1',
      day_week_snapshot INTEGER NULL,
      day_index_snapshot INTEGER NULL,
      day_sync_id_snapshot TEXT NOT NULL DEFAULT '',
      actions_snapshot_json TEXT NOT NULL DEFAULT '[]',
      actions_customized INTEGER NOT NULL DEFAULT 0,
      started_at INTEGER NOT NULL,
      ended_at INTEGER NULL,
      note TEXT NOT NULL DEFAULT 'old note',
      sync_status TEXT NOT NULL DEFAULT 'pending',
      updated_at INTEGER NOT NULL
    );
    INSERT INTO local_routines (name, created_at, updated_at) VALUES ('Old Routine', 1700000000, 1700000000);
    INSERT INTO local_workout_sessions (routine_id, started_at, ended_at, updated_at)
      VALUES (1, 1700000100, 1700003700, 1700003700);
    PRAGMA user_version = 10;
  `)

  await migrateLocalTrainingDatabase(adapter)
  assert.equal(await adapter.schemaVersion(), 11)
  const row = await adapter.fetchOne("SELECT * FROM local_workout_sessions WHERE id = 1")
  assert.equal(row.mood, "")
  assert.equal(row.note, "old note")
  assert.equal(row.routine_name_snapshot, "Old Routine")
})

test("routine deletion preserves historical session snapshots; stats exclude free sets and empty sessions", async () => {
  const { adapter } = createNodeDbAdapter()
  await migrateLocalTrainingDatabase(adapter)
  const repo = new LocalTrainingRepository(adapter, () => "dev-1")

  const routine = await repo.saveRoutine({
    name: "力量周期",
    totalWeeks: 4,
    daysPerWeek: 4,
    days: [
      {
        week: 1,
        day: 1,
        name: "推力日",
        actions: [
          { exerciseName: "卧推", targetSets: 2, targetReps: 8, targetWeight: 60, recordMode: "standard" },
          { exerciseName: "拉伸", targetSets: 1, targetDurationSeconds: 120, recordMode: "free" },
        ],
      },
    ],
  })
  const [day] = await repo.listDaysForRoutine(routine.id)
  const s1 = await repo.startSessionFromDay(routine.id, day.id)

  await repo.saveSetLog({
    sessionId: s1.id,
    routineId: routine.id,
    dayId: day.id,
    exerciseName: "卧推",
    actionIndex: 0,
    setIndex: 1,
    recordMode: "standard",
    weight: 60,
    reps: 8,
    durationSeconds: 0,
    actualWeight: 60,
    actualReps: 8,
    actualDurationSeconds: null,
    restSeconds: 90,
    note: "",
    noteEdited: false,
  })
  await repo.saveSetLog({
    sessionId: s1.id,
    routineId: routine.id,
    dayId: day.id,
    exerciseName: "拉伸",
    actionIndex: 1,
    setIndex: 1,
    recordMode: "free",
    weight: 0,
    reps: 0,
    durationSeconds: 120,
    actualWeight: null,
    actualReps: null,
    actualDurationSeconds: 120,
    restSeconds: null,
    note: "",
    noteEdited: false,
  })
  await repo.finishSession(s1.id, { note: "状态不错", mood: "great" })

  // Empty finished session should NOT increase training days
  const sEmpty = await repo.startSessionFromDay(routine.id, day.id)
  await repo.finishSession(sEmpty.id, { note: "", mood: null })

  // Soft-deleting routine keeps session snapshot intact
  await repo.deleteRoutine(routine.id)
  const routines = await repo.listRoutines()
  assert.equal(routines.length, 0)

  const reloaded = await repo.getSession(s1.id)
  assert.equal(reloaded.routineNameSnapshot, "力量周期")
  assert.equal(reloaded.dayNameSnapshot, "推力日")

  const nowSec = Math.floor(Date.now() / 1000)
  const summary = await repo.getProfileSummary(nowSec, 1)
  assert.equal(summary.totalWorkoutDays, 1)
  assert.equal(summary.volumeByRange.day, 480) // 60 * 8, free set excluded
  assert.equal(summary.volumeByRange.week, 480)

  const daily = await repo.getDailyRecords(nowSec - 86400, nowSec + 86400)
  assert.equal(daily.size, 1)
  const onlyDay = [...daily.values()][0]
  assert.equal(onlyDay.setCount, 1)
  assert.equal(onlyDay.freeRecordCount, 1)
  assert.equal(onlyDay.totalVolume, 480)
  assert.equal(onlyDay.mood, "great")

  // Week start respects Monday vs Sunday
  const wed = Math.floor(new Date(2026, 11, 30, 12, 0, 0).getTime() / 1000) // Wednesday
  const monStart = new Date(volumeRangeStart("week", wed, 1) * 1000)
  const sunStart = new Date(volumeRangeStart("week", wed, 7) * 1000)
  assert.equal(monStart.getDay(), 1)
  assert.equal(sunStart.getDay(), 0)
})
