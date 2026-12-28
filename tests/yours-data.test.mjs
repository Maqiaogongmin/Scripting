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
const {
  EXERCISE_BODY_PART_PRESETS,
  groupExercisesByBodyPart,
  groupExercisesByPart,
  hasExactExerciseNameMatch,
  localizedBuiltInExercise,
  localizedExerciseCategory,
  selectedExerciseBlocks,
  matchesExerciseQuery,
  splitHighlightRuns,
} = await import("../scripts/Yours/data/exercise-identity.ts")
const { volumeRangeStart } = await import("../scripts/Yours/data/stats.ts")
hooks.deregister()

test("picker distinguishes namesakes and targets only the last repeated block", () => {
  const library = [
    { id: 1, syncId: 'a', chineseName: '卧推', englishName: 'Bench Press' },
    { id: 2, syncId: 'b', chineseName: '卧推', englishName: 'Machine Press' },
  ]
  const actions = [{ exerciseId: 1 }, { exerciseSyncId: 'b', exerciseId: 1 }, { exerciseId: 1 }]
  assert.deepEqual([...selectedExerciseBlocks(actions, library)], [[1, 2], [2, 1]])
  assert.deepEqual([...selectedExerciseBlocks(actions.slice(0, 2), library)], [[1, 0], [2, 1]])
  const legacy = [{ exerciseName: '卧推' }, { exerciseName: ' BENCH  press ' }]
  assert.deepEqual([...selectedExerciseBlocks(legacy, library)], [[1, 1]])
  assert.equal(selectedExerciseBlocks(legacy.slice(0, 1), library).size, 0)
})

test("exercise search combines equipment and name in any order", () => {
  const ex = { chineseName: '卧推', englishName: 'Bench Press', equipment: '杠铃', bodyPart: '胸', isCustom: true }
  assert.ok(matchesExerciseQuery(ex, ' 杠铃  BENCH '))
  assert.ok(matchesExerciseQuery(ex, '卧推 杠铃'))
  assert.ok(!matchesExerciseQuery(ex, '哑铃 卧推'))
})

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

test("legacy columns are restored before indexing, and history edits by log ID", async (t) => {
  const training = createNodeDbAdapter()
  const exercises = createNodeDbAdapter()
  t.after(() => {
    training.db.close()
    exercises.db.close()
  })
  await migrateLocalTrainingDatabase(training.adapter)
  await migrateCustomExercisesDatabase(exercises.adapter)

  // Remove the columns that are absent in the Flutter v3 and v1 migration fixtures.
  training.db.exec(`
    DROP INDEX idx_workout_logs_session;
    ALTER TABLE local_workout_logs DROP COLUMN action_index;
    PRAGMA user_version = 3;
    INSERT INTO local_routines (id, name, created_at, updated_at) VALUES (1, 'Legacy', 1700000000, 1700000000);
    INSERT INTO local_workout_sessions (id, routine_id, started_at, updated_at)
      VALUES (1, 1, 1700000000, 1700000000);
    INSERT INTO local_workout_logs
      (id, session_id, routine_id, exercise_name, set_index, weight, reps, created_at)
      VALUES (1, 1, 1, 'Bench', 1, 50, 5, 1700000010),
             (2, 1, 1, 'Squat', 1, 80, 5, 1700000020);
  `)
  exercises.db.exec(`
    DROP INDEX idx_custom_exercises_sync_id;
    ALTER TABLE custom_exercises DROP COLUMN sync_id;
    PRAGMA user_version = 1;
    INSERT INTO custom_exercises
      (id, chinese_name, body_part, equipment, primary_muscles, description, created_at, updated_at)
      VALUES (1, '旧动作', '腿', '杠铃', '', '', 1700000000, 1700000000);
  `)

  await migrateLocalTrainingDatabase(training.adapter)
  await migrateCustomExercisesDatabase(exercises.adapter)
  const repo = new LocalTrainingRepository(training.adapter)
  const exerciseRepo = new CustomExerciseRepository(exercises.adapter)
  const before = await repo.getLogsForSession(1)
  const exercise = await exerciseRepo.getById(1)

  assert.equal(await training.adapter.schemaVersion(), 11)
  assert.equal(await exercises.adapter.schemaVersion(), 2)
  assert.equal(exercise.chineseName, "旧动作")
  assert.ok(exercise.syncId)
  assert.deepEqual(before.map(log => log.actionIndex), [-1, -1])
  for (const [db, table, index] of [
    [training.db, "local_workout_logs", "idx_workout_logs_session"],
    [exercises.db, "custom_exercises", "idx_custom_exercises_sync_id"],
  ]) {
    assert.ok(db.prepare(`PRAGMA index_list(${table})`).all().some(row => row.name === index))
    assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok")
  }

  await migrateLocalTrainingDatabase(training.adapter)
  await migrateCustomExercisesDatabase(exercises.adapter)
  assert.deepEqual(await repo.getLogsForSession(1), before)
  assert.deepEqual(await exerciseRepo.getById(1), exercise)

  const edited = await repo.updateSetLog(1, {
    weight: 52,
    reps: 5,
    durationSeconds: 0,
    actualWeight: 52,
    actualReps: 5,
    actualDurationSeconds: null,
    restSeconds: null,
    note: "历史修订",
    noteEdited: true,
  })
  assert.equal(edited.id, before[0].id)
  assert.equal(edited.syncId, before[0].syncId)
  assert.equal(edited.exerciseName, "Bench")
  assert.equal(edited.weight, 52)
  assert.equal(edited.note, "历史修订")
  assert.deepEqual(await repo.getLogsForSession(1), [edited, before[1]])
  const [event] = await repo.listPendingSyncEvents()
  assert.equal(event.entity_id, edited.id)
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

test("exercise repository preserves raw bodyPart and orders by body_part ASC, chinese_name ASC", async () => {
  const { adapter } = createNodeDbAdapter()
  await migrateCustomExercisesDatabase(adapter)
  const repo = new CustomExerciseRepository(adapter)

  await repo.saveExercise({ chineseName: "动作B", bodyPart: "腿部", isCustom: true })
  await repo.saveExercise({ chineseName: "动作A", bodyPart: "腿部", isCustom: true })
  await repo.saveExercise({ chineseName: "深蹲", bodyPart: "腿", isCustom: true })
  await repo.saveExercise({ chineseName: "慢跑", bodyPart: "有氧", isCustom: true })
  await repo.saveExercise({ chineseName: "卧推", bodyPart: "胸", isCustom: true })
  await repo.saveExercise({ chineseName: "未归类动作", bodyPart: "", isCustom: true })

  const list = await repo.listExercises()
  assert.equal(list.find((e) => e.chineseName === "深蹲")?.bodyPart, "腿")
  assert.equal(list.find((e) => e.chineseName === "动作A")?.bodyPart, "腿部")
  assert.equal(list.find((e) => e.chineseName === "未归类动作")?.bodyPart, "")

  // Same body_part sorted by chinese_name ASC
  const legFull = list.filter((e) => e.bodyPart === "腿部").map((e) => e.chineseName)
  assert.deepEqual(legFull, ["动作A", "动作B"])

  // groupExercisesByPart: presets first, custom keys alphabetically ("有氧" < "腿部"), "" last
  const groups = groupExercisesByPart(list, "", "zh")
  assert.deepEqual(
    groups.map((g) => g.partKey),
    ["胸", "腿", "有氧", "腿部", ""]
  )
  assert.deepEqual([...EXERCISE_BODY_PART_PRESETS], ["胸", "背", "腿", "肩", "手臂", "核心", "全身"])
})

test("built-in exercise localization, category lookup, exact match, and highlight runs", () => {
  const builtInBench = {
    remoteId: 73,
    isCustom: false,
    chineseName: "杠铃卧推",
    englishName: "Bench Press",
    bodyPart: "胸",
    equipment: "卧推凳、杠铃",
    primaryMuscles: "胸大肌",
    description: "",
  }
  const customBench = { ...builtInBench, isCustom: true }

  assert.equal(localizedBuiltInExercise(builtInBench, "en")?.name, "Bench Press")
  assert.equal(localizedBuiltInExercise(builtInBench, "ja")?.name, "ベンチプレス")
  assert.equal(localizedBuiltInExercise(customBench, "en"), null)

  assert.equal(localizedExerciseCategory("手臂", "en"), "Arms")
  assert.equal(localizedExerciseCategory("器械", "ja"), "マシン")
  assert.equal(localizedExerciseCategory("自定义部位", "en"), "自定义部位")

  assert.equal(hasExactExerciseNameMatch([builtInBench], ""), true)
  assert.equal(hasExactExerciseNameMatch([builtInBench], "杠铃卧推", "zh"), true)
  assert.equal(hasExactExerciseNameMatch([builtInBench], "bench press", "en"), true)
  assert.equal(hasExactExerciseNameMatch([builtInBench], "ベンチプレス", "ja"), true)
  assert.equal(hasExactExerciseNameMatch([builtInBench], "卧推", "zh"), false)

  assert.deepEqual(splitHighlightRuns("Barbell Bench barbell", "barbell"), [
    { text: "Barbell", matched: true },
    { text: " Bench ", matched: false },
    { text: "barbell", matched: true },
  ])
  assert.deepEqual(splitHighlightRuns("杠铃卧推", ""), [{ text: "杠铃卧推", matched: false }])
})
