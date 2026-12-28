import { exerciseLabel } from "../assets/exercise-seed"
// Home page: monthly calendar, selected day summary with live mood weather backdrop,
// long-press poster entry, in-place Workout Record Detail editing & hold-to-delete.

import {
  Button,
  HStack,
  Image,
  ScrollView,
  Spacer,
  Text,
  TextField,
  Toggle,
  VStack,
  ZStack,
  useState,
  useEffect,
} from "scripting"
import type { CustomExercise, DailyTrainingRecord, SessionWithLogs, WorkoutMood } from "../data/models"
import { formatLocalDateKey, WORKOUT_MOODS } from "../data/models"
import { formatDuration, formatVolume } from "../data/stats"
import type { LocalTrainingRepository } from "../data/training-repo"
import { moodLabel, t, uiText, type AppLocale } from "../l10n/index"
import { YoursGlassCard, YoursHoldButton } from "../ui/glass"
import { SharePosterSheet } from "../ui/share-poster"
import { LAYOUT, RADII, type YoursPalette } from "../ui/theme"
import { YoursWeatherScene } from "../ui/weather-scene"
import { ExercisePickerView } from "./exercises"

function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

export function HomePage({
  dailyRecords,
  selectedDateKey,
  onSelectDate,
  activeSessionSummary,
  showCalendar,
  onToggleShowCalendar,
  repo,
  exercises,
  locale,
  palette,
  weatherPaused,
  onOpenActiveWorkout,
  onDataChanged,
}: {
  dailyRecords: Map<string, DailyTrainingRecord>
  selectedDateKey: string
  onSelectDate: (dateKey: string) => void
  activeSessionSummary: { dayName: string; doneSets: number; totalSets: number } | null
  showCalendar: boolean
  onToggleShowCalendar: (show: boolean) => void
  repo: LocalTrainingRepository
  exercises: CustomExercise[]
  locale: AppLocale
  palette: YoursPalette
  weatherPaused: boolean
  onOpenActiveWorkout: () => void
  onDataChanged: () => Promise<void>
}) {
  const [selY, selM] = selectedDateKey.split("-").map(Number)
  const [calYear, setCalYear] = useState(selY || new Date().getFullYear())
  const [calMonth, setCalMonth] = useState(selM || new Date().getMonth() + 1)
  const [showConfig, setShowConfig] = useState(false)
  const [showDetail, setShowDetail] = useState(false)
  const [showPoster, setShowPoster] = useState(false)

  const weekdays = t(locale, "homeWeekdays").split(/[,、]/)
  const day = Number(selectedDateKey.slice(-2))
  const weekday = weekdays[(new Date(selY, selM - 1, day).getDay() + 6) % 7]
  const record = dailyRecords.get(selectedDateKey) ?? null
  const todayKey = formatLocalDateKey(Math.floor(Date.now() / 1000))
  const totalDays = daysInMonth(calYear, calMonth)
  const firstDayJs = new Date(calYear, calMonth - 1, 1).getDay()
  const leadingBlanks = (firstDayJs + 6) % 7 // Monday first

  const cells: (number | null)[] = []
  for (let i = 0; i < leadingBlanks; i++) cells.push(null)
  for (let d = 1; d <= totalDays; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)
  const weeks: (number | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7))
  }

  function shiftMonth(delta: number) {
    let m = calMonth + delta
    let y = calYear
    if (m < 1) {
      m = 12
      y -= 1
    } else if (m > 12) {
      m = 1
      y += 1
    }
    setCalYear(y)
    setCalMonth(m)
  }

  if (showDetail || showPoster) {
    return (
      <RecordPage
        paused={weatherPaused}
        key={selectedDateKey}
        dateKey={selectedDateKey}
        repo={repo}
        exercises={exercises}
        locale={locale}
        palette={palette}
        record={record}
        poster={showPoster}
        onPoster={setShowPoster}
        onClose={() => setShowDetail(false)}
        onChanged={onDataChanged}
      />
    )
  }
  const mood =
    record?.mood ??
    (showCalendar
      ? null
      : [...dailyRecords.values()].reverse().find((r) => r.mood && r.dateKey <= todayKey)?.mood)
  return (
    <ZStack frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
      {mood ? (
        <YoursWeatherScene
          key={mood}
          light={palette.brightness === "light"}
          mood={mood}
          paused={weatherPaused}
        />
      ) : null}

      <ScrollView tint={palette.accent}>
        <VStack
          alignment="leading"
          spacing={LAYOUT.componentGap}
          padding={{ horizontal: LAYOUT.pageInset, top: 12, bottom: 110 }}
        >
          <HStack frame={{ height: 156 }}>
            {!mood ? (
              <Text
                font={190}
                fontWeight="black"
                foregroundStyle={record ? palette.accent : palette.fg}
                opacity={record ? 0.35 : 0.09}
                monospacedDigit={true}
                frame={{ height: 156 }}
              >
                {String(day)}
              </Text>
            ) : null}
            <Spacer />
            {selectedDateKey !== todayKey || selM !== calMonth || selY !== calYear ? (
              <Button
                title={t(locale, "homeToday")}
                buttonStyle="bordered"
                action={() => {
                  const now = new Date()
                  setCalYear(now.getFullYear())
                  setCalMonth(now.getMonth() + 1)
                  onSelectDate(todayKey)
                }}
              />
            ) : null}
            <Button action={() => setShowConfig(!showConfig)} buttonStyle="plain">
              <Image systemName="slider.horizontal.3" foregroundStyle={palette.fg} />
            </Button>
          </HStack>
          <VStack
            alignment="leading"
            spacing={6}
            padding={LAYOUT.cardPadding}
            frame={{ maxWidth: "infinity", alignment: "leading" }}
            glassEffect={{ type: "rect", cornerRadius: RADII.card }}
            onTapGesture={record ? () => setShowDetail(true) : undefined}
            onLongPressGesture={record ? () => setShowPoster(true) : undefined}
          >
            <HStack>
              <Text font="caption" foregroundStyle={palette.muted}>
                {t(locale, "homeDateMonthDayWeekday", { month: selM, day, weekday })}
              </Text>
              <Spacer />
              {record?.mood ? (
                <Text font="caption" foregroundStyle={palette.muted}>
                  {t(locale, "homeMoodSemantics", { mood: moodLabel(record.mood, locale) })}
                </Text>
              ) : null}
            </HStack>
            <Text font="title3" fontWeight="bold" foregroundStyle={palette.fg}>
              {record
                ? record.dayNames.join(" · ") || t(locale, "homeDefaultRecordName")
                : t(locale, "homeRest")}
            </Text>
            {record ? (
              <HStack spacing={12}>
                {[
                  [formatVolume(record.totalVolume), "kg"],
                  [record.setCount, t(locale, "homeMetricSetsUnit")],
                  [record.freeRecordCount, t(locale, "homeMetricItemsUnit")],
                  [Math.floor(record.durationSeconds / 60), t(locale, "homeMetricMinutesUnit")],
                ].map(([value, unit], i) =>
                  i === 2 && !value ? null : (
                    <HStack key={unit} spacing={3}>
                      <Text font="headline" monospacedDigit={true} foregroundStyle={palette.fg}>
                        {String(value)}
                      </Text>
                      <Text font="caption" foregroundStyle={palette.muted}>
                        {unit}
                      </Text>
                    </HStack>
                  ),
                )}
              </HStack>
            ) : null}
          </VStack>

          {showConfig ? (
            <YoursGlassCard glass palette={palette}>
              <Toggle
                title={t(locale, "homeCalendar")}
                value={showCalendar}
                onChanged={onToggleShowCalendar}
              />
            </YoursGlassCard>
          ) : null}

          {showCalendar ? (
            <YoursGlassCard glass palette={palette}>
              <HStack>
                <Text font="headline" fontWeight="bold" foregroundStyle={palette.fg}>
                  {t(locale, "homeMonthTitle", { year: calYear, month: calMonth })}
                </Text>
                <Spacer />
                <HStack spacing={14}>
                  <Button action={() => shiftMonth(-1)} buttonStyle="plain">
                    <Image systemName="chevron.left" foregroundStyle={palette.muted} />
                  </Button>
                  <Button action={() => shiftMonth(1)} buttonStyle="plain">
                    <Image systemName="chevron.right" foregroundStyle={palette.muted} />
                  </Button>
                </HStack>
              </HStack>

              <HStack spacing={2}>
                {weekdays.map((label) => (
                  <Text
                    key={label}
                    font="caption2"
                    foregroundStyle={palette.subtle}
                    frame={{ maxWidth: "infinity" }}
                  >
                    {label}
                  </Text>
                ))}
              </HStack>

              <VStack spacing={4} frame={{ maxWidth: "infinity" }}>
                {weeks.map((week, wi) => (
                  <HStack key={wi} spacing={2} frame={{ maxWidth: "infinity" }}>
                    {week.map((day, di) => {
                      if (day == null) {
                        return (
                          <Text key={`e-${di}`} frame={{ maxWidth: "infinity", minHeight: 34 }}>
                            {" "}
                          </Text>
                        )
                      }
                      const key = `${calYear}-${pad2(calMonth)}-${pad2(day)}`
                      const isSelected = key === selectedDateKey
                      const isToday = key === todayKey
                      const isFuture = key > todayKey
                      const hasWorkout = dailyRecords.has(key)
                      return (
                        <Button
                          key={key}
                          action={() => onSelectDate(key)}
                          buttonStyle="plain"
                          frame={{ maxWidth: "infinity", minHeight: 34 }}
                        >
                          <VStack
                            spacing={1}
                            frame={{ width: 34, height: 36 }}
                            background={
                              isSelected ? palette.fg : isToday ? palette.accentSoft : "#00000001"
                            }
                            clipShape={{ type: "rect", cornerRadius: 10 }}
                          >
                            <Text
                              font="caption"
                              fontWeight={isSelected || isToday ? "bold" : "medium"}
                              foregroundStyle={
                                isSelected ? palette.bg : isFuture ? palette.subtle : palette.fg
                              }
                              monospacedDigit={true}
                            >
                              {String(day)}
                            </Text>
                            <Text
                              font="caption2"
                              foregroundStyle={isSelected ? palette.bg : palette.accent}
                            >
                              {hasWorkout ? "•" : " "}
                            </Text>
                          </VStack>
                        </Button>
                      )
                    })}
                  </HStack>
                ))}
              </VStack>
            </YoursGlassCard>
          ) : null}

          {activeSessionSummary ? (
            <Button action={onOpenActiveWorkout} buttonStyle="plain">
              <YoursGlassCard glass palette={palette}>
                <HStack>
                  <Image systemName="bolt.fill" foregroundStyle={palette.accent} />
                  <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
                    {`正在训练 · ${activeSessionSummary.dayName}`}
                  </Text>
                  <Spacer />
                  <Text font="caption" foregroundStyle={palette.accent}>
                    继续 ›
                  </Text>
                </HStack>
                <Text font="caption" foregroundStyle={palette.muted} monospacedDigit={true}>
                  {`已完成 ${activeSessionSummary.doneSets} / ${activeSessionSummary.totalSets} 组`}
                </Text>
              </YoursGlassCard>
            </Button>
          ) : null}
        </VStack>
      </ScrollView>
    </ZStack>
  )
}

function RecordPage({
  paused,
  dateKey,
  repo,
  exercises,
  locale,
  palette,
  record,
  poster,
  onPoster,
  onClose,
  onChanged,
}: {
  paused: boolean
  dateKey: string
  repo: LocalTrainingRepository
  exercises: CustomExercise[]
  locale: AppLocale
  palette: YoursPalette
  record: DailyTrainingRecord | null
  poster: boolean
  onPoster: (v: boolean) => void
  onClose: () => void
  onChanged: () => Promise<void>
}) {
  const [sessions, setSessions] = useState<SessionWithLogs[] | null>(null)
  const [error, setError] = useState("")
  async function load() {
    try {
      const items = await repo.listSessionsForDate(dateKey)
      setSessions(items)
      if (!items.length) onClose()
    } catch (e) {
      setError(String(e))
    }
  }
  useEffect(() => {
    void load()
  }, [dateKey])
  if (!sessions || error)
    return (
      <VStack>
        <Button
          title="返回"
          action={() => {
            onPoster(false)
            onClose()
          }}
        />
        <Text>{error || "正在读取训练记录…"}</Text>
      </VStack>
    )
  if (poster && record)
    return (
      <SharePosterSheet
        paused={paused}
        record={record}
        sessions={sessions}
        locale={locale}
        palette={palette}
        onClose={() => onPoster(false)}
      />
    )
  return (
    <WorkoutRecordDetailView
      dateKey={dateKey}
      sessions={sessions}
      repo={repo}
      exercises={exercises}
      locale={locale}
      palette={palette}
      onClose={onClose}
      onOpenPoster={record ? () => onPoster(true) : undefined}
      onChanged={async () => {
        await Promise.all([load(), onChanged()])
      }}
    />
  )
}

function WorkoutRecordDetailView({
  dateKey,
  sessions,
  repo,
  exercises,
  locale,
  palette,
  onClose,
  onOpenPoster,
  onChanged,
}: {
  dateKey: string
  sessions: SessionWithLogs[]
  repo: LocalTrainingRepository
  exercises: CustomExercise[]
  locale: AppLocale
  palette: YoursPalette
  onClose: () => void
  onOpenPoster?: () => void
  onChanged: () => Promise<void>
}) {
  const [backfillSessionId, setBackfillSessionId] = useState<number | null>(null)
  const [editingNoteMap, setEditingNoteMap] = useState<Record<number, string>>({})
  const [editingLogId, setEditingLogId] = useState<number | null>(null)
  const [logWeight, setLogWeight] = useState("")
  const [logReps, setLogReps] = useState("")
  const [logDuration, setLogDuration] = useState("")
  const [logRest, setLogRest] = useState("")
  const [logNote, setLogNote] = useState("")

  if (backfillSessionId != null) {
    const target = sessions.find((s) => s.session.id === backfillSessionId)
    return (
      <ExercisePickerView
        title="补录动作"
        exercises={exercises}
        locale={locale}
        palette={palette}
        onCancel={() => setBackfillSessionId(null)}
        onPick={async (ex) => {
          if (target) {
            await repo.saveSetLog({
              sessionId: target.session.id,
              routineId: target.session.routineId,
              dayId: target.session.dayId,
              exerciseName: ex.chineseName || ex.englishName,
              actionIndex: 0,
              setIndex: target.logs.length + 1,
              recordMode: "standard",
              weight: 0,
              reps: 0,
              durationSeconds: 0,
              actualWeight: null,
              actualReps: null,
              actualDurationSeconds: null,
              restSeconds: null,
              note: "",
              noteEdited: false,
            })
            await onChanged()
          }
          setBackfillSessionId(null)
        }}
      />
    )
  }

  return (
    <ScrollView tint={palette.accent} background={palette.surface}>
      <VStack
        alignment="leading"
        spacing={LAYOUT.componentGap}
        padding={{ horizontal: LAYOUT.pageInset, top: 12, bottom: 110 }}
      >
        <HStack>
          <Button title="‹ 返回" action={onClose} />
          <Spacer />
          <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
            {dateKey}
          </Text>
          <Spacer />
          {onOpenPoster ? <Button title="海报" action={onOpenPoster} /> : <Text> </Text>}
        </HStack>

        {sessions.map(({ session, logs }) => {
          const noteVal = editingNoteMap[session.id] ?? session.note
          return (
            <YoursGlassCard glass key={session.id} palette={palette}>
              <HStack>
                <VStack alignment="leading" spacing={2}>
                  <Text font="headline" fontWeight="bold" foregroundStyle={palette.fg}>
                    {session.dayNameSnapshot ||
                      session.routineNameSnapshot ||
                      uiText(locale, "自由训练", "Free Workout", "フリートレーニング")}
                  </Text>
                  <Text font="caption" foregroundStyle={palette.muted} monospacedDigit={true}>
                    {session.endedAt
                      ? `${uiText(locale, "时长", "Duration", "時間")} ${formatDuration(Math.max(0, session.endedAt - session.startedAt))}`
                      : uiText(locale, "进行中 / 未结束", "In Progress", "進行中")}
                  </Text>
                </VStack>
                <Spacer />
                {session.endedAt ? (
                  <HStack spacing={4}>
                    <Button
                      title="-5m"
                      action={async () => {
                        const nextEnd = Math.max(
                          session.startedAt + 60,
                          (session.endedAt ?? session.startedAt) - 300,
                        )
                        await repo.updateSessionMeta(session.id, { endedAt: nextEnd })
                        await onChanged()
                      }}
                      buttonStyle="bordered"
                    />
                    <Button
                      title="+5m"
                      action={async () => {
                        const nextEnd = (session.endedAt ?? session.startedAt) + 300
                        await repo.updateSessionMeta(session.id, { endedAt: nextEnd })
                        await onChanged()
                      }}
                      buttonStyle="bordered"
                    />
                  </HStack>
                ) : null}
              </HStack>

              <ScrollView axes="horizontal">
                <HStack spacing={6}>
                  {WORKOUT_MOODS.map((m) => (
                    <Button
                      key={m}
                      title={moodLabel(m, locale)}
                      action={async () => {
                        const nextMood: WorkoutMood | null = session.mood === m ? null : m
                        await repo.updateSessionMeta(session.id, { mood: nextMood })
                        await onChanged()
                      }}
                      buttonStyle={session.mood === m ? "borderedProminent" : "bordered"}
                    />
                  ))}
                </HStack>
              </ScrollView>

              <TextField
                title="场次备注"
                prompt="记录训练感受"
                value={noteVal}
                onChanged={(v) => setEditingNoteMap((prev) => ({ ...prev, [session.id]: v }))}
                padding={10}
                background={palette.panel}
                clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
              />
              <Button
                title="保存备注"
                action={async () => {
                  await repo.updateSessionMeta(session.id, { note: noteVal })
                  await onChanged()
                }}
                buttonStyle="bordered"
              />

              {logs.length === 0 ? (
                <VStack alignment="leading" spacing={6}>
                  <Text font="caption" foregroundStyle={palette.muted}>
                    该场次暂无组记录，可选择动作补录。
                  </Text>
                  <Button
                    title="选择动作补录"
                    action={() => setBackfillSessionId(session.id)}
                    buttonStyle="borderedProminent"
                  />
                </VStack>
              ) : (
                <VStack alignment="leading" spacing={6}>
                  {logs.map((log) => {
                    const isEditing = editingLogId === log.id
                    return (
                      <VStack
                        key={log.id}
                        alignment="leading"
                        spacing={6}
                        padding={8}
                        frame={{ maxWidth: "infinity", alignment: "leading" }}
                        background={palette.panel}
                        clipShape={{ type: "rect", cornerRadius: 8 }}
                      >
                        <HStack
                          frame={{ maxWidth: "infinity" }}
                          onTapGesture={() => {
                            if (isEditing) {
                              setEditingLogId(null)
                            } else {
                              setEditingLogId(log.id)
                              setLogWeight(String(log.weight))
                              setLogReps(String(log.reps))
                              setLogDuration(String(log.durationSeconds))
                              setLogRest(log.restSeconds != null ? String(log.restSeconds) : "")
                              setLogNote(log.note)
                            }
                          }}
                        >
                          <Text font="caption" fontWeight="semibold" foregroundStyle={palette.fg}>
                            {`${exerciseLabel(log.exerciseName, locale)} #${log.setIndex}`}
                          </Text>
                          <Spacer />
                          <Text font="caption" foregroundStyle={palette.muted} monospacedDigit={true}>
                            {log.recordMode === "free"
                              ? `${log.weight}kg · ${log.durationSeconds}s`
                              : `${log.weight}kg × ${log.reps}`}
                          </Text>
                        </HStack>
                        {isEditing ? (
                          <VStack alignment="leading" spacing={6} frame={{ maxWidth: "infinity" }}>
                            <HStack spacing={6}>
                              <TextField
                                title={uiText(locale, "重量", "Weight", "重量")}
                                prompt="0"
                                value={logWeight}
                                onChanged={setLogWeight}
                                padding={6}
                                background={palette.elevated}
                                clipShape={{ type: "rect", cornerRadius: 6 }}
                              />
                              {log.recordMode === "free" ? (
                                <TextField
                                  title={uiText(locale, "时长s", "Sec", "秒")}
                                  prompt="0"
                                  value={logDuration}
                                  onChanged={setLogDuration}
                                  padding={6}
                                  background={palette.elevated}
                                  clipShape={{ type: "rect", cornerRadius: 6 }}
                                />
                              ) : (
                                <TextField
                                  title={uiText(locale, "次数", "Reps", "回数")}
                                  prompt="0"
                                  value={logReps}
                                  onChanged={setLogReps}
                                  padding={6}
                                  background={palette.elevated}
                                  clipShape={{ type: "rect", cornerRadius: 6 }}
                                />
                              )}
                              <TextField
                                title={uiText(locale, "休息s", "Rest", "休憩")}
                                prompt="90"
                                value={logRest}
                                onChanged={setLogRest}
                                padding={6}
                                background={palette.elevated}
                                clipShape={{ type: "rect", cornerRadius: 6 }}
                              />
                            </HStack>
                            <TextField
                              title={uiText(locale, "备注", "Note", "メモ")}
                              prompt={uiText(locale, "组间备注", "Set note", "セットメモ")}
                              value={logNote}
                              onChanged={setLogNote}
                              padding={6}
                              background={palette.elevated}
                              clipShape={{ type: "rect", cornerRadius: 6 }}
                            />
                            <HStack spacing={8}>
                              <Button
                                title={uiText(locale, "保存", "Save", "保存")}
                                action={async () => {
                                  const w = Math.max(0, parseFloat(logWeight) || 0)
                                  const r = Math.max(0, parseInt(logReps, 10) || 0)
                                  const d = Math.max(0, parseInt(logDuration, 10) || 0)
                                  const rest = logRest.trim()
                                    ? Math.max(0, parseInt(logRest, 10) || 0)
                                    : null
                                  await repo.saveSetLog({
                                    sessionId: log.sessionId,
                                    routineId: log.routineId,
                                    dayId: log.dayId,
                                    exerciseName: log.exerciseName,
                                    actionIndex: log.actionIndex,
                                    setIndex: log.setIndex,
                                    recordMode: log.recordMode,
                                    weight: w,
                                    reps: r,
                                    durationSeconds: d,
                                    actualWeight: w,
                                    actualReps: log.recordMode === "free" ? null : r,
                                    actualDurationSeconds: log.recordMode === "free" ? d : null,
                                    restSeconds: rest,
                                    note: logNote.trim(),
                                    noteEdited: logNote.trim().length > 0,
                                  })
                                  setEditingLogId(null)
                                  await onChanged()
                                }}
                                buttonStyle="borderedProminent"
                              />
                              <Button
                                title={uiText(locale, "删除本组", "Delete", "削除")}
                                action={async () => {
                                  await repo.deleteSetLog(log.sessionId, log.actionIndex, log.setIndex)
                                  setEditingLogId(null)
                                  await onChanged()
                                }}
                                buttonStyle="bordered"
                                foregroundStyle={palette.danger}
                              />
                              <Spacer />
                              <Button
                                title={uiText(locale, "收起", "Close", "閉じる")}
                                action={() => setEditingLogId(null)}
                                buttonStyle="plain"
                              />
                            </HStack>
                          </VStack>
                        ) : null}
                      </VStack>
                    )
                  })}
                </VStack>
              )}

              <YoursHoldButton
                title="按住删除此场次"
                onConfirm={async () => {
                  await repo.deleteSession(session.id)
                  await onChanged()
                }}
                palette={palette}
              />
            </YoursGlassCard>
          )
        })}
      </VStack>
    </ScrollView>
  )
}
