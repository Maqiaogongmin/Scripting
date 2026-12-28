import { exerciseLabel } from "../assets/exercise-seed"
// Plan page: Active/Archived segmented list, Plan Edit (4w x 4d default),
// Plan Detail (expandable weeks, completion toggle, start workout), Day Edit.

import {
  Button,
  DisclosureGroup,
  HStack,
  Image,
  Menu,
  ScrollView,
  Spacer,
  Text,
  TextField,
  VStack,
  useState,
} from "scripting"
import type { CustomExercise, RecordMode, Routine, TrainingAction, TrainingDay } from "../data/models"
import type { LocalTrainingRepository } from "../data/training-repo"
import { t, uiText, type AppLocale } from "../l10n/index"
import { YoursGlassCard, YoursGlassTabs, YoursHoldButton } from "../ui/glass"
import { LAYOUT, RADII, type YoursPalette } from "../ui/theme"
import { ExercisePickerView } from "./exercises"

export function PlanPage({
  routines,
  repo,
  exercises,
  locale,
  palette,
  onStartDay,
  onChanged,
}: {
  routines: Awaited<ReturnType<LocalTrainingRepository["listRoutines"]>>
  repo: LocalTrainingRepository
  exercises: CustomExercise[]
  locale: AppLocale
  palette: YoursPalette
  onStartDay: (routineId: number, dayId: number) => Promise<void>
  onChanged: () => Promise<void>
}) {
  const [filter, setFilter] = useState<"active" | "archived">("active")
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | null>(null)
  const [editingRoutine, setEditingRoutine] = useState<{
    id?: number
    name: string
    totalWeeks: string
    daysPerWeek: string
  } | null>(null)

  const visibleRoutines = routines.filter((r) => (filter === "archived" ? r.archived : !r.archived))

  if (selectedRoutine) {
    const fresh = routines.find((r) => r.id === selectedRoutine.id) ?? selectedRoutine
    return (
      <PlanDetailView
        routine={fresh}
        repo={repo}
        exercises={exercises}
        locale={locale}
        palette={palette}
        onBack={() => setSelectedRoutine(null)}
        onStartDay={onStartDay}
        onChanged={onChanged}
      />
    )
  }

  return (
    <ScrollView>
      <VStack
        alignment="leading"
        spacing={LAYOUT.componentGap}
        padding={{ horizontal: LAYOUT.pageInset, top: 12, bottom: 110 }}
      >
        <HStack>
          <Text font="title" fontWeight="bold" foregroundStyle={palette.fg}>
            {t(locale, "planTitle")}
          </Text>
          <Spacer />
          <Button
            action={() => setEditingRoutine({ name: "", totalWeeks: "4", daysPerWeek: "4" })}
            buttonStyle="plain"
          >
            <Text font="headline" fontWeight="semibold" foregroundStyle={palette.accent}>
              {t(locale, "planCreate")}
            </Text>
          </Button>
        </HStack>

        <YoursGlassTabs
          options={[
            { value: "active", label: t(locale, "planActive") },
            { value: "archived", label: t(locale, "planArchived") },
          ]}
          selected={filter}
          onSelect={(v) => setFilter(v)}
          palette={palette}
        />

        {editingRoutine ? (
          <YoursGlassCard palette={palette}>
            <HStack>
              <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
                {editingRoutine.id != null ? "编辑计划" : "新建计划"}
              </Text>
              <Spacer />
              <Button title="取消" action={() => setEditingRoutine(null)} />
            </HStack>
            <TextField
              title="计划名称"
              prompt="如：推拉腿 4 周周期"
              value={editingRoutine.name}
              onChanged={(name) => setEditingRoutine({ ...editingRoutine, name })}
              padding={10}
              background={palette.panel}
              clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
            />
            <HStack spacing={10}>
              <TextField
                title="周数"
                prompt="4"
                value={editingRoutine.totalWeeks}
                onChanged={(totalWeeks) => setEditingRoutine({ ...editingRoutine, totalWeeks })}
                padding={10}
                background={palette.panel}
                clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
              />
              <TextField
                title="每周天数"
                prompt="4"
                value={editingRoutine.daysPerWeek}
                onChanged={(daysPerWeek) => setEditingRoutine({ ...editingRoutine, daysPerWeek })}
                padding={10}
                background={palette.panel}
                clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
              />
            </HStack>
            <Button
              title="保存计划"
              action={async () => {
                const name = editingRoutine.name.trim() || "新训练计划"
                const totalWeeks = Math.max(1, parseInt(editingRoutine.totalWeeks, 10) || 4)
                const daysPerWeek = Math.max(1, parseInt(editingRoutine.daysPerWeek, 10) || 4)
                const saved = await repo.saveRoutine({
                  id: editingRoutine.id,
                  name,
                  totalWeeks,
                  daysPerWeek,
                })
                setEditingRoutine(null)
                await onChanged()
                setSelectedRoutine(saved)
              }}
              buttonStyle="borderedProminent"
              frame={{ maxWidth: "infinity", minHeight: 44 }}
            />
          </YoursGlassCard>
        ) : null}

        {visibleRoutines.length === 0 ? (
          <YoursGlassCard palette={palette}>
            <Text font="body" foregroundStyle={palette.muted}>
              {filter === "archived" ? "暂无已归档计划" : "还没有训练计划，点击右上角创建一个吧。"}
            </Text>
          </YoursGlassCard>
        ) : (
          visibleRoutines.map((routine) => {
            const summary = t(locale, "planSummary", {
              weeks: routine.totalWeeks,
              days: routine.daysPerWeek,
            })
            return (
              <YoursGlassCard key={routine.id} palette={palette}>
                <HStack>
                  <Button action={() => setSelectedRoutine(routine)} buttonStyle="plain">
                    <HStack frame={{ maxWidth: "infinity" }} background="#00000001">
                      <VStack alignment="leading" spacing={2}>
                        <Text font="headline" fontWeight="bold" foregroundStyle={palette.fg}>
                          {routine.name}
                        </Text>
                        <Text font="caption" foregroundStyle={palette.muted}>
                          {routine.scheduledDays
                            ? t(locale, "planScheduledDays", { summary, count: routine.scheduledDays })
                            : summary}
                        </Text>
                      </VStack>
                      <Spacer />
                    </HStack>
                  </Button>
                  <Menu label={<Image systemName="ellipsis" foregroundStyle={palette.fg} />}>
                    <Button
                      title={routine.archived ? "恢复" : "归档"}
                      action={async () => {
                        await repo.setRoutineArchived(routine.id, !routine.archived)
                        await onChanged()
                      }}
                      buttonStyle="bordered"
                    />
                    <Button
                      title="编辑"
                      action={() =>
                        setEditingRoutine({
                          id: routine.id,
                          name: routine.name,
                          totalWeeks: String(routine.totalWeeks),
                          daysPerWeek: String(routine.daysPerWeek),
                        })
                      }
                      buttonStyle="bordered"
                    />
                  </Menu>
                </HStack>
              </YoursGlassCard>
            )
          })
        )}
      </VStack>
    </ScrollView>
  )
}

function PlanDetailView({
  routine,
  repo,
  exercises,
  locale,
  palette,
  onBack,
  onStartDay,
  onChanged,
}: {
  routine: Routine
  repo: LocalTrainingRepository
  exercises: CustomExercise[]
  locale: AppLocale
  palette: YoursPalette
  onBack: () => void
  onStartDay: (routineId: number, dayId: number) => Promise<void>
  onChanged: () => Promise<void>
}) {
  const [days, setDays] = useState<TrainingDay[]>([])
  const [loadedId, setLoadedId] = useState<number | null>(null)
  const [expandedWeeks, setExpandedWeeks] = useState<number[]>([1])
  const [editingDay, setEditingDay] = useState<{
    week: number
    day: number
    existing?: TrainingDay
  } | null>(null)
  const [pendingArchivedStartDayId, setPendingArchivedStartDayId] = useState<number | null>(null)

  if (loadedId !== routine.id) {
    setLoadedId(routine.id)
    void repo.listDaysForRoutine(routine.id).then(setDays)
  }

  async function refreshDays() {
    setDays(await repo.listDaysForRoutine(routine.id))
    await onChanged()
  }

  if (editingDay) {
    return (
      <DayEditView
        routineId={routine.id}
        week={editingDay.week}
        day={editingDay.day}
        existing={editingDay.existing}
        repo={repo}
        exercises={exercises}
        locale={locale}
        palette={palette}
        onCancel={() => setEditingDay(null)}
        onSaved={async () => {
          setEditingDay(null)
          await refreshDays()
        }}
      />
    )
  }

  const weeks = Array.from({ length: routine.totalWeeks }, (_, i) => i + 1)

  return (
    <ScrollView>
      <VStack
        alignment="leading"
        spacing={LAYOUT.componentGap}
        padding={{ horizontal: LAYOUT.pageInset, top: 12, bottom: 110 }}
      >
        <HStack>
          <Button title={uiText(locale, "‹ 计划", "‹ Plans", "‹ プラン")} action={onBack} />
          <Spacer />
          <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
            {routine.name}
          </Text>
          <Spacer />
          <Text font="caption" foregroundStyle={palette.muted}>
            {`${routine.totalWeeks}W`}
          </Text>
        </HStack>

        {pendingArchivedStartDayId != null ? (
          <YoursGlassCard palette={palette}>
            <Text font="subheadline" fontWeight="semibold" foregroundStyle={palette.fg}>
              {uiText(
                locale,
                "该计划已归档，是否恢复并开练？",
                "This plan is archived. Restore and start workout?",
                "このプランはアーカイブ済みです。復元して開始しますか？",
              )}
            </Text>
            <HStack spacing={8}>
              <Button
                title={uiText(locale, "恢复并开练", "Restore & Start", "復元して開始")}
                action={async () => {
                  const targetDayId = pendingArchivedStartDayId
                  setPendingArchivedStartDayId(null)
                  await repo.setRoutineArchived(routine.id, false)
                  await onChanged()
                  await onStartDay(routine.id, targetDayId)
                }}
                buttonStyle="borderedProminent"
              />
              <Button
                title={uiText(locale, "取消", "Cancel", "キャンセル")}
                action={() => setPendingArchivedStartDayId(null)}
                buttonStyle="bordered"
              />
            </HStack>
          </YoursGlassCard>
        ) : null}

        {weeks.map((week) => {
          const isCompleted = routine.completedWeeks.includes(week)
          const isExpanded = expandedWeeks.includes(week)
          return (
            <DisclosureGroup
              key={week}
              title={`第 ${week} 周 ${isCompleted ? "✓" : ""}`}
              isExpanded={isExpanded}
              onChanged={() =>
                setExpandedWeeks((prev) =>
                  prev.includes(week) ? prev.filter((w) => w !== week) : [...prev, week],
                )
              }
            >
              <VStack alignment="leading" spacing={8} padding={{ top: 6 }}>
                <Button
                  title={isCompleted ? "撤销本周完成" : "标记本周完成"}
                  action={async () => {
                    await repo.toggleRoutineWeekCompleted(routine.id, week)
                    await onChanged()
                  }}
                  buttonStyle="bordered"
                />

                {Array.from({ length: routine.daysPerWeek }, (_, di) => di + 1).map((dayNum) => {
                  const found = days.find((d) => d.week === week && d.day === dayNum)
                  const preview = found
                    ? found.actions
                        .slice(0, 3)
                        .map((a) => exerciseLabel(a.exerciseName, locale))
                        .join(" · ")
                    : "点击编排动作"
                  return (
                    <HStack
                      key={`${week}-${dayNum}`}
                      padding={12}
                      frame={{ maxWidth: "infinity", alignment: "leading" }}
                      background={palette.surface}
                      clipShape={{ type: "rect", cornerRadius: RADII.input }}
                    >
                      <Button
                        action={() => setEditingDay({ week, day: dayNum, existing: found })}
                        buttonStyle="plain"
                        frame={{ maxWidth: "infinity", alignment: "leading" }}
                      >
                        <VStack alignment="leading" spacing={2}>
                          <Text font="body" fontWeight="semibold" foregroundStyle={palette.fg}>
                            {found?.name || `第 ${dayNum} 天`}
                          </Text>
                          <Text font="caption" foregroundStyle={palette.muted} lineLimit={1}>
                            {preview || "空训练日"}
                          </Text>
                        </VStack>
                      </Button>
                      {found && found.actions.length > 0 ? (
                        <Button
                          title={uiText(locale, "开练", "Start", "開始")}
                          action={async () => {
                            if (routine.archived) {
                              setPendingArchivedStartDayId(found.id)
                              return
                            }
                            await onStartDay(routine.id, found.id)
                          }}
                          buttonStyle="borderedProminent"
                        />
                      ) : null}
                    </HStack>
                  )
                })}
              </VStack>
            </DisclosureGroup>
          )
        })}

        <YoursHoldButton
          title="按住删除计划（保留历史）"
          onConfirm={async () => {
            await repo.deleteRoutine(routine.id)
            await onChanged()
            onBack()
          }}
          palette={palette}
        />
      </VStack>
    </ScrollView>
  )
}

function DayEditView({
  routineId,
  week,
  day,
  existing,
  repo,
  exercises,
  locale,
  palette,
  onCancel,
  onSaved,
}: {
  routineId: number
  week: number
  day: number
  existing?: TrainingDay
  repo: LocalTrainingRepository
  exercises: CustomExercise[]
  locale: AppLocale
  palette: YoursPalette
  onCancel: () => void
  onSaved: () => Promise<void>
}) {
  const [name, setName] = useState(existing?.name || `W${week}D${day}`)
  const [actions, setActions] = useState<TrainingAction[]>(
    existing?.actions ? [...existing.actions] : [],
  )
  const [picking, setPicking] = useState(false)

  if (picking) {
    return (
      <ExercisePickerView
        title="添加训练动作"
        exercises={exercises}
        locale={locale}
        palette={palette}
        onCancel={() => setPicking(false)}
        onPick={(ex) => {
          setActions((prev) => [
            ...prev,
            {
              exerciseName: ex.chineseName || ex.englishName,
              exerciseId: ex.id,
              exerciseSyncId: ex.syncId,
              targetSets: 3,
              targetReps: 10,
              targetWeight: 0,
              restSeconds: 90,
              recordMode: "standard",
              note: "",
            },
          ])
          setPicking(false)
        }}
      />
    )
  }

  function updateAction(index: number, patch: Partial<TrainingAction>) {
    setActions((prev) => prev.map((a, i) => (i === index ? { ...a, ...patch } : a)))
  }

  return (
    <ScrollView>
      <VStack
        alignment="leading"
        spacing={LAYOUT.componentGap}
        padding={{ horizontal: LAYOUT.pageInset, top: 12, bottom: 110 }}
      >
        <HStack>
          <Button title="取消" action={onCancel} />
          <Spacer />
          <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
            {`第 ${week} 周 · 第 ${day} 天`}
          </Text>
          <Spacer />
          <Button
            title="保存"
            action={async () => {
              await repo.saveTrainingDay(routineId, week, day, name, actions)
              await onSaved()
            }}
          />
        </HStack>

        <TextField
          title="训练日名称"
          prompt="如：胸三头 / 推力日"
          value={name}
          onChanged={setName}
          padding={10}
          background={palette.surface}
          clipShape={{ type: "rect", cornerRadius: RADII.input }}
        />

        {actions.map((action, idx) => (
          <YoursGlassCard key={`${idx}-${action.exerciseName}`} palette={palette}>
            <HStack>
              <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
                {`${idx + 1}. ${exerciseLabel(action.exerciseName, locale)}`}
              </Text>
              <Spacer />
              <Button
                title="↑"
                action={() => {
                  if (idx <= 0) return
                  setActions((prev) => {
                    const next = [...prev]
                    ;[next[idx - 1], next[idx]] = [next[idx], next[idx - 1]]
                    return next
                  })
                }}
                disabled={idx <= 0}
                buttonStyle="bordered"
              />
              <Button
                title="↓"
                action={() => {
                  if (idx >= actions.length - 1) return
                  setActions((prev) => {
                    const next = [...prev]
                    ;[next[idx], next[idx + 1]] = [next[idx + 1], next[idx]]
                    return next
                  })
                }}
                disabled={idx >= actions.length - 1}
                buttonStyle="bordered"
              />
              <Button
                title={action.recordMode === "free" ? "自由" : "标准"}
                action={() => {
                  const nextMode: RecordMode = action.recordMode === "free" ? "standard" : "free"
                  updateAction(idx, {
                    recordMode: nextMode,
                    targetSets: nextMode === "free" ? 1 : 3,
                    targetDurationSeconds: nextMode === "free" ? 0 : null,
                  })
                }}
                buttonStyle="bordered"
              />
              <Button
                title="移除"
                action={() => setActions((prev) => prev.filter((_, i) => i !== idx))}
                buttonStyle="plain"
                foregroundStyle={palette.danger}
              />
            </HStack>
            <HStack spacing={8}>
              <TextField
                title="组数"
                prompt="3"
                value={String(action.targetSets)}
                onChanged={(v) => updateAction(idx, { targetSets: Math.max(1, parseInt(v, 10) || 1) })}
                padding={8}
                background={palette.panel}
                clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
              />
              {action.recordMode === "free" ? (
                <TextField
                  title="时长s"
                  prompt="0"
                  value={String(action.targetDurationSeconds ?? 0)}
                  onChanged={(v) =>
                    updateAction(idx, { targetDurationSeconds: Math.max(0, parseInt(v, 10) || 0) })
                  }
                  padding={8}
                  background={palette.panel}
                  clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
                />
              ) : (
                <TextField
                  title="次数"
                  prompt="10"
                  value={String(action.targetReps ?? "")}
                  onChanged={(v) => updateAction(idx, { targetReps: parseInt(v, 10) || 0 })}
                  padding={8}
                  background={palette.panel}
                  clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
                />
              )}
              <TextField
                title="重量kg"
                prompt="0"
                value={String(action.targetWeight ?? "")}
                onChanged={(v) => updateAction(idx, { targetWeight: parseFloat(v) || 0 })}
                padding={8}
                background={palette.panel}
                clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
              />
              <TextField
                title="休息s"
                prompt="90"
                value={String(action.restSeconds ?? "")}
                onChanged={(v) => updateAction(idx, { restSeconds: parseInt(v, 10) || 0 })}
                padding={8}
                background={palette.panel}
                clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
              />
            </HStack>
          </YoursGlassCard>
        ))}

        <Button
          title="+ 添加动作"
          action={() => setPicking(true)}
          buttonStyle="borderedProminent"
          frame={{ maxWidth: "infinity", minHeight: 44 }}
        />
      </VStack>
    </ScrollView>
  )
}
