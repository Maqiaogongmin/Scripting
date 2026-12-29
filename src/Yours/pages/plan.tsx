// Strict 1:1 port of Flutter Yours Plan pages (lib/redesign/pages/plan/plan_page*.dart):
// - PlanPage: Active/Archived YoursGlassTabs, swipe-to-reveal Edit/Delete card wrapper,
//   menu (Edit / Archive or Restore / Delete), in-page delete confirmation modal, empty state.
// - PlanDetailView: bare `<` + centered `训练日选择`, summary card, collapsible week accordion
//   cards with persisted fold state (Storage), week completion checkmark, D# badges,
//   day preview tapping to DayEditView, orange play circle starting workout, archived restore modal.
// - PlanEditView: full-screen plan editor with name, cycle (1-12), days/week (1-7),
//   collapsible EditableWeekBlock cards with 2-column LazyVGrid of day cells.
// - DayEditView: full-screen day editor with name, tonal Add Exercise button, ordered exercise
//   cards with index badge, Remove, Standard/Free mode switch, compact target inputs, and note.

import {
  Button,
  Circle,
  DragGesture,
  HStack,
  Image,
  LazyVGrid,
  Menu,
  RoundedRectangle,
  Spacer,
  Text,
  TextField,
  VStack,
  ZStack,
  useEffect,
  useState,
  type Color,
} from "scripting"
import { PageScroll } from "../ui/page-scroll"
import { exerciseLabel } from "../assets/exercise-seed"
import type {
  CustomExercise,
  RecordMode,
  Routine,
  TrainingAction,
  TrainingDay,
} from "../data/models"
import { normalizeRecordMode, normalizeTargetSetsForRecordMode } from "../data/models"
import type { LocalTrainingRepository } from "../data/training-repo"
import { t, type AppLocale } from "../l10n/index"
import { YoursGlassTabs } from "../ui/glass"
import { cardSurface, LAYOUT, type YoursPalette } from "../ui/theme"
import { selectedExerciseBlocks } from "../data/exercise-identity"
import { ExercisePickerView } from "./exercises"

const EDIT_GRID_COLUMNS = Array.from({ length: 2 }, () => ({
  size: { type: "flexible" as const, min: 100, max: "infinity" as const },
  spacing: 10,
  alignment: "center" as const,
}))

const SWIPE_ACTION_WIDTH = 160

interface DraftDayEntry {
  week: number
  day: number
  name: string
  actions: TrainingAction[]
}

interface DraftPlanState {
  id?: number
  syncId?: string
  name: string
  totalWeeks: number
  daysPerWeek: number
  archived: boolean
  completedWeeks: number[]
  days: Record<string, DraftDayEntry>
}

function dayMapKey(week: number, day: number): string {
  return `${week}-${day}`
}

function foldStorageKey(routine: Routine, week: number): string {
  const id = routine.syncId || String(routine.id)
  return `yours_plan_week_fold_${id}_${week}`
}

function loadFoldedWeeks(routine: Routine): number[] {
  const collapsed: number[] = []
  try {
    for (let w = 1; w <= routine.totalWeeks; w++) {
      const val = Storage.get<boolean>(foldStorageKey(routine, w))
      if (val === true) collapsed.push(w)
    }
  } catch {
    // ignore storage errors in restricted environments
  }
  return collapsed
}

function saveFoldedWeek(routine: Routine, week: number, collapsed: boolean): void {
  try {
    Storage.set(foldStorageKey(routine, week), collapsed)
  } catch {
    // ignore storage errors
  }
}

function formatWeightShort(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return ""
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

function softAccentBg(palette: YoursPalette): Color {
  return palette.brightness === "light" ? "rgba(216, 111, 50, 0.14)" : "rgba(232, 121, 58, 0.16)"
}

function softMutedBg(palette: YoursPalette): Color {
  return palette.brightness === "light" ? "rgba(0, 0, 0, 0.06)" : "rgba(255, 255, 255, 0.08)"
}

function modalScrimBg(palette: YoursPalette): Color {
  return palette.brightness === "light" ? "rgba(0, 0, 0, 0.28)" : "rgba(0, 0, 0, 0.56)"
}

function CardBorderOverlay({
  radius,
  color,
  lineWidth = 1,
}: {
  radius: number
  color: Color
  lineWidth?: number
}) {
  return (
    <RoundedRectangle
      cornerRadius={radius}
      style="continuous"
      fill="clear"
      stroke={{ shapeStyle: color, strokeStyle: { lineWidth } }}
      allowsHitTesting={false}
    />
  )
}

function SwipeActionsPlanCard({
  routine,
  subtitle,
  palette,
  locale,
  onOpen,
  onEdit,
  onToggleArchive,
  onRequestDelete,
}: {
  routine: Routine & { scheduledDays?: number }
  subtitle: string
  palette: YoursPalette
  locale: AppLocale
  onOpen: () => void
  onEdit: () => void
  onToggleArchive: () => void
  onRequestDelete: () => void
}) {
  const [slideX, setSlideX] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [startOffset, setStartOffset] = useState(0)

  function closeSwipe() {
    setSlideX(0)
    setRevealed(false)
    setStartOffset(0)
  }

  return (
    <ZStack
      alignment="trailing"
      frame={{ maxWidth: "infinity", minHeight: 110 }}
      clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
    >
      {/* Revealed trailing Edit/Delete action strip */}
      <HStack spacing={0} frame={{ width: SWIPE_ACTION_WIDTH, minHeight: 110 }}>
        <Button
          action={() => {
            closeSwipe()
            onEdit()
          }}
          buttonStyle="plain"
          frame={{ width: SWIPE_ACTION_WIDTH / 2, maxHeight: "infinity" }}
        >
          <VStack
            spacing={4}
            frame={{ width: SWIPE_ACTION_WIDTH / 2, minHeight: 110 }}
            background={palette.accent}
          >
            <Image systemName="pencil" font={18} fontWeight="semibold" foregroundStyle="#FFFFFF" />
            <Text font={12} fontWeight="bold" foregroundStyle="#FFFFFF">
              {t(locale, "commonEdit")}
            </Text>
          </VStack>
        </Button>
        <Button
          action={() => {
            closeSwipe()
            onRequestDelete()
          }}
          buttonStyle="plain"
          frame={{ width: SWIPE_ACTION_WIDTH / 2, maxHeight: "infinity" }}
        >
          <VStack
            spacing={4}
            frame={{ width: SWIPE_ACTION_WIDTH / 2, minHeight: 110 }}
            background={palette.danger}
          >
            <Image systemName="trash" font={18} fontWeight="semibold" foregroundStyle="#FFFFFF" />
            <Text font={12} fontWeight="bold" foregroundStyle="#FFFFFF">
              {t(locale, "commonDelete")}
            </Text>
          </VStack>
        </Button>
      </HStack>

      {/* Foreground plan card */}
      <HStack
        alignment="center"
        spacing={12}
        padding={16}
        frame={{ maxWidth: "infinity", minHeight: 110, alignment: "leading" }}
        background={cardSurface(palette)}
        clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
        overlay={<CardBorderOverlay radius={24} color={palette.border} />}
        offset={{ x: slideX, y: 0 }}
        animation={
          revealed || slideX === 0
            ? { animation: Animation.smooth({ duration: 0.18 }), value: slideX }
            : undefined
        }
        onTapGesture={() => {
          if (revealed) {
            closeSwipe()
          } else {
            onOpen()
          }
        }}
        gesture={DragGesture({ minDistance: 12 })
          .onChanged((val) => {
            const dx = val.translation.width
            const dy = val.translation.height
            if (Math.abs(dx) < Math.abs(dy) && !revealed) return
            const next = Math.max(-SWIPE_ACTION_WIDTH, Math.min(0, startOffset + dx))
            setSlideX(next)
          })
          .onEnded((val) => {
            const nextRaw = Math.max(
              -SWIPE_ACTION_WIDTH,
              Math.min(0, startOffset + val.translation.width),
            )
            const shouldReveal = nextRaw < -SWIPE_ACTION_WIDTH * 0.45
            setRevealed(shouldReveal)
            setSlideX(shouldReveal ? -SWIPE_ACTION_WIDTH : 0)
            setStartOffset(shouldReveal ? -SWIPE_ACTION_WIDTH : 0)
          })}
      >
        <VStack
          alignment="leading"
          spacing={4}
          frame={{ maxWidth: "infinity", alignment: "leading" }}
        >
          <Text
            font={18}
            fontWeight="heavy"
            lineLimit={2}
            foregroundStyle={palette.fg}
          >
            {routine.name}
          </Text>
          <Text
            font={13}
            lineLimit={2}
            foregroundStyle={palette.muted}
          >
            {subtitle}
          </Text>
        </VStack>

        <Menu
          label={
            <ZStack frame={{ width: 32, height: 32 }}>
              <Image systemName="ellipsis" font={17} foregroundStyle={palette.muted} />
            </ZStack>
          }
        >
          <Button
            title={t(locale, "commonEdit")}
            action={() => {
              closeSwipe()
              onEdit()
            }}
          />
          <Button
            title={routine.archived ? t(locale, "planRestoreActive") : t(locale, "planArchive")}
            action={() => {
              closeSwipe()
              onToggleArchive()
            }}
          />
          <Button
            title={t(locale, "commonDelete")}
            role="destructive"
            action={() => {
              closeSwipe()
              onRequestDelete()
            }}
          />
        </Menu>
      </HStack>
    </ZStack>
  )
}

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
  const [editingPlan, setEditingPlan] = useState<DraftPlanState | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Routine | null>(null)
  const [errorText, setErrorText] = useState<string | null>(null)

  const visibleRoutines = routines.filter((r) => (filter === "archived" ? r.archived : !r.archived))

  async function openPlanEditor(source?: Routine) {
    try {
      if (!source) {
        setEditingPlan({
          name: t(locale, "planNewName"),
          totalWeeks: 4,
          daysPerWeek: 4,
          archived: false,
          completedWeeks: [],
          days: {},
        })
        return
      }
      const existingDays = await repo.listDaysForRoutine(source.id)
      const days: Record<string, DraftDayEntry> = {}
      for (const d of existingDays) {
        days[dayMapKey(d.week, d.day)] = {
          week: d.week,
          day: d.day,
          name: d.name,
          actions: d.actions.map((a) => ({ ...a })),
        }
      }
      setEditingPlan({
        id: source.id,
        syncId: source.syncId,
        name: source.name,
        totalWeeks: source.totalWeeks,
        daysPerWeek: source.daysPerWeek,
        archived: source.archived,
        completedWeeks: [...source.completedWeeks],
        days,
      })
    } catch (err) {
      setErrorText(t(locale, "planLocalSaveFailed", { error: err instanceof Error ? err.message : String(err) }))
    }
  }

  if (editingPlan) {
    return (
      <PlanEditView
        initial={editingPlan}
        saveError={errorText}
        exercises={exercises}
        locale={locale}
        palette={palette}
        onCancel={() => setEditingPlan(null)}
        onSave={async (draft) => {
          setErrorText(null)
          try {
            const payloadDays = Object.values(draft.days).map((d) => ({
              week: d.week,
              day: d.day,
              name: d.name,
              actions: d.actions,
            }))
            await repo.saveRoutine({
              id: draft.id,
              syncId: draft.syncId,
              name: draft.name.trim() || t(locale, "planNewName"),
              totalWeeks: draft.totalWeeks,
              daysPerWeek: draft.daysPerWeek,
              archived: draft.archived,
              completedWeeks: draft.completedWeeks,
              days: payloadDays,
            })
            setEditingPlan(null)
            setErrorText(null)
            await onChanged()
          } catch (err) {
            setErrorText(
              t(locale, "planLocalSaveFailed", { error: err instanceof Error ? err.message : String(err) }),
            )
          }
        }}
      />
    )
  }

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
    <ZStack frame={{ maxWidth: "infinity", maxHeight: "infinity" }} background={palette.bg}>
      <PageScroll palette={palette}>
        <VStack
          alignment="leading"
          spacing={0}
          padding={{
            horizontal: LAYOUT.pageInset,
            top: 12,
            bottom: 28,
          }}
        >
          {/* YoursPageHeader */}
          <HStack padding={{ bottom: 14 }} frame={{ maxWidth: "infinity" }}>
            <Text font={28} fontWeight="heavy" foregroundStyle={palette.fg}>
              {t(locale, "planTitle")}
            </Text>
            <Spacer />
            <Button
              action={() => {
                HapticFeedback.selection()
                void openPlanEditor()
              }}
              buttonStyle="plain"
            >
              <Text font={15} fontWeight="bold" foregroundStyle={palette.accent}>
                {t(locale, "planCreate")}
              </Text>
            </Button>
          </HStack>

          {/* Segmented filter */}
          <VStack padding={{ bottom: 16 }} frame={{ maxWidth: "infinity" }}>
            <YoursGlassTabs
              options={[
                { value: "active", label: t(locale, "planActive") },
                { value: "archived", label: t(locale, "planArchived") },
              ]}
              selected={filter}
              onSelect={(v) => setFilter(v)}
            />
          </VStack>

          {errorText ? (
            <VStack padding={{ bottom: 14 }} frame={{ maxWidth: "infinity" }}>
              <VStack
                alignment="leading"
                padding={14}
                frame={{ maxWidth: "infinity", alignment: "leading" }}
                background={palette.dangerSoft}
                clipShape={{ type: "rect", cornerRadius: 16, style: "continuous" }}
                overlay={<CardBorderOverlay radius={16} color={palette.border} />}
              >
                <Text font={13} foregroundStyle={palette.danger}>
                  {errorText}
                </Text>
              </VStack>
            </VStack>
          ) : null}

          {visibleRoutines.length === 0 ? (
            <VStack
              spacing={10}
              padding={18}
              frame={{ maxWidth: "infinity" }}
              background={palette.panel}
              clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
              overlay={<CardBorderOverlay radius={24} color={palette.border} />}
            >
              <ZStack
                frame={{ width: 42, height: 42 }}
                background={softMutedBg(palette)}
                clipShape={{ type: "rect", cornerRadius: 14, style: "continuous" }}
              >
                <Image systemName="calendar" font={19} foregroundStyle={palette.muted} />
              </ZStack>
              <Text font={14} foregroundStyle={palette.muted}>
                {filter === "archived" ? t(locale, "planNoArchived") : t(locale, "planNoActive")}
              </Text>
              {filter === "active" ? (
                <Button
                  action={() => void openPlanEditor()}
                  buttonStyle="plain"
                  padding={{ top: 4 }}
                >
                  <Text font={15} fontWeight="bold" foregroundStyle={palette.accent}>
                    {t(locale, "planCreate")}
                  </Text>
                </Button>
              ) : null}
            </VStack>
          ) : (
            <VStack spacing={12} frame={{ maxWidth: "infinity" }}>
              {visibleRoutines.map((routine) => {
                const summary = t(locale, "planSummary", {
                  weeks: routine.totalWeeks,
                  days: routine.daysPerWeek,
                })
                const subtitle =
                  routine.scheduledDays > 0
                    ? t(locale, "planScheduledDays", { summary, count: routine.scheduledDays })
                    : summary
                return (
                  <SwipeActionsPlanCard
                    key={routine.id}
                    routine={routine}
                    subtitle={subtitle}
                    palette={palette}
                    locale={locale}
                    onOpen={() => setSelectedRoutine(routine)}
                    onEdit={() => void openPlanEditor(routine)}
                    onToggleArchive={async () => {
                      try {
                        await repo.setRoutineArchived(routine.id, !routine.archived)
                        await onChanged()
                      } catch (err) {
                        setErrorText(
                          t(locale, "planLocalSaveFailed", {
                            error: err instanceof Error ? err.message : String(err),
                          }),
                        )
                      }
                    }}
                    onRequestDelete={() => setPendingDelete(routine)}
                  />
                )
              })}
            </VStack>
          )}
        </VStack>
      </PageScroll>

      {/* Delete confirmation dialog */}
      {pendingDelete ? (
        <ZStack
          frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
          background={modalScrimBg(palette)}
          onTapGesture={() => setPendingDelete(null)}
        >
          <VStack
            alignment="leading"
            spacing={14}
            padding={22}
            frame={{ maxWidth: 340, alignment: "leading" }}
            background={palette.elevated}
            clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
            overlay={<CardBorderOverlay radius={24} color={palette.border} />}
            shadow={{ color: "rgba(0,0,0,0.22)", radius: 24, y: 12 }}
            onTapGesture={() => {}}
          >
            <Text font={19} fontWeight="heavy" foregroundStyle={palette.fg}>
              {t(locale, "planDeleteTitle")}
            </Text>
            <Text font={14} foregroundStyle={palette.muted}>
              {t(locale, "planDeleteMessage", { name: pendingDelete.name })}
            </Text>
            <HStack spacing={12} frame={{ maxWidth: "infinity" }} padding={{ top: 4 }}>
              <Spacer />
              <Button action={() => setPendingDelete(null)} buttonStyle="plain">
                <Text
                  font={15}
                  fontWeight="semibold"
                  foregroundStyle={palette.muted}
                  padding={{ horizontal: 12, vertical: 8 }}
                >
                  {t(locale, "commonCancel")}
                </Text>
              </Button>
              <Button
                action={async () => {
                  const target = pendingDelete
                  setPendingDelete(null)
                  try {
                    await repo.deleteRoutine(target.id)
                    await onChanged()
                  } catch (err) {
                    setErrorText(
                      t(locale, "planLocalSaveFailed", {
                        error: err instanceof Error ? err.message : String(err),
                      }),
                    )
                  }
                }}
                buttonStyle="plain"
              >
                <Text
                  font={15}
                  fontWeight="bold"
                  foregroundStyle={palette.danger}
                  padding={{ horizontal: 12, vertical: 8 }}
                >
                  {t(locale, "commonDelete")}
                </Text>
              </Button>
            </HStack>
          </VStack>
        </ZStack>
      ) : null}
    </ZStack>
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
  const [collapsedWeeks, setCollapsedWeeks] = useState<number[]>(() => loadFoldedWeeks(routine))
  const [editingDay, setEditingDay] = useState<{
    week: number
    day: number
    existing?: TrainingDay
  } | null>(null)
  const [pendingArchivedDay, setPendingArchivedDay] = useState<TrainingDay | null>(null)
  const [errorText, setErrorText] = useState<string | null>(null)

  async function refreshDays() {
    const list = await repo.listDaysForRoutine(routine.id)
    setDays(list)
  }

  useEffect(() => {
    setCollapsedWeeks(loadFoldedWeeks(routine))
    void refreshDays()
  }, [routine.id])

  function toggleWeekFold(week: number) {
    HapticFeedback.selection()
    setCollapsedWeeks((prev) => {
      const nextCollapsed = !prev.includes(week)
      saveFoldedWeek(routine, week, nextCollapsed)
      return nextCollapsed ? [...prev, week] : prev.filter((w) => w !== week)
    })
  }

  if (editingDay) {
    return (
      <DayEditView
        week={editingDay.week}
        day={editingDay.day}
        initialName={editingDay.existing?.name || `D${editingDay.day}`}
        saveError={errorText}
        initialActions={editingDay.existing?.actions ?? []}
        exercises={exercises}
        locale={locale}
        palette={palette}
        onCancel={() => setEditingDay(null)}
        onSave={async (dayName, dayActions) => {
          setErrorText(null)
          try {
            await repo.saveTrainingDay(
              routine.id,
              editingDay.week,
              editingDay.day,
              dayName,
              dayActions,
            )
            setEditingDay(null)
            setErrorText(null)
            await refreshDays()
            await onChanged()
          } catch (err) {
            setErrorText(
              t(locale, "planLocalSaveFailed", {
                error: err instanceof Error ? err.message : String(err),
              }),
            )
          }
        }}
      />
    )
  }

  const scheduledDays = days.filter((d) => d.actions.length > 0).length
  const summary = t(locale, "planSummary", {
    weeks: routine.totalWeeks,
    days: routine.daysPerWeek,
  })
  const weeks = Array.from({ length: routine.totalWeeks }, (_, i) => i + 1)

  return (
    <ZStack frame={{ maxWidth: "infinity", maxHeight: "infinity" }} background={palette.bg}>
      <VStack
        spacing={0}
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        background={palette.bg}
      >
        {/* Top bar matching YoursPageScaffold(title: planDaySelection) */}
        <HStack
          padding={{ horizontal: LAYOUT.pageInset, vertical: 12 }}
          frame={{ maxWidth: "infinity" }}
          background={palette.bg}
        >
          <Button action={onBack} buttonStyle="plain">
            <ZStack frame={{ width: 28, height: 28, alignment: "leading" }}>
              <Image
                systemName="chevron.left"
                font={18}
                fontWeight="semibold"
                foregroundStyle={palette.fg}
              />
            </ZStack>
          </Button>
          <Spacer />
          <Text font={17} fontWeight="bold" foregroundStyle={palette.fg}>
            {t(locale, "planDaySelection")}
          </Text>
          <Spacer />
          <ZStack frame={{ width: 28, height: 28 }} />
        </HStack>

        <PageScroll palette={palette}>
          <VStack
            alignment="leading"
            spacing={0}
            padding={{
              horizontal: LAYOUT.pageInset,
              top: 12,
              bottom: 28,
            }}
          >
            {/* Summary card */}
            <VStack
              alignment="leading"
              spacing={6}
              padding={18}
              frame={{ maxWidth: "infinity", alignment: "leading" }}
              background={cardSurface(palette)}
              clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
              overlay={<CardBorderOverlay radius={24} color={palette.border} />}
            >
              <Text font={24} fontWeight="heavy" foregroundStyle={palette.fg}>
                {routine.name}
              </Text>
              <Text font={14} foregroundStyle={palette.muted}>
                {t(locale, "planScheduledDays", { summary, count: scheduledDays })}
              </Text>
            </VStack>

            {errorText ? (
              <VStack
                alignment="leading"
                padding={{ horizontal: 14, vertical: 10 }}
                frame={{ maxWidth: "infinity", alignment: "leading" }}
                background={palette.dangerSoft}
                clipShape={{ type: "rect", cornerRadius: 14, style: "continuous" }}
              >
                <Text font={13} foregroundStyle={palette.danger}>
                  {errorText}
                </Text>
              </VStack>
            ) : null}

            {/* Week accordion cards */}
            <VStack spacing={12} padding={{ top: 14 }} frame={{ maxWidth: "infinity" }}>
              {weeks.map((week) => {
                const isCompleted = routine.completedWeeks.includes(week)
                const isCollapsed = collapsedWeeks.includes(week)
                return (
                  <VStack
                    key={week}
                    alignment="leading"
                    spacing={0}
                    padding={14}
                    frame={{ maxWidth: "infinity", alignment: "leading" }}
                    background={cardSurface(palette)}
                    clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
                    overlay={<CardBorderOverlay radius={24} color={palette.border} />}
                  >
                    {/* Week Header */}
                    <HStack spacing={0} frame={{ maxWidth: "infinity" }}>
                      <Button buttonStyle="plain" action={() => toggleWeekFold(week)}>
                        <HStack frame={{ maxWidth: "infinity", minHeight: 44 }} contentShape="rect">
                          <Text font={17} fontWeight="heavy" foregroundStyle={palette.fg}>
                            {t(locale, "planWeek", { week })}
                          </Text>
                          <Spacer />
                        </HStack>
                      </Button>
                      <Button
                        action={async () => {
                          HapticFeedback.selection()
                          try {
                            await repo.toggleRoutineWeekCompleted(routine.id, week)
                            await onChanged()
                          } catch (err) {
                            setErrorText(
                              t(locale, "planLocalSaveFailed", {
                                error: err instanceof Error ? err.message : String(err),
                              }),
                            )
                          }
                        }}
                        buttonStyle="plain"
                      >
                        <ZStack frame={{ width: 44, height: 44 }} contentShape="rect">
                          <Image
                            systemName={isCompleted ? "checkmark.circle.fill" : "circle"}
                            font={21}
                            foregroundStyle={isCompleted ? palette.success : palette.muted}
                          />
                        </ZStack>
                      </Button>
                      <Button buttonStyle="plain" action={() => toggleWeekFold(week)}>
                        <Image
                          systemName={isCollapsed ? "chevron.down" : "chevron.up"}
                          font={14}
                          fontWeight="semibold"
                          foregroundStyle={palette.muted}
                          frame={{ width: 36, height: 44 }}
                          contentShape="rect"
                        />
                      </Button>
                    </HStack>

                    {/* Day tiles */}
                    {!isCollapsed ? (
                      <VStack spacing={8} padding={{ top: 10 }} frame={{ maxWidth: "infinity" }}>
                        {Array.from({ length: routine.daysPerWeek }, (_, di) => di + 1).map(
                          (dayNum) => {
                            const found = days.find((d) => d.week === week && d.day === dayNum)
                            const hasActions = Boolean(found && found.actions.length > 0)
                            const dayTitle = found?.name || `D${dayNum}`
                            const preview = hasActions
                              ? found!.actions
                                  .slice(0, 3)
                                  .map((a) => exerciseLabel(a.exerciseName, locale))
                                  .join(" · ")
                              : t(locale, "planNoActions")

                            return (
                              <HStack
                                key={`${week}-${dayNum}`}
                                alignment="center"
                                spacing={12}
                                padding={14}
                                frame={{ maxWidth: "infinity", alignment: "leading" }}
                                background={palette.panel}
                                clipShape={{ type: "rect", cornerRadius: 18, style: "continuous" }}
                                overlay={<CardBorderOverlay radius={18} color={palette.border} />}
                              >
                                <HStack
                                  alignment="center"
                                  spacing={12}
                                  frame={{ maxWidth: "infinity", alignment: "leading" }}
                                  onTapGesture={() =>
                                    setEditingDay({ week, day: dayNum, existing: found })
                                  }
                                >
                                  {/* D# badge */}
                                  <ZStack
                                    frame={{ width: 44, height: 44 }}
                                    background={
                                      hasActions ? softAccentBg(palette) : softMutedBg(palette)
                                    }
                                    clipShape={{
                                      type: "rect",
                                      cornerRadius: 14,
                                      style: "continuous",
                                    }}
                                  >
                                    <Text
                                      font={14}
                                      fontWeight="heavy"
                                      foregroundStyle={hasActions ? palette.accent : palette.muted}
                                    >
                                      {`D${dayNum}`}
                                    </Text>
                                  </ZStack>

                                  <VStack
                                    alignment="leading"
                                    spacing={3}
                                    frame={{ maxWidth: "infinity", alignment: "leading" }}
                                  >
                                    <Text
                                      font={16}
                                      fontWeight="heavy"
                                      lineLimit={1}
                                      foregroundStyle={palette.fg}
                                    >
                                      {dayTitle}
                                    </Text>
                                    <Text
                                      font={13}
                                      lineLimit={1}
                                      foregroundStyle={palette.muted}
                                    >
                                      {preview}
                                    </Text>
                                  </VStack>
                                </HStack>

                                {hasActions ? (
                                  <Button
                                    action={async () => {
                                      HapticFeedback.lightImpact()
                                      if (routine.archived) {
                                        setPendingArchivedDay(found!)
                                        return
                                      }
                                      await onStartDay(routine.id, found!.id)
                                    }}
                                    buttonStyle="plain"
                                  >
                                    <ZStack frame={{ width: 44, height: 44 }}>
                                      <Circle fill={palette.accent} frame={{ width: 32, height: 32 }} />
                                      <Image
                                        systemName="play.fill"
                                        font={13}
                                        foregroundStyle="#FFFFFF"
                                        offset={{ x: 1, y: 0 }}
                                      />
                                    </ZStack>
                                  </Button>
                                ) : (
                                  <Button
                                    action={() =>
                                      setEditingDay({ week, day: dayNum, existing: found })
                                    }
                                    buttonStyle="plain"
                                  >
                                    <ZStack frame={{ width: 44, height: 44 }}>
                                      <Image
                                        systemName="plus.circle"
                                        font={24}
                                        foregroundStyle={palette.muted}
                                      />
                                    </ZStack>
                                  </Button>
                                )}
                              </HStack>
                            )
                          },
                        )}
                      </VStack>
                    ) : null}
                  </VStack>
                )
              })}
            </VStack>
          </VStack>
        </PageScroll>
      </VStack>

      {/* Restore archived plan dialog */}
      {pendingArchivedDay ? (
        <ZStack
          frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
          background={modalScrimBg(palette)}
          onTapGesture={() => setPendingArchivedDay(null)}
        >
          <VStack
            alignment="leading"
            spacing={14}
            padding={22}
            frame={{ maxWidth: 340, alignment: "leading" }}
            background={palette.elevated}
            clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
            overlay={<CardBorderOverlay radius={24} color={palette.border} />}
            shadow={{ color: "rgba(0,0,0,0.22)", radius: 24, y: 12 }}
            onTapGesture={() => {}}
          >
            <Text font={19} fontWeight="heavy" foregroundStyle={palette.fg}>
              {t(locale, "planRestoreArchivedTitle")}
            </Text>
            <Text font={14} foregroundStyle={palette.muted}>
              {t(locale, "planRestoreArchivedMessage")}
            </Text>
            <HStack spacing={12} frame={{ maxWidth: "infinity" }} padding={{ top: 4 }}>
              <Spacer />
              <Button action={() => setPendingArchivedDay(null)} buttonStyle="plain">
                <Text
                  font={15}
                  fontWeight="semibold"
                  foregroundStyle={palette.muted}
                  padding={{ horizontal: 12, vertical: 8 }}
                >
                  {t(locale, "commonCancel")}
                </Text>
              </Button>
              <Button
                action={async () => {
                  const target = pendingArchivedDay
                  setPendingArchivedDay(null)
                  await repo.setRoutineArchived(routine.id, false)
                  await onChanged()
                  await onStartDay(routine.id, target.id)
                }}
                buttonStyle="plain"
              >
                <Text
                  font={15}
                  fontWeight="bold"
                  foregroundStyle={palette.accent}
                  padding={{ horizontal: 12, vertical: 8 }}
                >
                  {t(locale, "planRestoreActive")}
                </Text>
              </Button>
            </HStack>
          </VStack>
        </ZStack>
      ) : null}
    </ZStack>
  )
}

function PlanEditView({
  saveError,
  initial,
  exercises,
  locale,
  palette,
  onCancel,
  onSave,
}: {
  saveError: string | null
  initial: DraftPlanState
  exercises: CustomExercise[]
  locale: AppLocale
  palette: YoursPalette
  onCancel: () => void
  onSave: (draft: DraftPlanState) => Promise<void>
}) {
  const [name, setName] = useState(initial.name)
  const [weeksText, setWeeksText] = useState(String(initial.totalWeeks))
  const [daysText, setDaysText] = useState(String(initial.daysPerWeek))
  const [totalWeeks, setTotalWeeks] = useState(initial.totalWeeks)
  const [daysPerWeek, setDaysPerWeek] = useState(initial.daysPerWeek)
  const [days, setDays] = useState<Record<string, DraftDayEntry>>(initial.days)
  const [expandedWeeks, setExpandedWeeks] = useState<number[]>(() =>
    Array.from({ length: initial.totalWeeks }, (_, i) => i + 1),
  )
  const [editingDay, setEditingDay] = useState<{ week: number; day: number } | null>(null)
  const [saving, setSaving] = useState(false)

  if (editingDay) {
    const k = dayMapKey(editingDay.week, editingDay.day)
    const existing = days[k]
    return (
      <DayEditView
        week={editingDay.week}
        day={editingDay.day}
        initialName={existing?.name || `D${editingDay.day}`}
        initialActions={existing?.actions ?? []}
        exercises={exercises}
        locale={locale}
        palette={palette}
        onCancel={() => setEditingDay(null)}
        onSave={async (dayName, dayActions) => {
          setDays((prev) => ({
            ...prev,
            [k]: {
              week: editingDay.week,
              day: editingDay.day,
              name: dayName,
              actions: dayActions,
            },
          }))
          setEditingDay(null)
        }}
      />
    )
  }

  return (
    <VStack
      spacing={0}
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      background={palette.bg}
    >
      {/* Modal header matching YoursPageScaffold(isModal: true) */}
      <HStack
        padding={{ horizontal: LAYOUT.pageInset, vertical: 12 }}
        frame={{ maxWidth: "infinity" }}
        background={palette.bg}
      >
        <Button action={onCancel} buttonStyle="plain">
          <ZStack frame={{ width: 32, height: 32, alignment: "leading" }}>
            <Image
              systemName="xmark"
              font={17}
              fontWeight="semibold"
              foregroundStyle={palette.fg}
            />
          </ZStack>
        </Button>
        <Spacer />
        <Text font={17} fontWeight="bold" foregroundStyle={palette.fg}>
          {t(locale, "planEditTitle")}
        </Text>
        <Spacer />
        <Button
          disabled={saving}
          action={async () => {
            if (saving) return
            setSaving(true)
            try {
              await onSave({
                ...initial,
                name,
                totalWeeks,
                daysPerWeek,
                days,
              })
            } finally {
              setSaving(false)
            }
          }}
          buttonStyle="plain"
        >
          <Text font={15} fontWeight="bold" foregroundStyle={saving ? palette.muted : palette.accent}>
            {t(locale, "commonSave")}
          </Text>
        </Button>
      </HStack>
      {saveError ? <Text font={13} foregroundStyle={palette.danger}>{saveError}</Text> : null}

      <PageScroll palette={palette}>
        <VStack
          alignment="leading"
          spacing={14}
          padding={{
            horizontal: LAYOUT.pageInset,
            top: 8,
            bottom: 28,
          }}
        >
          {/* Plan Name field */}
          <VStack
            alignment="leading"
            spacing={6}
            frame={{ maxWidth: "infinity", alignment: "leading" }}
          >
            <Text font={12} fontWeight="bold" foregroundStyle={palette.muted}>
              {t(locale, "planName")}
            </Text>
            <TextField
              title={t(locale, "planName")}
              prompt={t(locale, "planNewName")}
              value={name}
              onChanged={setName}
              font={15}
              foregroundStyle={palette.fg}
              padding={{ horizontal: 14, vertical: 12 }}
              background={cardSurface(palette)}
              clipShape={{ type: "rect", cornerRadius: 16, style: "continuous" }}
              overlay={<CardBorderOverlay radius={16} color={palette.border} />}
            />
          </VStack>

          {/* 2-column Cycle & Days per week */}
          <HStack spacing={12} frame={{ maxWidth: "infinity" }}>
            <VStack
              alignment="leading"
              spacing={6}
              frame={{ maxWidth: "infinity", alignment: "leading" }}
            >
              <Text font={12} fontWeight="bold" foregroundStyle={palette.muted}>
                {t(locale, "planCycle")}
              </Text>
              <HStack
                spacing={6}
                padding={{ horizontal: 14, vertical: 11 }}
                frame={{ maxWidth: "infinity" }}
                background={cardSurface(palette)}
                clipShape={{ type: "rect", cornerRadius: 16, style: "continuous" }}
                overlay={<CardBorderOverlay radius={16} color={palette.border} />}
              >
                <TextField
                  title={t(locale, "planCycle")}
                  prompt="4"
                  value={weeksText}
                  onChanged={(v) => {
                    setWeeksText(v)
                    const parsed = parseInt(v, 10)
                    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 12) {
                      setTotalWeeks(parsed)
                      setExpandedWeeks((prev) => {
                        const next = new Set(prev)
                        for (let w = 1; w <= parsed; w++) {
                          if (w > totalWeeks) next.add(w)
                        }
                        return [...next]
                      })
                    }
                  }}
                  keyboardType="numberPad"
                  font={15}
                  fontWeight="bold"
                  monospacedDigit={true}
                  frame={{ width: 42 }}
                />
                <Text font={13} foregroundStyle={palette.muted} lineLimit={1}>
                  {t(locale, "planWeeksSuffix")}
                </Text>
                <Spacer />
              </HStack>
            </VStack>

            <VStack
              alignment="leading"
              spacing={6}
              frame={{ maxWidth: "infinity", alignment: "leading" }}
            >
              <Text font={12} fontWeight="bold" foregroundStyle={palette.muted}>
                {t(locale, "planDaysPerWeek")}
              </Text>
              <HStack
                spacing={6}
                padding={{ horizontal: 14, vertical: 11 }}
                frame={{ maxWidth: "infinity" }}
                background={cardSurface(palette)}
                clipShape={{ type: "rect", cornerRadius: 16, style: "continuous" }}
                overlay={<CardBorderOverlay radius={16} color={palette.border} />}
              >
                <TextField
                  title={t(locale, "planDaysPerWeek")}
                  prompt="4"
                  value={daysText}
                  onChanged={(v) => {
                    setDaysText(v)
                    const parsed = parseInt(v, 10)
                    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 7) {
                      setDaysPerWeek(parsed)
                    }
                  }}
                  keyboardType="numberPad"
                  font={15}
                  fontWeight="bold"
                  monospacedDigit={true}
                  frame={{ width: 42 }}
                />
                <Text font={13} foregroundStyle={palette.muted} lineLimit={1}>
                  {t(locale, "planDaysSuffix")}
                </Text>
                <Spacer />
              </HStack>
            </VStack>
          </HStack>

          {/* Section header */}
          <Text
            font={12}
            fontWeight="heavy"
            foregroundStyle={palette.muted}
            padding={{ top: 6 }}
          >
            {t(locale, "planArrangement")}
          </Text>

          {/* Editable Week Blocks with 2-column grid */}
          {Array.from({ length: totalWeeks }, (_, wi) => wi + 1).map((week) => {
            const expanded = expandedWeeks.includes(week)
            return (
              <VStack
                key={week}
                alignment="leading"
                spacing={0}
                frame={{ maxWidth: "infinity", alignment: "leading" }}
                background={palette.panel}
                clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
                overlay={<CardBorderOverlay radius={24} color={palette.border} />}
              >
                <HStack
                  spacing={8}
                  padding={14}
                  frame={{ maxWidth: "infinity" }}
                  onTapGesture={() =>
                    setExpandedWeeks((prev) =>
                      prev.includes(week) ? prev.filter((w) => w !== week) : [...prev, week],
                    )
                  }
                >
                  <Text font={16} fontWeight="heavy" foregroundStyle={palette.fg}>
                    {t(locale, "planWeek", { week })}
                  </Text>
                  <Spacer />
                  <Text font={12} fontWeight="bold" foregroundStyle={palette.muted}>
                    {`D1–D${daysPerWeek}`}
                  </Text>
                  <Image
                    systemName={expanded ? "chevron.up" : "chevron.down"}
                    font={14}
                    fontWeight="semibold"
                    foregroundStyle={palette.muted}
                  />
                </HStack>

                {expanded ? (
                  <VStack spacing={0} frame={{ maxWidth: "infinity" }}>
                    <RoundedRectangle
                      cornerRadius={0}
                      fill={palette.border}
                      frame={{ maxWidth: "infinity", height: 1 }}
                    />
                    <LazyVGrid
                      columns={EDIT_GRID_COLUMNS}
                      spacing={10}
                      padding={12}
                      frame={{ maxWidth: "infinity" }}
                    >
                      {Array.from({ length: daysPerWeek }, (_, di) => di + 1).map((dayNum) => {
                        const td = days[dayMapKey(week, dayNum)]
                        const preview =
                          td && td.actions.length > 0
                            ? td.actions
                                .slice(0, 2)
                                .map((a) => exerciseLabel(a.exerciseName, locale))
                                .join("、")
                            : "—"
                        return (
                          <VStack
                            key={`${week}-${dayNum}`}
                            alignment="leading"
                            spacing={3}
                            padding={12}
                            frame={{ maxWidth: "infinity", minHeight: 82, alignment: "topLeading" }}
                            background={cardSurface(palette)}
                            clipShape={{ type: "rect", cornerRadius: 18, style: "continuous" }}
                            overlay={<CardBorderOverlay radius={18} color={palette.border} />}
                            onTapGesture={() => setEditingDay({ week, day: dayNum })}
                          >
                            <Text font={12} fontWeight="heavy" foregroundStyle={palette.accent}>
                              {`D${dayNum}`}
                            </Text>
                            <Text
                              font={14}
                              fontWeight="bold"
                              lineLimit={2}
                              foregroundStyle={palette.fg}
                            >
                              {td?.name || `D${dayNum}`}
                            </Text>
                            <Text font={12} lineLimit={2} foregroundStyle={palette.muted}>
                              {preview}
                            </Text>
                          </VStack>
                        )
                      })}
                    </LazyVGrid>
                  </VStack>
                ) : null}
              </VStack>
            )
          })}
        </VStack>
      </PageScroll>
    </VStack>
  )
}

function DayEditView({
  saveError,
  week,
  day,
  initialName,
  initialActions,
  exercises,
  locale,
  palette,
  onCancel,
  onSave,
}: {
  week: number
  day: number
  initialName: string
  saveError?: string | null
  initialActions: TrainingAction[]
  exercises: CustomExercise[]
  locale: AppLocale
  palette: YoursPalette
  onCancel: () => void
  onSave: (name: string, actions: TrainingAction[]) => Promise<void>
}) {
  const [name, setName] = useState(initialName)
  const [actions, setActions] = useState<TrainingAction[]>(
    initialActions.map((a) => ({ ...a })),
  )
  const [picking, setPicking] = useState(false)
  const [saving, setSaving] = useState(false)

  if (picking) {
    return (
      <ExercisePickerView
        title={t(locale, "planAddExercise")}
        exercises={exercises}
        locale={locale}
        palette={palette}
        selectedBlocks={selectedExerciseBlocks(actions, exercises)}
        selectedCount={actions.length}
        onCancel={() => setPicking(false)}
        onToggle={(ex) => {
          const name = ex.chineseName || ex.englishName
          setActions((prev) => {
            const index = selectedExerciseBlocks(prev, exercises).get(ex.id)
            if (index != null) return prev.filter((_, i) => i !== index)
            return [
              ...prev,
              {
                exerciseName: name,
                exerciseId: ex.id,
                exerciseSyncId: ex.syncId,
                targetSets: 3,
                targetReps: 10,
                targetWeight: null,
                targetDurationSeconds: null,
                restSeconds: 90,
                recordMode: "standard",
                note: "",
              },
            ]
          })
        }}
      />
    )
  }

  function updateAction(index: number, patch: Partial<TrainingAction>) {
    setActions((prev) => prev.map((a, i) => (i === index ? { ...a, ...patch } : a)))
  }

  return (
    <VStack
      spacing={0}
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      background={palette.bg}
    >
      {/* Modal Header */}
      <HStack
        padding={{ horizontal: LAYOUT.pageInset, vertical: 12 }}
        frame={{ maxWidth: "infinity" }}
        background={palette.bg}
      >
        <Button action={onCancel} buttonStyle="plain">
          <ZStack frame={{ width: 32, height: 32, alignment: "leading" }}>
            <Image
              systemName="xmark"
              font={17}
              fontWeight="semibold"
              foregroundStyle={palette.fg}
            />
          </ZStack>
        </Button>
        <Spacer />
        <Text font={17} fontWeight="bold" foregroundStyle={palette.fg}>
          {t(locale, "planDayTitle", { week, day })}
        </Text>
        <Spacer />
        <Button
          disabled={saving}
          action={async () => {
            if (saving) return
            setSaving(true)
            try {
              await onSave(name.trim() || `D${day}`, actions)
            } finally {
              setSaving(false)
            }
          }}
          buttonStyle="plain"
        >
          <Text font={15} fontWeight="bold" foregroundStyle={saving ? palette.muted : palette.accent}>
            {t(locale, "commonSave")}
          </Text>
        </Button>
      </HStack>
      {saveError ? <Text font={13} foregroundStyle={palette.danger}>{saveError}</Text> : null}

      <PageScroll palette={palette}>
        <VStack
          alignment="leading"
          spacing={14}
          padding={{
            horizontal: LAYOUT.pageInset,
            top: 8,
            bottom: 28,
          }}
        >
          {/* Day Name */}
          <VStack
            alignment="leading"
            spacing={6}
            frame={{ maxWidth: "infinity", alignment: "leading" }}
          >
            <Text font={12} fontWeight="bold" foregroundStyle={palette.muted}>
              {t(locale, "planDayName")}
            </Text>
            <TextField
              title={t(locale, "planDayName")}
              prompt={`D${day}`}
              value={name}
              onChanged={setName}
              font={15}
              foregroundStyle={palette.fg}
              padding={{ horizontal: 14, vertical: 12 }}
              background={cardSurface(palette)}
              clipShape={{ type: "rect", cornerRadius: 16, style: "continuous" }}
              overlay={<CardBorderOverlay radius={16} color={palette.border} />}
            />
          </VStack>

          {/* YoursTonalAction: Add Exercise */}
          <Button action={() => setPicking(true)} buttonStyle="plain" frame={{ maxWidth: "infinity" }}>
            <HStack
              spacing={6}
              frame={{ maxWidth: "infinity", height: 48 }}
              background={palette.controlOverlay}
              clipShape={{ type: "rect", cornerRadius: 18, style: "continuous" }}
              overlay={<CardBorderOverlay radius={18} color={palette.controlOverlayBorder} />}
            >
              <Spacer />
              <Image
                systemName="plus"
                font={16}
                fontWeight="bold"
                foregroundStyle={palette.accent}
              />
              <Text font={15} fontWeight="bold" foregroundStyle={palette.accent}>
                {t(locale, "planAddExercise")}
              </Text>
              <Spacer />
            </HStack>
          </Button>

          {/* Action list header */}
          <Text font={12} fontWeight="heavy" foregroundStyle={palette.muted}>
            {t(locale, "planActionList", { count: actions.length })}
          </Text>

          {actions.length === 0 ? (
            <VStack
              spacing={10}
              padding={18}
              frame={{ maxWidth: "infinity" }}
              background={palette.panel}
              clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
              overlay={<CardBorderOverlay radius={24} color={palette.border} />}
            >
              <ZStack
                frame={{ width: 42, height: 42 }}
                background={softMutedBg(palette)}
                clipShape={{ type: "rect", cornerRadius: 14, style: "continuous" }}
              >
                <Image systemName="calendar" font={19} foregroundStyle={palette.muted} />
              </ZStack>
              <Text font={14} foregroundStyle={palette.muted}>
                {t(locale, "planNoExerciseHint")}
              </Text>
            </VStack>
          ) : (
            <VStack spacing={9} frame={{ maxWidth: "infinity" }}>
              {actions.map((action, idx) => {
                const mode = normalizeRecordMode(action.recordMode)
                const isFree = mode === "free"
                return (
                  <VStack
                    key={`${idx}-${action.exerciseName}`}
                    alignment="leading"
                    spacing={10}
                    padding={14}
                    frame={{ maxWidth: "infinity", alignment: "leading" }}
                    background={cardSurface(palette)}
                    clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
                    overlay={<CardBorderOverlay radius={24} color={palette.border} />}
                  >
                    {/* Row 1: Badge + Name + Remove */}
                    <HStack spacing={12} frame={{ maxWidth: "infinity" }}>
                      <ZStack
                        frame={{ width: 34, height: 34 }}
                        background={softAccentBg(palette)}
                        clipShape={{ type: "rect", cornerRadius: 10, style: "continuous" }}
                      >
                        <Text
                          font={14}
                          fontWeight="heavy"
                          foregroundStyle={palette.accent}
                          monospacedDigit={true}
                        >
                          {String(idx + 1)}
                        </Text>
                      </ZStack>
                      <Text
                        font={15}
                        fontWeight="bold"
                        lineLimit={2}
                        foregroundStyle={palette.fg}
                        frame={{ maxWidth: "infinity", alignment: "leading" }}
                      >
                        {exerciseLabel(action.exerciseName, locale)}
                      </Text>
                      <Button
                        action={() => setActions((prev) => prev.filter((_, i) => i !== idx))}
                        buttonStyle="plain"
                      >
                        <Text font={14} fontWeight="bold" foregroundStyle={palette.danger}>
                          {t(locale, "planRemove")}
                        </Text>
                      </Button>
                    </HStack>

                    {/* Row 2: Standard / Free mode segmented switch */}
                    <VStack frame={{ maxWidth: 320 }}>
                      <YoursGlassTabs
                        options={[
                          { value: "standard" as RecordMode, label: t(locale, "planRecordModeStandard") },
                          { value: "free" as RecordMode, label: t(locale, "planRecordModeFree") },
                        ]}
                        selected={mode}
                        onSelect={(nextMode) => {
                          updateAction(idx, {
                            recordMode: nextMode,
                            targetSets: normalizeTargetSetsForRecordMode(nextMode, undefined),
                            targetDurationSeconds: nextMode === "free" ? (action.targetDurationSeconds ?? 0) : null,
                          })
                        }}
                      />
                    </VStack>

                    {/* Row 3: Compact target panel */}
                    <HStack
                      spacing={8}
                      padding={{ horizontal: 10, vertical: 8 }}
                      frame={{ maxWidth: "infinity", alignment: "leading" }}
                      background={palette.panel}
                      clipShape={{ type: "rect", cornerRadius: 14, style: "continuous" }}
                      overlay={<CardBorderOverlay radius={14} color={palette.border} />}
                    >
                      <HStack spacing={2}>
                        <TextField
                          title={t(locale, "planSetSuffix")}
                          prompt="3"
                          value={String(action.targetSets)}
                          onChanged={(v) => {
                            const n = parseInt(v.trim(), 10)
                            if (Number.isFinite(n)) {
                              updateAction(idx, { targetSets: Math.max(1, Math.min(10, n)) })
                            }
                          }}
                          keyboardType="numberPad"
                          font={14}
                          fontWeight="heavy"
                          monospacedDigit={true}
                          multilineTextAlignment="center"
                          frame={{ width: 28 }}
                        />
                        <Text font={12} fontWeight="bold" foregroundStyle={palette.muted}>
                          {t(locale, "planSetSuffix")}
                        </Text>
                      </HStack>

                      {!isFree ? (
                        <HStack spacing={6}>
                          <Text font={12} fontWeight="bold" foregroundStyle={palette.muted}>
                            ×
                          </Text>
                          <HStack spacing={2}>
                            <TextField
                              title={t(locale, "planRepSuffix")}
                              prompt="10"
                              value={action.targetReps != null ? String(action.targetReps) : ""}
                              onChanged={(v) => {
                                const n = parseInt(v.trim(), 10)
                                updateAction(idx, {
                                  targetReps: Number.isFinite(n)
                                    ? Math.max(1, Math.min(50, n))
                                    : null,
                                })
                              }}
                              keyboardType="numberPad"
                              font={14}
                              fontWeight="heavy"
                              monospacedDigit={true}
                              multilineTextAlignment="center"
                              frame={{ width: 32 }}
                            />
                            <Text font={12} fontWeight="bold" foregroundStyle={palette.muted}>
                              {t(locale, "planRepSuffix")}
                            </Text>
                          </HStack>
                        </HStack>
                      ) : null}

                      <HStack spacing={2}>
                        <TextField
                          title={t(locale, "planWeight")}
                          prompt={t(locale, "planWeight")}
                          value={formatWeightShort(action.targetWeight)}
                          onChanged={(v) => {
                            const trimmed = v.trim()
                            if (!trimmed) {
                              updateAction(idx, { targetWeight: null })
                              return
                            }
                            const n = parseFloat(trimmed)
                            if (Number.isFinite(n)) {
                              updateAction(idx, { targetWeight: Math.max(0, Math.min(9999, n)) })
                            }
                          }}
                          keyboardType="decimalPad"
                          font={14}
                          fontWeight="heavy"
                          monospacedDigit={true}
                          multilineTextAlignment="center"
                          frame={{ width: 42 }}
                        />
                        <Text font={12} fontWeight="bold" foregroundStyle={palette.muted}>
                          {t(locale, "workoutUnitKg")}
                        </Text>
                      </HStack>

                      {isFree ? (
                        <HStack spacing={2}>
                          <TextField
                            title={t(locale, "planDuration")}
                            prompt="0"
                            value={
                              action.targetDurationSeconds != null
                                ? String(action.targetDurationSeconds)
                                : ""
                            }
                            onChanged={(v) => {
                              const trimmed = v.trim()
                              if (!trimmed) {
                                updateAction(idx, { targetDurationSeconds: null })
                                return
                              }
                              const n = parseInt(trimmed, 10)
                              if (Number.isFinite(n)) {
                                updateAction(idx, {
                                  targetDurationSeconds: Math.max(0, Math.min(86400, n)),
                                })
                              }
                            }}
                            keyboardType="numberPad"
                            font={14}
                            fontWeight="heavy"
                            monospacedDigit={true}
                            multilineTextAlignment="center"
                            frame={{ width: 44 }}
                          />
                          <Text font={12} fontWeight="bold" foregroundStyle={palette.muted}>
                            {t(locale, "workoutUnitSeconds")}
                          </Text>
                        </HStack>
                      ) : null}

                      <HStack spacing={2}>
                        <TextField
                          title={t(locale, "planRest")}
                          prompt={t(locale, "planRest")}
                          value={action.restSeconds != null ? String(action.restSeconds) : ""}
                          onChanged={(v) => {
                            const trimmed = v.trim()
                            if (!trimmed) {
                              updateAction(idx, { restSeconds: null })
                              return
                            }
                            const n = parseInt(trimmed, 10)
                            if (Number.isFinite(n)) {
                              updateAction(idx, { restSeconds: Math.max(0, Math.min(3600, n)) })
                            }
                          }}
                          keyboardType="numberPad"
                          font={14}
                          fontWeight="heavy"
                          monospacedDigit={true}
                          multilineTextAlignment="center"
                          frame={{ width: 38 }}
                        />
                        <Text font={12} fontWeight="bold" foregroundStyle={palette.muted}>
                          {t(locale, "workoutUnitSeconds")}
                        </Text>
                      </HStack>

                      <Spacer />
                    </HStack>

                    {/* Row 4: Action note */}
                    <TextField
                      title={t(locale, "workoutNote")}
                      prompt={t(locale, "planNoteHint")}
                      value={action.note ?? ""}
                      onChanged={(note) => updateAction(idx, { note })}
                      font={14}
                      foregroundStyle={palette.fg}
                      padding={{ horizontal: 12, vertical: 10 }}
                      background={palette.panel}
                      clipShape={{ type: "rect", cornerRadius: 14, style: "continuous" }}
                      overlay={<CardBorderOverlay radius={14} color={palette.border} />}
                    />
                  </VStack>
                )
              })}
            </VStack>
          )}
        </VStack>
      </PageScroll>
    </VStack>
  )
}
