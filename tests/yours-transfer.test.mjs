import assert from "node:assert/strict"
import crypto from "node:crypto"
import { tmpdir } from "node:os"
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs"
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

const { migrateCustomExercisesDatabase, migrateLocalTrainingDatabase } = await import(
  "../src/Yours/data/schema.ts"
)
const { upgradeActionJson } = await import("../src/Yours/data/action-json.ts")
const { LocalTrainingRepository } = await import("../src/Yours/data/training-repo.ts")
const { CustomExerciseRepository } = await import("../src/Yours/data/exercise-repo.ts")
const { createMemoryStore, PREF_KEYS, shouldBackupPreference } = await import(
  "../src/Yours/transfer/preferences.ts"
)
const { activeDataDir, restoreLive, applyStagedRestoreIfPending, createBackupZip, stageRestoreBackup, validateExtractedBackup } =
  await import("../src/Yours/transfer/backup-v1.ts")
const { exportVault, importVaultInbox } = await import("../src/Yours/transfer/vault-v1.ts")
const { runServerSync } = await import("../src/Yours/transfer/server-sync-v2.ts")
const { SKILL_NAME, SKILLS_REPO_URL, buildSkillsFullPrompt } = await import("../src/Yours/pages/profile-helpers.ts")
const { L10N_MESSAGES } = await import("../src/Yours/l10n/messages.ts")
const { WorkoutSessionController } = await import("../src/Yours/workout/session-controller.ts")
hooks.deregister()

function createMemDb(path = ":memory:") {
  const db = new DatabaseSync(path)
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

function createMemFs() {
  const files = new Map() // path -> Uint8Array
  const zips = new Map() // zipPath -> Map<relPath, Uint8Array>
  const enc = new TextEncoder()
  const dec = new TextDecoder()

  const norm = (p) => p.replace(/\/+/g, "/").replace(/\/$/, "")
  return {
    files,
    async exists(p) {
      const k = norm(p)
      if (files.has(k) || zips.has(k)) return true
      const prefix = k + "/"
      for (const fp of files.keys()) if (fp.startsWith(prefix)) return true
      return false
    },
    async readText(p) {
      const b = files.get(norm(p))
      if (!b) throw new Error(`Missing ${p}`)
      return dec.decode(b)
    },
    async writeText(p, content) {
      files.set(norm(p), enc.encode(content))
    },
    async readBytes(p) {
      const k = norm(p)
      if (zips.has(k)) return enc.encode("PK\x03\x04ZIP")
      const b = files.get(k)
      if (!b) throw new Error(`Missing ${p}`)
      return b
    },
    async writeBytes(p, bytes) {
      const k = norm(p)
      if (k.endsWith(".zip") && bytes.length === 7 && dec.decode(bytes).startsWith("PK")) {
        // preserve existing virtual zip contents if copying staged zip
        return
      }
      files.set(k, new Uint8Array(bytes))
    },
    async listDir(dir) {
      const prefix = norm(dir) + "/"
      const names = new Set()
      for (const fp of files.keys()) {
        if (fp.startsWith(prefix)) {
          const rest = fp.slice(prefix.length)
          const first = rest.split("/")[0]
          if (first) names.add(first)
        }
      }
      return [...names].sort()
    },
    async mkdir() {},
    async remove(p) {
      const k = norm(p)
      files.delete(k)
      zips.delete(k)
      const prefix = k + "/"
      for (const fp of [...files.keys()]) {
        if (fp.startsWith(prefix)) files.delete(fp)
      }
    },
    async move(src, dst) {
      const sk = norm(src)
      const dk = norm(dst)
      const b = files.get(sk)
      if (!b) throw new Error(`Cannot move missing ${src}`)
      files.set(dk, b)
      files.delete(sk)
    },
    async zip(srcDir, destZip) {
      const prefix = norm(srcDir) + "/"
      const bundle = new Map()
      for (const [fp, b] of files.entries()) {
        if (fp.startsWith(prefix)) {
          bundle.set(fp.slice(prefix.length), new Uint8Array(b))
        }
      }
      zips.set(norm(destZip), bundle)
    },
    async unzip(srcZip, destDir) {
      const bundle = zips.get(norm(srcZip))
      if (!bundle) throw new Error(`Missing zip ${srcZip}`)
      const base = norm(destDir)
      for (const [rel, b] of bundle.entries()) {
        files.set(`${base}/${rel}`, new Uint8Array(b))
      }
    },
    async sha256(bytes) {
      return crypto.createHash("sha256").update(bytes).digest("hex")
    },
    copyZip(src, dst) {
      zips.set(norm(dst), new Map(zips.get(norm(src))))
    },
  }
}

test("safety backup retains committed WAL rows in both live databases", async t => {
  const dir = mkdtempSync(tmpdir() + "/yours-wal-")
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const fs = createMemFs()
  const names = ["local_training.sqlite", "custom_exercises.sqlite"]
  for (const name of names) {
    const path = dir + "/" + name
    const db = new DatabaseSync(path)
    try {
      db.exec("PRAGMA journal_mode=WAL; PRAGMA wal_autocheckpoint=0; CREATE TABLE records(id); PRAGMA wal_checkpoint(TRUNCATE); INSERT INTO records VALUES(42)")
      for (const suffix of ["", "-wal", "-shm"]) {
        await fs.writeBytes("/data/" + name + suffix, readFileSync(path + suffix))
      }
    } finally {
      db.close()
    }
  }
  await createBackupZip({ fs, dataDir: "/data", tempDir: "/tmp", outputZipPath: "/safety.zip", store: createMemoryStore() })
  await fs.unzip("/safety.zip", "/out")
  const result = await validateExtractedBackup(fs, "/out")
  assert.equal(result.valid, true)
  for (const file of result.dbFiles) {
    writeFileSync(dir + "/copy-" + file, await fs.readBytes("/out/databases/" + file))
  }
  for (const name of names) {
    const db = new DatabaseSync(dir + "/copy-" + name)
    try {
      assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok")
      assert.equal(db.prepare("SELECT id FROM records").get().id, 42)
    } finally {
      db.close()
    }
  }
})

test("live restore activates only readable databases and preserves the open files", async (t) => {
  t.mock.method(Date, 'now', () => 1700000000000)
  const fs = createMemFs()
  const store = createMemoryStore()
  await fs.writeBytes('/data/local_training.sqlite', new Uint8Array([1]))
  await fs.writeBytes('/data/custom_exercises.sqlite', new Uint8Array([2]))
  await createBackupZip({ fs, dataDir: '/data', tempDir: '/tmp', outputZipPath: '/backup.zip', store })
  await fs.writeBytes('/data/local_training.sqlite', new Uint8Array([3]))
  const write = fs.writeBytes.bind(fs)
  fs.writeBytes = async (path, bytes) => {
    await write(path, bytes)
    if (path.endsWith('/staged-restore.zip')) fs.copyZip('/backup.zip', path)
  }
  const restore = verify => restoreLive(fs, '/data', '/tmp', '/backup.zip', store, verify)
  await assert.rejects(restore(async () => { throw Error('unreadable') }), /unreadable/)
  assert.equal(activeDataDir('/data', store), '/data')
  await restore(async dir => {
    assert.equal((await fs.readBytes(`${dir}/local_training.sqlite`))[0], 1)
  })
  const first = activeDataDir('/data', store)
  assert.notEqual(first, '/data')
  await restore(async dir => assert.notEqual(dir, first))
  assert.notEqual(activeDataDir('/data', store), first)
  assert.equal((await fs.readBytes(`${first}/local_training.sqlite`))[0], 1)
  assert.equal((await fs.readBytes('/data/local_training.sqlite'))[0], 3)
})

test("backup v1 manifest excludes Keychain tokens and supports staged restore validation", async () => {
  const fs = createMemFs()
  await fs.writeBytes("/data/local_training.sqlite", new Uint8Array([1, 2, 3, 4]))
  await fs.writeBytes("/data/custom_exercises.sqlite", new Uint8Array([5, 6, 7]))
  await fs.writeBytes("/data/images/exercises/bench.png", new Uint8Array([8, 9]))

  const store = createMemoryStore({
    [PREF_KEYS.themeMode]: "dark",
    [PREF_KEYS.volumeRange]: "month",
    [PREF_KEYS.keychainToken]: "SUPER_SECRET_TOKEN",
  })

  assert.equal(shouldBackupPreference(PREF_KEYS.keychainToken), false)
  assert.equal(shouldBackupPreference(PREF_KEYS.volumeRange), true)

  const res = await createBackupZip({
    fs,
    dataDir: "/data",
    tempDir: "/tmp",
    outputZipPath: "/out/backup.zip",
    store,
  })
  assert.equal(res.manifest.format, "yours-backup")
  assert.equal(res.manifest.formatVersion, 1)

  // Verify extraction & checksum validation, and confirm secret token is absent
  await fs.unzip("/out/backup.zip", "/verify")
  const check = await validateExtractedBackup(fs, "/verify")
  assert.equal(check.valid, true)
  const appSettings = await fs.readText("/verify/settings/app_settings.json")
  const syncSettings = await fs.readText("/verify/settings/sync_settings.json")
  assert.equal(JSON.parse(appSettings).sharedPreferences.yours_theme_mode, "dark")
  assert.equal(JSON.parse(syncSettings).secretsIncluded, false)
  assert.equal(res.manifest.databases.localTraining, "local_training.sqlite")
  assert.ok(!appSettings.includes("SUPER_SECRET_TOKEN"))
  assert.ok(!syncSettings.includes("SUPER_SECRET_TOKEN"))

  // Stage and apply restore on next launch
  const stage = await stageRestoreBackup(fs, "/data", "/tmp", "/out/backup.zip")
  assert.equal(stage.staged, true)
  fs.copyZip("/out/backup.zip", "/data/staged-restore.zip")
  const apply = await applyStagedRestoreIfPending(fs, "/data", "/tmp", createMemoryStore())
  assert.equal(apply.applied, true)
  assert.ok(apply.restoredFiles >= 2)
})

test("Scripting skill links, prompts and documented JSON match the real Vault importer", async () => {
  const md = readFileSync(new URL(`../skills/${SKILL_NAME}/SKILL.md`, import.meta.url), "utf8")
  assert.ok(md.startsWith(`---\nname: ${SKILL_NAME}\n`))
  assert.equal(SKILLS_REPO_URL, `https://github.com/Maqiaogongmin/Scripting/tree/main/skills/${SKILL_NAME}`)
  for (const locale of ["zh", "en", "ja"]) {
    const prompt = buildSkillsFullPrompt("Test.", locale)
    assert.ok(prompt.includes(`$${SKILL_NAME}`) && prompt.includes("Scripting") && prompt.includes("Test"))
  }
  const [exercise, plan] = [...md.matchAll(/```json\n([\s\S]*?)```/g)].map(m => JSON.parse(m[1]))
  const fs = createMemFs(), tDb = createMemDb(), eDb = createMemDb()
  await migrateLocalTrainingDatabase(tDb)
  await migrateCustomExercisesDatabase(eDb)
  const training = new LocalTrainingRepository(tDb), library = new CustomExerciseRepository(eDb)
  await exportVault(fs, "/vault", training, library)
  await fs.writeText("/vault/inbox/example.exercise.json", JSON.stringify(exercise))
  await fs.writeText("/vault/inbox/example.plan.json", JSON.stringify(plan))
  const result = await importVaultInbox(fs, "/vault", training, library)
  assert.deepEqual([result.importedExercises, result.importedPlans], [1, 1])
  const [routine] = await training.listRoutines()
  const [day] = await training.listDaysForRoutine(routine.id)
  assert.equal(day.actions[0].exerciseName, exercise.chineseName)
  assert.equal(day.actions[0].targetReps, 10)
  assert.equal(day.actions[1].targetDurationSeconds, 30)
  await exportVault(fs, "/vault", training, library)
  const [file] = await fs.listDir("/vault/plans")
  const updated = JSON.parse(await fs.readText(`/vault/plans/${file}`))
  assert.equal(updated.format, "yours-plan")
  assert.equal(updated.weeks.length, 2)
  assert.equal(updated.weeks[1].days[0].actions[0].reps, 12)
  updated.weeks[0].days[0].actions[0].sets = 5
  await fs.writeText("/vault/inbox/update.plan.json", JSON.stringify(updated))
  await fs.writeText("/vault/inbox/wrong.plan.json", JSON.stringify({ name: plan.name, weeks: [{ week: 1, days: plan.days }] }))
  await fs.writeText("/vault/inbox/wrong.exercise.json", JSON.stringify({ format: "yours-exercise", formatVersion: 2, name: "不支持的版本" }))
  const second = await importVaultInbox(fs, "/vault", training, library)
  assert.equal(second.importedPlans, 1)
  assert.equal(second.importedExercises, 0)
  assert.deepEqual(second.fileResults.filter(r => r.status === "failed").map(r => r.fileName), ["wrong.exercise.json", "wrong.plan.json"])
  assert.ok(await fs.exists("/vault/inbox/wrong.plan.json"))
  assert.equal((await training.listRoutines()).length, 1)
  assert.equal((await training.listDaysForRoutine(routine.id))[0].actions[0].targetSets, 5)
  assert.equal((await training.getRoutine(routine.id)).totalWeeks, 2)
})

test("Drift action JSON, legacy migration, snapshots and repeated migration preserve identity", async () => {
  const db = createMemDb()
  await migrateLocalTrainingDatabase(db)
  const repo = new LocalTrainingRepository(db)
  const action = { exerciseName: "划船", targetSets: 2, targetReps: 9, restSeconds: 0, syncId: "act", exerciseSyncId: "ex" }
  const plan = await repo.saveRoutine({ name: "旧库", days: [{ week: 1, day: 1, name: "D1", actions: [action] }] })
  const [day] = await repo.listDaysForRoutine(plan.id)
  const session = await repo.startSessionFromDay(plan.id, day.id)
  const read = async () => (await db.fetchOne("SELECT actions_snapshot_json AS raw FROM local_workout_sessions")).raw
  const [saved] = JSON.parse(await read())
  assert.deepEqual(saved, { name: "划船", targetSets: 2, targetReps: 9, targetRestSeconds: 0, syncId: "act", exerciseSyncId: "ex" })
  await db.execute("UPDATE local_training_days SET actions_json = ?", [JSON.stringify([action])])
  await db.execute("UPDATE local_workout_sessions SET actions_snapshot_json = ?", [JSON.stringify([{...action, restSeconds: 125}])])
  await upgradeActionJson(db)
  const once = await read()
  await upgradeActionJson(db)
  assert.equal(await read(), once)
  assert.deepEqual(JSON.parse(once), [{ ...saved, targetRestSeconds: 125 }])
  assert.deepEqual((await repo.listDaysForRoutine(plan.id))[0], day)
  assert.equal((await repo.getSession(session.id)).actionsSnapshot[0].restSeconds, 125)
  assert.equal(await db.schemaVersion(), 11)
})

test("Flutter Vault standard/free actions, multi-week upsert, namesake safety and progress", async () => {
  const fs = createMemFs(), tDb = createMemDb(), eDb = createMemDb()
  await migrateLocalTrainingDatabase(tDb)
  await migrateCustomExercisesDatabase(eDb)
  const training = new LocalTrainingRepository(tDb), library = new CustomExerciseRepository(eDb)
  await library.seedIfEmpty([{ remoteId: 73, chineseName: "杠铃卧推", bodyPart: "胸" }])
  const other = await training.saveRoutine({ name: "不同设备同 ID" })
  const weeks = Array.from({length: 12}, (_, w) => ({ week: w + 1, days: Array.from({length: 7}, (_, d) => ({
    day: d + 1, name: `D${d+1}`, actions: [
      { exercise: "Bench Press", sets: 4, reps: "6-8", weight: 40+w+d, restSeconds: 120 },
      { exercise: "走路", recordMode: "free", durationSeconds: 1200, sets: 1 },
    ],
  })) }))
  const plan = { format: "yours-plan", formatVersion: 1, id: other.id, name: "多周", totalWeeks: 12, daysPerWeek: 7, completedWeeks: [1], archived: true, weeks }
  await fs.writeText("/v/inbox/a.exercise.json", JSON.stringify({ format: "yours-exercise", name: "走路", category1: "有氧", category2: "自重" }))
  await fs.writeText("/v/inbox/b.plan.json", JSON.stringify(plan))
  assert.equal((await importVaultInbox(fs, "/v", training, library)).importedPlans, 1)
  assert.equal((await training.getRoutine(other.id)).name, "不同设备同 ID")
  const r = (await training.listRoutines()).find(x => x.name === "多周")
  const days = await training.listDaysForRoutine(r.id)
  assert.equal(days.length, 84)
  for (const d of days) {
    const [a,b] = d.actions
    assert.deepEqual([a.exerciseName,a.targetReps,a.targetWeight,a.restSeconds,b.targetDurationSeconds], ["built_in:bench_press",6,38+d.week+d.day,120,1200])
  }
  await fs.writeText("/v/inbox/c.plan.json", JSON.stringify({ ...plan, action: "update", matchName: "多周", name: "改名", archived: false, completedWeeks: [] }))
  assert.equal((await importVaultInbox(fs, "/v", training, library)).importedPlans, 1)
  const next = await training.getRoutine(r.id)
  assert.deepEqual([next.name,next.archived,next.completedWeeks], ["改名",true,[1]])
  assert.equal((await training.listDaysForRoutine(r.id)).length, 84)
})

test("vault v1 exports and imports exercises before plans, archiving only succeeded files", async () => {
  const fs = createMemFs()
  const tDb = createMemDb()
  const eDb = createMemDb()
  await migrateLocalTrainingDatabase(tDb)
  await migrateCustomExercisesDatabase(eDb)
  const trainingRepo = new LocalTrainingRepository(tDb)
  const exerciseRepo = new CustomExerciseRepository(eDb)

  await fs.writeText(
    "/vault/inbox/01.exercise.json",
    JSON.stringify({ chineseName: "保加利亚分腿蹲", bodyPart: "腿部", equipment: "哑铃" }),
  )
  await fs.writeText(
    "/vault/inbox/02.plan.json",
    JSON.stringify({
      name: "下肢强化",
      totalWeeks: 4,
      daysPerWeek: 2,
      days: [
        {
          week: 1,
          day: 1,
          name: "腿日",
          actions: [
            { exerciseName: "保加利亚分腿蹲", targetSets: 3, targetReps: 10, recordMode: "standard" },
          ],
        },
      ],
    }),
  )
  await fs.writeText("/vault/inbox/03-bad.plan.json", "{not valid json")

  const importRes = await importVaultInbox(fs, "/vault", trainingRepo, exerciseRepo)
  assert.equal(importRes.importedExercises, 1)
  assert.equal(importRes.importedPlans, 1)
  assert.equal(await fs.exists("/vault/inbox/imported/01.exercise.json"), true)
  assert.equal(await fs.exists("/vault/inbox/imported/02.plan.json"), true)
  assert.equal(await fs.exists("/vault/inbox/03-bad.plan.json"), true) // failed file stays

  const exported = await exportVault(fs, "/vault-out", trainingRepo, exerciseRepo)
  assert.equal(exported.planCount, 1)
  assert.equal(exported.exerciseCount, 1)
  assert.equal(await fs.exists("/vault-out/manifest.json"), true)
})

test("server sync v2 guards empty client, pushes queue, dedups self events, and respects tombstones", async () => {
  const tDb = createMemDb()
  const eDb = createMemDb()
  await migrateLocalTrainingDatabase(tDb)
  await migrateCustomExercisesDatabase(eDb)
  const trainingRepo = new LocalTrainingRepository(tDb, () => "dev-a")
  const exerciseRepo = new CustomExerciseRepository(eDb)
  const store = createMemoryStore({
    [PREF_KEYS.deviceId]: "dev-a",
    [PREF_KEYS.serverUrl]: "https://sync.example.com",
    [PREF_KEYS.serverEnabled]: true,
  })

  // Empty client must prompt initial restore instead of overwriting remote backup
  const resGuard = await runServerSync({
    store,
    trainingRepo,
    exerciseRepo,
    getToken: async () => "tok",
    transport: {
      getStatus: async () => ({ protocolVersion: 2, latestSeq: 5, hasBackup: true }),
      postEvents: async () => ({}),
      getEvents: async () => ({ events: [], hasMore: false }),
    },
  })
  assert.equal(resGuard.status, "needs_initial_restore")

  // Add a visible routine plus a deleted tombstone routine, then push & pull
  await trainingRepo.saveRoutine({ name: "可见计划" })
  const localRoutine = await trainingRepo.saveRoutine({ name: "本地计划" })
  await trainingRepo.deleteRoutine(localRoutine.id) // tombstone

  let pushed = 0
  const resSync = await runServerSync({
    store,
    trainingRepo,
    exerciseRepo,
    getToken: async () => "tok",
    transport: {
      getStatus: async () => ({ protocolVersion: 2, latestSeq: 10, hasBackup: true }),
      postEvents: async (_u, _t, evts) => {
        pushed = evts.length
        return { acceptedSeq: 11 }
      },
      getEvents: async () => ({
        hasMore: false,
        events: [
          {
            eventId: "e-self",
            deviceId: "dev-a",
            entityType: "routine",
            entitySyncId: "routine:self",
            action: "upsert",
            payload: { syncId: "self", name: "Should Skip" },
            serverSeq: 11,
          },
          {
            eventId: "e-tomb",
            deviceId: "dev-b",
            entityType: "routine",
            entitySyncId: `routine:${localRoutine.syncId}`,
            action: "upsert",
            payload: { syncId: localRoutine.syncId, name: "Should Not Resurrect" },
            serverSeq: 12,
          },
          {
            eventId: "e-new",
            deviceId: "dev-b",
            entityType: "routine",
            entitySyncId: "routine:remote-1",
            action: "upsert",
            payload: { syncId: "remote-1", name: "远端新计划" },
            serverSeq: 13,
          },
        ],
      }),
    },
  })

  assert.equal(resSync.status, "synced")
  assert.ok(pushed >= 1)
  assert.equal(resSync.cursor, 13)
  const visible = await trainingRepo.listRoutines()
  assert.equal(visible.length, 2)
  assert.ok(visible.some((r) => r.name === "远端新计划"))
  assert.ok(visible.some((r) => r.name === "可见计划"))
  assert.ok(!visible.some((r) => r.name === "Should Not Resurrect"))
})

test("all 3 l10n locales share identical key set", () => {
  const zhKeys = Object.keys(L10N_MESSAGES.zh).sort()
  const enKeys = Object.keys(L10N_MESSAGES.en).sort()
  const jaKeys = Object.keys(L10N_MESSAGES.ja).sort()
  assert.deepEqual(enKeys, zhKeys)
  assert.deepEqual(jaKeys, zhKeys)
  assert.ok(zhKeys.length > 300)
})

test(
  "Flutter backup restores both stores and matches daily detail",
  { skip: !process.env.YOURS_BACKUP },
  async (t) => {
    const { execFileSync } = await import("node:child_process")
    const { mkdtempSync, writeFileSync, rmSync } = await import("node:fs")
    const { tmpdir } = await import("node:os")
    const dir = mkdtempSync(tmpdir() + "/yours-")
    t.after(() => rmSync(dir, { recursive: true, force: true }))
    const fs = createMemFs()
    const read = (path) =>
      execFileSync("unzip", ["-p", process.env.YOURS_BACKUP, path], { maxBuffer: 128 * 1024 * 1024 })
    const manifest = read("manifest.json")
    await fs.writeBytes("/src/manifest.json", manifest)
    for (const { path } of JSON.parse(manifest).files) await fs.writeBytes("/src/" + path, read(path))
    await fs.zip("/src", "/backup.zip")
    const store = createMemoryStore()
    assert.ok((await stageRestoreBackup(fs, "/data", "/tmp", "/backup.zip")).staged)
    fs.copyZip("/backup.zip", "/data/staged-restore.zip")
    const result = await applyStagedRestoreIfPending(fs, "/data", "/tmp", store)
    assert.ok(result.applied, JSON.stringify(result))
    const open = (name) => {
      writeFileSync(dir + "/" + name, fs.files.get("/data/" + name))
      return createMemDb(dir + "/" + name)
    }
    const db = open("local_training.sqlite"),
      custom = open("custom_exercises.sqlite")
    await migrateLocalTrainingDatabase(db)
    await migrateCustomExercisesDatabase(custom)
    for (const d of [db, custom])
      assert.equal((await d.fetchOne("pragma integrity_check")).integrity_check, "ok")
    const repo = new LocalTrainingRepository(db)
    const exercises = await new CustomExerciseRepository(custom).listExercises()
    const plans = await repo.listRoutines({ includeArchived: true })
    for (const plan of plans) {
      const days = await repo.listDaysForRoutine(plan.id)
      assert.equal(new Set(days.map((d) => [d.week, d.day].join("-"))).size, days.length)
      const scheduled = days.filter((day) => day.actions.length)
      for (const day of scheduled) {
        const raw = await db.fetchOne(
          "SELECT * FROM local_training_days WHERE routine_id=? AND week=? AND day=? ORDER BY id DESC LIMIT 1",
          [plan.id, day.week, day.day],
        )
        assert.equal(day.id, raw.id)
        JSON.parse(raw.actions_json).forEach((a, i) => {
          assert.ok(day.actions[i].exerciseName)
          assert.equal(day.actions[i].exerciseName, (a.name ?? a.exerciseName).trim())
          assert.equal(day.actions[i].restSeconds, a.targetRestSeconds ?? a.restSeconds ?? null)
        })
      }
      assert.equal(plan.scheduledDays, scheduled.length)
    }
    const prefs = JSON.parse(read("settings/app_settings.json")).sharedPreferences
    if (prefs) {
      assert.equal(store.get(PREF_KEYS.themeMode), prefs.yours_theme_mode ?? null)
      assert.equal(store.get(PREF_KEYS.locale), prefs.yours_locale ?? null)
      assert.equal(
        store.get(PREF_KEYS.volumeRange),
        prefs["profile.volumeRange"] ?? prefs["flutter.profile.volumeRange"] ?? null,
      )
      assert.equal(
        store.get(PREF_KEYS.homeShowCalendar),
        prefs["home.widgets.calendar"] ?? prefs["flutter.home.widgets.calendar"] ?? null,
      )
    }
    t.diagnostic(JSON.stringify(plans.filter((p) => !p.archived).map((p) => p.scheduledDays)))
    const all = await repo.listAllSessionsWithLogs()
    const days = await repo.getDailyRecords(0, Date.now() / 1000)
    const profile = await repo.getProfileSummary(Math.floor(Date.now() / 1000))
    const loggedDays = [...days.values()].filter(d=>d.setCount || d.freeRecordCount)
    assert.equal(profile.totalWorkoutDays,loggedDays.length)
    assert.equal(profile.firstWorkoutDayKey,loggedDays[0]?.dateKey ?? null)
    t.diagnostic(JSON.stringify([plans.length, exercises.length, all.length, days.size]))
    for (const [key, day] of days) {
      const sessions = await repo.listSessionsForDate(key)
      const logs = sessions.flatMap((s) => s.logs)
      assert.equal(day.freeRecordCount, logs.filter(l=>l.recordMode==="free").length, key)
      assert.equal(logs.length, day.setCount + day.freeRecordCount, key)
      assert.equal(day.durationSeconds, sessions.filter(s=>s.logs.length).reduce((sum,{session:s})=>sum+Math.max(0,(s.endedAt??s.startedAt)-s.startedAt),0),key)
      assert.ok(
        Math.abs(
          day.totalVolume -
            logs.reduce((sum, l) => sum + (l.recordMode === "free" ? 0 : l.weight * l.reps), 0),
        ) < 0.001,
        key,
      )
      if (key === process.env.YOURS_DAY)
        t.diagnostic(
          JSON.stringify([
            day.totalVolume,
            day.setCount,
            day.freeRecordCount,
            day.durationSeconds,
            day.mood,
          ]),
        )
    }
    let completed = 0
    for (const plan of plans.filter((p) => !p.archived)) {
      for (const day of await repo.listDaysForRoutine(plan.id)) {
        if (!day.actions.length) continue
        const session = await repo.startSessionFromDay(plan.id, day.id)
        const controller = new WorkoutSessionController({ repo })
        controller.load(session, [], [])
        for (const [i, action] of day.actions.entries()) {
          for (let n = 1; n <= action.targetSets; n++) {
            const result = await controller.submitSet(i, n, {
              weightText: String(action.targetWeight ?? 0),
              repsText: String(action.targetReps || 8),
              durationText: String(action.targetDurationSeconds || 30),
              restText: String(action.restSeconds ?? 60),
            })
            assert.ok(result.ok, JSON.stringify(result))
          }
        }
        await controller.finishWorkout({ mood: "good" })
        const saved = await repo.getSessionWithLogs(session.id)
        assert.equal(saved.session.mood, "good")
        assert.equal(
          saved.logs.length,
          day.actions.reduce((n, a) => n + a.targetSets, 0),
        )
        for (const log of saved.logs)
          assert.equal(log.exerciseName, day.actions[log.actionIndex].exerciseName)
        await repo.deleteSession(session.id)
        assert.equal(await repo.getSession(session.id), null)
        completed++
      }
    }
    t.diagnostic("Completed and removed " + completed + " workouts in the temporary database")
  },
)
