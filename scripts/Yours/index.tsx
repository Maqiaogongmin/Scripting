// 有思 Yours for Scripting — Root Shell & Entrypoint
// Preserves tab state, hosts the in-progress floating workout bubble, handles
// staged restore before opening SQLite, daily backup check, and 5-min auto-sync.

import {
  Button,
  Device,
  HStack,
  Image,
  Navigation,
  NavigationStack,
  Script,
  Text,
  VStack,
  ZStack,
  useEffect,
  useMemo,
  useState,
} from "scripting"
import { EXERCISE_SEED_ITEMS } from "./assets/exercise-seed"
import { CustomExerciseRepository } from "./data/exercise-repo"
import {
  formatLocalDateKey,
  nowUnixSeconds,
  type CustomExercise,
  type DailyTrainingRecord,
  type ProfileSummary,
  type VolumeRange,
} from "./data/models"
import { computeProfileSummary, formatDuration } from "./data/stats"
import { LocalTrainingRepository } from "./data/training-repo"
import { resolveLocale, t, type LocaleSetting } from "./l10n/index"
import { ExerciseLibraryPage } from "./pages/exercises"
import { HomePage } from "./pages/home"
import { PlanPage } from "./pages/plan"
import { ProfilePage, type ProfileDataActions } from "./pages/profile"
import { WorkoutModePage } from "./pages/workout"
import {
  createBackupFsAdapter,
  createStorageAdapter,
  createVaultFsAdapter,
  getServerToken,
  getYoursDataDir,
  getYoursTempDir,
  openYoursDatabases,
  setServerToken,
} from "./runtime/scripting-adapters"
import {
  applyStagedRestoreIfPending,
  createBackupZip,
  joinPath,
  stageRestoreBackup,
  TRAINING_DB_FILENAME,
} from "./transfer/backup-v1"
import {
  getOrCreateDeviceId,
  PREF_KEYS,
  shouldRunDailyBackup,
  type ThemeModeSetting,
} from "./transfer/preferences"
import {
  createFetchSyncTransport,
  runServerSync,
  shouldAutoSync,
} from "./transfer/server-sync-v2"
import { exportVault, importVaultInbox } from "./transfer/vault-v1"
import {
  YoursFloatingTabBar,
  YoursSideTabBar,
  type AppTabKey,
  type TabItemSpec,
} from "./ui/glass"
import { getPalette, LAYOUT } from "./ui/theme"
import { evaluateRestTimer, formatRestCountdown, OVERTIME_HAPTIC_GAP_MS } from "./workout/rest-timer"
import { WorkoutSessionController } from "./workout/session-controller"


function emptySummary(): ProfileSummary {
  return {
    firstWorkoutDayKey: null,
    totalWorkoutDays: 0,
    volumeByRange: { day: 0, week: 0, month: 0, year: 0 },
  }
}

function YoursApp() {
  const store = useMemo(() => createStorageAdapter(), [])
  const backupFs = useMemo(() => createBackupFsAdapter(), [])
  const vaultFs = useMemo(() => createVaultFsAdapter(), [])
  const dataDir = useMemo(() => getYoursDataDir(), [])
  const tempDir = useMemo(() => getYoursTempDir(), [])

  const [ready, setReady] = useState(false)
  const [initError, setInitError] = useState<string | null>(null)
  const [tab, setTab] = useState<AppTabKey>("home")
  const [workoutPresented, setWorkoutPresented] = useState(false)

  const [themeMode, setThemeMode] = useState<ThemeModeSetting>(
    () => (store.get<ThemeModeSetting>(PREF_KEYS.themeMode) ?? "system")
  )
  const [localeSetting, setLocaleSetting] = useState<LocaleSetting>(
    () => (store.get<LocaleSetting>(PREF_KEYS.locale) ?? "system")
  )
  const [reduceMotion, setReduceMotion] = useState<boolean>(
    () => Boolean(store.get<boolean>(PREF_KEYS.reduceMotion) ?? false)
  )
  const [showCalendar, setShowCalendar] = useState<boolean>(
    () => store.get<boolean>(PREF_KEYS.homeShowCalendar) ?? true
  )
  const [volumeRange, setVolumeRange] = useState<VolumeRange>(
    () => (store.get<VolumeRange>(PREF_KEYS.volumeRange) ?? "week")
  )

  const [selectedDateKey, setSelectedDateKey] = useState(() =>
    formatLocalDateKey(nowUnixSeconds())
  )
  const [routines, setRoutines] = useState<Awaited<ReturnType<LocalTrainingRepository["listRoutines"]>>>([])
  const [exercises, setExercises] = useState<CustomExercise[]>([])
  const [dailyRecords, setDailyRecords] = useState<Map<string, DailyTrainingRecord>>(
    () => new Map()
  )
  const [summary, setSummary] = useState<ProfileSummary>(() => emptySummary())
  const [pendingSyncCount, setPendingSyncCount] = useState(0)
  const [, setBubbleTick] = useState(0)

  const [repos, setRepos] = useState<{
    trainingRepo: LocalTrainingRepository
    exerciseRepo: CustomExerciseRepository
    controller: WorkoutSessionController
  } | null>(null)

  const locale = resolveLocale(localeSetting)
  const tabs: readonly TabItemSpec[] = useMemo(
    () => [
      { key: "home", label: t(locale, "tabHome"), icon: "house" },
      { key: "plan", label: t(locale, "tabPlan"), icon: "list.bullet" },
      { key: "exercises", label: t(locale, "tabExercises"), icon: "square.grid.2x2" },
      { key: "profile", label: t(locale, "tabProfile"), icon: "person" },
    ],
    [locale]
  )
  const isDarkSystem = Device.colorScheme === "dark"
  const palette = getPalette(themeMode, isDarkSystem)
  const isLandscapeTablet =
    Device.screen.width > Device.screen.height &&
    Math.min(Device.screen.width, Device.screen.height) >= LAYOUT.tabletShortestSide

  async function refreshAll(
    trainingRepo: LocalTrainingRepository,
    exerciseRepo: CustomExerciseRepository,
  ) {
    const now = nowUnixSeconds()
    const [rList, eList, dMap, pending] = await Promise.all([
      trainingRepo.listRoutines({ includeArchived: true }),
      exerciseRepo.listExercises(),
      trainingRepo.getDailyRecords(0, now + 86400),
      trainingRepo.countPendingSyncEvents(),
    ])
    setRoutines(rList)
    setExercises(eList)
    setDailyRecords(dMap)
    setSummary(computeProfileSummary(dMap, now))
    setPendingSyncCount(pending)
    return pending
  }

  useEffect(() => {
    let mounted = true
    void (async () => {
      try {
        // Apply any staged backup restore BEFORE opening SQLite connections
        const restore = await applyStagedRestoreIfPending(backupFs, dataDir, tempDir, store)
        if (restore.error) throw new Error(restore.error)
        if (restore.applied) {
          setThemeMode(store.get<ThemeModeSetting>(PREF_KEYS.themeMode) ?? themeMode)
          setLocaleSetting(store.get<LocaleSetting>(PREF_KEYS.locale) ?? localeSetting)
          setVolumeRange(store.get<VolumeRange>(PREF_KEYS.volumeRange) ?? volumeRange)
          setShowCalendar(store.get<boolean>(PREF_KEYS.homeShowCalendar) ?? showCalendar)
          setReduceMotion(store.get<boolean>(PREF_KEYS.reduceMotion) ?? reduceMotion)
        }

        const { trainingDb, exerciseDb } = await openYoursDatabases(dataDir)
        const deviceId = getOrCreateDeviceId(store)
        const trainingRepo = new LocalTrainingRepository(trainingDb, () => deviceId)
        const exerciseRepo = new CustomExerciseRepository(exerciseDb)
        await exerciseRepo.seedIfEmpty(EXERCISE_SEED_ITEMS)

        const controller = new WorkoutSessionController({
          repo: trainingRepo,
          onRestOvertimeHaptic: () => {
            HapticFeedback.heavyImpact()
            setTimeout(() => HapticFeedback.heavyImpact(), OVERTIME_HAPTIC_GAP_MS)
          },
          onChange: () => {
            if (mounted) setBubbleTick((n) => n + 1)
          },
        })

        // Resume last in-progress session if it has logs or drafts
        const resumable = await trainingRepo.findResumableSession()
        if (resumable) {
          controller.load(resumable.session, resumable.logs, resumable.drafts)
        }

        if (!mounted) return
        setRepos({ trainingRepo, exerciseRepo, controller })
        const pending = await refreshAll(trainingRepo, exerciseRepo)
        setReady(true)

        // Daily backup check (non-blocking)
        const todayKey = formatLocalDateKey(nowUnixSeconds())
        if (shouldRunDailyBackup(store, todayKey, pending > 0)) {
          const autoZip = joinPath(dataDir, "yours-daily-backup.zip")
          void createBackupZip({
            fs: backupFs,
            dataDir,
            tempDir,
            outputZipPath: autoZip,
            store,
            vacuumSnapshot: async (dbName, targetPath) => {
              const db = dbName === TRAINING_DB_FILENAME ? trainingDb : exerciseDb
              await db.execute(`VACUUM INTO '${targetPath.replace(/'/g, "''")}'`)
            },
          }).catch(() => {})
        }

        // 5-min throttled auto-sync check (non-blocking)
        if (shouldAutoSync(store)) {
          void runServerSync({
            store,
            trainingRepo,
            exerciseRepo,
            transport: createFetchSyncTransport(),
            getToken: getServerToken,
          }).then(async (res) => {
            if (mounted && res.appliedCount > 0) {
              await refreshAll(trainingRepo, exerciseRepo)
            }
          })
        }
      } catch (err) {
        if (mounted) {
          setInitError(err instanceof Error ? err.message : String(err))
        }
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  // Update bubble timer once per second when a workout is active & minimized
  useEffect(() => {
    if (!repos?.controller.isActive || workoutPresented) return
    const id = setInterval(() => setBubbleTick((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [repos, workoutPresented])

  if (initError) {
    return (
      <VStack
        spacing={12}
        padding={24}
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        background={palette.bg}
      >
        <Text font="headline" foregroundStyle={palette.danger}>
          启动失败
        </Text>
        <Text font="caption" foregroundStyle={palette.muted}>
          {initError}
        </Text>
        <Button title="退出" action={() => Script.exit()} buttonStyle="bordered" />
      </VStack>
    )
  }

  if (!ready || !repos) {
    return (
      <VStack
        spacing={8}
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        background={palette.bg}
      >
        <Text font="title2" fontWeight="bold" foregroundStyle={palette.fg}>
          有思 Yours
        </Text>
        <Text font="caption" foregroundStyle={palette.muted}>
          正在加载本地数据…
        </Text>
      </VStack>
    )
  }

  const { trainingRepo, exerciseRepo, controller } = repos

  const activeSummary = controller.isActive
    ? (() => {
        const s = controller.getSummaryCounts()
        return {
          dayName: controller.session?.dayNameSnapshot || "训练中",
          doneSets: s.doneStandardSets + s.doneFreeRecords,
          totalSets: controller.flatSets.length,
        }
      })()
    : null

  const restEval = controller.restTimer.active
    ? evaluateRestTimer(controller.restTimer, Date.now()).snapshot
    : null

  const dataActions: ProfileDataActions = {
    lastBackupAt: store.get<string>(PREF_KEYS.lastBackupAt) ?? null,
    pendingSyncCount,
    vaultDisplayName: store.get<string>(PREF_KEYS.vaultDisplayName) ?? null,
    serverUrl: store.get<string>(PREF_KEYS.serverUrl) ?? "",
    serverEnabled: Boolean(store.get<boolean>(PREF_KEYS.serverEnabled) ?? false),
    serverLastSyncAt: store.get<string>(PREF_KEYS.serverLastSyncAt) ?? null,
    async onCreateBackup() {
      const zipPath = joinPath(dataDir, `yours-backup-${Date.now()}.zip`)
      const res = await createBackupZip({
        fs: backupFs,
        dataDir,
        tempDir,
        outputZipPath: zipPath,
        store,
      })
      return `备份已创建（${res.fileCount} 个文件）`
    },
    async onBackupAndShare() {
      const zipPath = joinPath(tempDir, `yours-backup-${Date.now()}.zip`)
      await createBackupZip({
        fs: backupFs,
        dataDir,
        tempDir,
        outputZipPath: zipPath,
        store,
      })
      await ShareSheet.present([zipPath])
      return "已打开系统分享"
    },
    async onRestoreFromFile() {
      const picked = await DocumentPicker.pickFiles({
        types: ["public.zip-archive"],
      })
      if (!picked || picked.length === 0) return "未选择备份文件"
      const res = await stageRestoreBackup(backupFs, dataDir, tempDir, picked[0])
      if (!res.staged) return `校验失败：${res.errors.join("；")}`
      return "备份已验证并暂存，请关闭并重新打开脚本完成恢复。"
    },
    async onPickVaultDir() {
      const bm = await DocumentPicker.pickDirectoryBookmark()
      if (!bm) return "未选择目录"
      store.set(PREF_KEYS.vaultBookmarkId, bm.bookmarkName)
      store.set(PREF_KEYS.vaultDisplayName, bm.bookmarkName || bm.path)
      return `已授权 Vault 目录：${bm.bookmarkName || bm.path}`
    },
    async onExportVault() {
      const bmId = store.get<string>(PREF_KEYS.vaultBookmarkId)
      if (!bmId) return "请先选择 Vault 目录"
      const vaultPath = FileManager.bookmarkedPath(bmId)
      if (!vaultPath) return "Vault 目录当前不可用，请重试或重新授权"
      const res = await exportVault(vaultFs, vaultPath, trainingRepo, exerciseRepo)
      return `已导出 ${res.planCount} 计划、${res.workoutCount} 训练、${res.exerciseCount} 动作`
    },
    async onImportVaultInbox() {
      const bmId = store.get<string>(PREF_KEYS.vaultBookmarkId)
      if (!bmId) return "请先选择 Vault 目录"
      const vaultPath = FileManager.bookmarkedPath(bmId)
      if (!vaultPath) return "Vault 目录当前不可用，请重试或重新授权"
      const res = await importVaultInbox(vaultFs, vaultPath, trainingRepo, exerciseRepo)
      await refreshAll(trainingRepo, exerciseRepo)
      const failed = res.fileResults.filter((f) => f.status === "failed").length
      return `已导入 ${res.importedExercises} 动作、${res.importedPlans} 计划${
        failed > 0 ? `（${failed} 个失败）` : ""
      }`
    },
    async onSaveServerConfig(url, token, enabled) {
      store.set(PREF_KEYS.serverUrl, url.trim())
      store.set(PREF_KEYS.serverEnabled, enabled)
      if (token.trim()) {
        await setServerToken(token)
      }
    },
    async onTestServer() {
      const url = String(store.get<string>(PREF_KEYS.serverUrl) ?? "").trim()
      if (!url) return "请先填写服务器地址"
      const token = await getServerToken()
      const status = await createFetchSyncTransport().getStatus(url, token)
      return `连接成功 · 协议 v${status.protocolVersion} · 远端游标 ${status.latestSeq}`
    },
    async onRunServerSync() {
      const res = await runServerSync({
        store,
        trainingRepo,
        exerciseRepo,
        transport: createFetchSyncTransport(),
        getToken: getServerToken,
      })
      await refreshAll(trainingRepo, exerciseRepo)
      return res.message
    },
  }

  const content =
    workoutPresented && controller.isActive ? (
      <WorkoutModePage
        controller={controller}
        exercises={exercises}
        locale={locale}
        palette={palette}
        reduceMotion={reduceMotion}
        onMinimize={() => setWorkoutPresented(false)}
        onFinished={async () => {
          controller.clear()
          setWorkoutPresented(false)
          await refreshAll(trainingRepo, exerciseRepo)
          setTab("home")
        }}
      />
    ) : tab === "home" ? (
      <HomePage
        dailyRecords={dailyRecords}
        selectedDateKey={selectedDateKey}
        onSelectDate={setSelectedDateKey}
        activeSessionSummary={activeSummary}
        showCalendar={showCalendar}
        onToggleShowCalendar={(v) => {
          setShowCalendar(v)
          store.set(PREF_KEYS.homeShowCalendar, v)
        }}
        repo={trainingRepo}
        exercises={exercises}
        locale={locale}
        palette={palette}
        weatherPaused={reduceMotion}
        onOpenActiveWorkout={() => setWorkoutPresented(true)}
        onDataChanged={async () => { await refreshAll(trainingRepo, exerciseRepo) }}
      />
    ) : tab === "plan" ? (
      <PlanPage
        routines={routines}
        repo={trainingRepo}
        exercises={exercises}
        locale={locale}
        palette={palette}
        onStartDay={async (routineId, dayId) => {
          const session = await trainingRepo.startSessionFromDay(routineId, dayId)
          controller.load(session, [], [])
          setWorkoutPresented(true)
        }}
        onChanged={async () => { await refreshAll(trainingRepo, exerciseRepo) }}
      />
    ) : tab === "exercises" ? (
      <ExerciseLibraryPage
        exercises={exercises}
        repo={exerciseRepo}
        locale={locale}
        palette={palette}
        dataImagesDir={joinPath(dataDir, "images/exercises")}
        onChanged={async () => { await refreshAll(trainingRepo, exerciseRepo) }}
      />
    ) : (
      <ProfilePage
        summary={summary}
        volumeRange={volumeRange}
        onChangeVolumeRange={(r) => {
          setVolumeRange(r)
          store.set(PREF_KEYS.volumeRange, r)
        }}
        themeMode={themeMode}
        onChangeThemeMode={(m) => {
          setThemeMode(m)
          store.set(PREF_KEYS.themeMode, m)
        }}
        localeSetting={localeSetting}
        onChangeLocale={(l) => {
          setLocaleSetting(l)
          store.set(PREF_KEYS.locale, l)
        }}
        reduceMotion={reduceMotion}
        onChangeReduceMotion={(v) => {
          setReduceMotion(v)
          store.set(PREF_KEYS.reduceMotion, v)
        }}
        dataActions={dataActions}
        palette={palette}
      />
    )

  return (
    <NavigationStack>
      <ZStack
        alignment="bottomTrailing"
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        background={palette.bg}
        preferredColorScheme={themeMode === "system" ? undefined : themeMode}
      >
        {isLandscapeTablet && !workoutPresented ? (
          <HStack spacing={0} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
            <YoursSideTabBar
              items={tabs}
              selected={tab}
              onSelect={setTab}
              palette={palette}
            />
            {content}
          </HStack>
        ) : (
          <VStack spacing={0} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
            <VStack frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
              {content}
            </VStack>
            {!workoutPresented ? (
              <VStack padding={{ horizontal: 18, top: 4, bottom: 12 }}>
                <YoursFloatingTabBar
                  items={tabs}
                  selected={tab}
                  onSelect={setTab}
                  palette={palette}
                />
              </VStack>
            ) : null}
          </VStack>
        )}

        {/* Minimized in-progress workout floating bubble (no full-screen wrapper) */}
        {!workoutPresented && controller.isActive ? (
          <Button action={() => setWorkoutPresented(true)} buttonStyle="plain">
            <HStack
              spacing={6}
              padding={{ horizontal: 14, vertical: 10 }}
              background={
                restEval?.isOvertime ? palette.success : palette.accent
              }
              clipShape={{ type: "capsule", style: "continuous" }}
              shadow={{ color: "#00000044", radius: 10, y: 4 }}
            >
              <Image
                systemName={
                  restEval?.isOvertime
                    ? "bolt.fill"
                    : restEval?.active
                      ? "timer"
                      : "figure.strengthtraining.traditional"
                }
                foregroundStyle="#FFFFFF"
              />
              <Text font="subheadline" fontWeight="bold" foregroundStyle="#FFFFFF" monospacedDigit={true}>
                {restEval?.active
                  ? formatRestCountdown(restEval.remainingSeconds)
                  : formatDuration(controller.getSummaryCounts().totalElapsedSeconds)}
              </Text>
            </HStack>
          </Button>
        ) : null}
      </ZStack>
    </NavigationStack>
  )
}

void (async () => {
  try {
    await Navigation.present({
      element: <YoursApp />,
      modalPresentationStyle: "fullScreen",
    })
  } finally {
    Script.exit()
  }
})()
