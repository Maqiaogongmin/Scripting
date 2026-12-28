import { exerciseLabel } from "../assets/exercise-seed"
// Active Workout Mode page:
// - Liquid Glass card deck with DragGesture (width * 0.85, ±400 pt/s) & 3D tilt
// - 26pt progress scrubber distinguishing viewed vs. expected vs. done sets
// - Direct typing + +/- steppers sharing one draft writer
// - 260ms success dwell before advancing (business save never depends on animation)
// - Rest overlay (-15s/+15s/Skip + overtime state)
// - Completion card with undo last set, mood picker, note, and finish
// - Mid-workout single-block exercise replacement

import {
  Button,
  DragGesture,
  HStack,
  Image,
  ScrollView,
  Spacer,
  Text,
  TextField,
  VStack,
  ZStack,
  useEffect,
  useState,
} from "scripting"
import type { CustomExercise, WorkoutMood } from "../data/models"
import { WORKOUT_MOODS } from "../data/models"
import { formatDuration, formatVolume } from "../data/stats"
import { moodLabel, type AppLocale } from "../l10n/index"
import { YoursGlassCard, YoursMetricPill } from "../ui/glass"
import { LAYOUT, MOOD_VISUALS, RADII, type YoursPalette } from "../ui/theme"
import {
  DECK_SUCCESS_DWELL_MS,
  resolveDeckDropIndex,
} from "../workout/deck"
import {
  evaluateRestTimer,
  formatRestCountdown,
  REST_STEP_SECONDS,
} from "../workout/rest-timer"
import type { WorkoutSessionController } from "../workout/session-controller"
import { ExercisePickerView } from "./exercises"

export function WorkoutModePage({
  controller,
  exercises,
  locale,
  palette,
  reduceMotion,
  onMinimize,
  onFinished,
}: {
  controller: WorkoutSessionController
  exercises: CustomExercise[]
  locale: AppLocale
  palette: YoursPalette
  reduceMotion: boolean
  onMinimize: () => void
  onFinished: () => Promise<void>
}) {
  const [dragX, setDragX] = useState(0)
  const [tick, setTick] = useState(0)
  const [replacingIndex, setReplacingIndex] = useState<number | null>(null)
  const [finishMood, setFinishMood] = useState<WorkoutMood | null>(controller.session?.mood ?? null)
  const [finishNote, setFinishNote] = useState(controller.session?.note ?? "")
  const [showEarlyFinish, setShowEarlyFinish] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [finishError, setFinishError] = useState<string | null>(null)
  const [successFlash, setSuccessFlash] = useState(false)

  useEffect(() => {
    if (showEarlyFinish || controller.finished) return
    const id = setInterval(() => {
      controller.tickRest(Date.now())
      setTick((n) => n + 1)
    }, 500)
    return () => clearInterval(id)
  }, [controller, showEarlyFinish, controller.finished])

  if (!controller.session) {
    return (
      <VStack padding={24} frame={{ maxWidth: "infinity", maxHeight: "infinity" }} background={palette.bg}>
        <Text foregroundStyle={palette.muted}>当前没有进行中的训练</Text>
        <Button title="返回" action={onMinimize} buttonStyle="bordered" />
      </VStack>
    )
  }

  if (replacingIndex != null) {
    return (
      <ExercisePickerView
        title="替换当前动作（仅本场）"
        exercises={exercises}
        locale={locale}
        palette={palette}
        onCancel={() => setReplacingIndex(null)}
        onPick={async (ex) => {
          await controller.replaceAction(replacingIndex, {
            name: ex.chineseName || ex.englishName,
            id: ex.id,
            syncId: ex.syncId,
          })
          setReplacingIndex(null)
          setTick((n) => n + 1)
        }}
      />
    )
  }

  const cards = controller.getCardViewModels()
  const currentIdx = controller.flatIndex
  const expectedIdx = controller.expectedFlat
  const currentCard = cards[currentIdx] ?? null
  const summary = controller.getSummaryCounts()
  const restEval = evaluateRestTimer(controller.restTimer, Date.now()).snapshot

  async function handleSubmit() {
    if (!currentCard) return
    const res = await controller.submitSet(currentCard.exerciseIndex, currentCard.setIndex)
    if (!res.ok) return
    HapticFeedback.lightImpact()
    if (!res.isUpdate && !res.finishedNow && res.targetFlat != null) {
      if (reduceMotion) {
        controller.advanceToFlat(res.targetFlat)
      } else {
        setSuccessFlash(true)
        setTimeout(() => {
          setSuccessFlash(false)
          controller.advanceToFlat(res.targetFlat!)
        }, DECK_SUCCESS_DWELL_MS)
      }
    }
    setTick((n) => n + 1)
  }

  function stepNumber(currentText: string, delta: number, isInt: boolean): string {
    const base = parseFloat(currentText)
    const val = Number.isFinite(base) ? Math.max(0, base + delta) : Math.max(0, delta)
    return isInt ? String(Math.round(val)) : String(Math.round(val * 100) / 100)
  }

  return (
    <VStack
      alignment="leading"
      spacing={12}
      padding={{ horizontal: LAYOUT.pageInset, top: 10, bottom: 20 }}
      frame={{ maxWidth: LAYOUT.workoutMaxWidth, maxHeight: "infinity" }}
      background={palette.bg}
    >
      {/* Top chrome: 17pt semibold title matching working tree */}
      <HStack>
        <Button title="收起" action={onMinimize} buttonStyle="plain" />
        <Spacer />
        <VStack spacing={1}>
          <Text font={LAYOUT.workoutTitleFontSize} fontWeight="semibold" foregroundStyle={palette.fg}>
            {controller.session.dayNameSnapshot || "训练中"}
          </Text>
          <Text font="caption2" foregroundStyle={palette.muted} monospacedDigit={true}>
            {formatDuration(summary.totalElapsedSeconds)}
          </Text>
        </VStack>
        <Spacer />
        <Button
          title="结束"
          action={() => setShowEarlyFinish(true)}
          buttonStyle="bordered"
          foregroundStyle={palette.accent}
        />
      </HStack>

      {/* 26pt progress scrubber distinguishing done / expected / pending */}
      <HStack
        spacing={4}
        padding={4}
        frame={{ maxWidth: "infinity", height: LAYOUT.scrubberHeight }}
        background={palette.panel}
        clipShape={{ type: "capsule", style: "continuous" }}
      >
        {cards.map((c) => {
          const isViewed = c.flatIndex === currentIdx && !controller.finished
          const color =
            c.status === "done"
              ? palette.success
              : c.status === "expected"
                ? palette.accent
                : palette.border
          return (
            <Button
              key={`${c.exerciseIndex}-${c.setIndex}`}
              action={() => {
                controller.jumpToFlat(c.flatIndex)
                setTick((n) => n + 1)
              }}
              buttonStyle="plain"
              frame={{ maxWidth: "infinity", maxHeight: isViewed ? 16 : 10 }}
              background={color}
              clipShape={{ type: "capsule", style: "continuous" }}
            >
              <Text font="caption2"> </Text>
            </Button>
          )
        })}
      </HStack>

      {/* Rest timer frosted overlay */}
      {restEval.active ? (
        <YoursGlassCard palette={palette}>
          <HStack>
            <Image
              systemName={restEval.isOvertime ? "bolt.fill" : "timer"}
              foregroundStyle={restEval.isOvertime ? palette.success : palette.accent}
            />
            <Text
              font="title3"
              fontWeight="bold"
              foregroundStyle={restEval.isOvertime ? palette.success : palette.fg}
              monospacedDigit={true}
            >
              {restEval.isOvertime
                ? `超时 ${formatRestCountdown(restEval.remainingSeconds)}`
                : `休息 ${formatRestCountdown(restEval.remainingSeconds)}`}
            </Text>
            <Spacer />
            <Button
              title="-15s"
              action={() => controller.adjustRest(-REST_STEP_SECONDS)}
              buttonStyle="bordered"
            />
            <Button
              title="+15s"
              action={() => controller.adjustRest(REST_STEP_SECONDS)}
              buttonStyle="bordered"
            />
            <Button
              title="跳过"
              action={async () => {
                await controller.skipRest()
                setTick((n) => n + 1)
              }}
              buttonStyle="borderedProminent"
            />
          </HStack>
          <ZStack
            alignment="leading"
            frame={{ maxWidth: "infinity", minHeight: 5, maxHeight: 5 }}
            background={palette.border}
            clipShape={{ type: "capsule", style: "continuous" }}
          >
            <VStack
              frame={{
                width: Math.max(4, Math.round(280 * Math.max(0, Math.min(1, restEval.progress)))),
                height: 5,
              }}
              background={restEval.isOvertime ? palette.success : palette.accent}
              clipShape={{ type: "capsule", style: "continuous" }}
            />
          </ZStack>
        </YoursGlassCard>
      ) : null}

      {/* Main Deck or Completion Card */}
      <ScrollView>
        {controller.finished || showEarlyFinish ? (
          <YoursGlassCard palette={palette} padding={18}>
            <Text font="title2" fontWeight="bold" foregroundStyle={palette.fg}>
              {controller.finished ? "训练完成 🎉" : "提前结束训练"}
            </Text>
            <HStack spacing={8}>
              <YoursMetricPill
                label="标准组"
                value={`${summary.doneStandardSets}/${summary.totalStandardSets}`}
                palette={palette}
              />
              <YoursMetricPill
                label="容量 kg"
                value={formatVolume(summary.totalVolume)}
                palette={palette}
              />
              <YoursMetricPill
                label="时长"
                value={formatDuration(summary.totalElapsedSeconds)}
                palette={palette}
              />
            </HStack>
            {summary.doneFreeRecords > 0 ? (
              <Text font="caption" foregroundStyle={palette.muted}>
                {`自由记录 ${summary.doneFreeRecords} 组（不计入容量）`}
              </Text>
            ) : null}

            <Text font="caption" foregroundStyle={palette.muted}>
              今天感觉如何？
            </Text>
            <ScrollView axes="horizontal">
              <HStack spacing={6}>
                {WORKOUT_MOODS.map((m) => (
                  <Button
                    key={m}
                    action={() => setFinishMood(finishMood === m ? null : m)}
                    buttonStyle={finishMood === m ? "borderedProminent" : "bordered"}
                  >
                    <HStack spacing={4}>
                      <Image systemName={MOOD_VISUALS[m].symbol} />
                      <Text>{moodLabel(m, locale)}</Text>
                    </HStack>
                  </Button>
                ))}
              </HStack>
            </ScrollView>

            <TextField
              title="训练备注"
              prompt="写点今天的感受（可选）"
              value={finishNote}
              onChanged={setFinishNote}
              padding={10}
              background={palette.panel}
              clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
            />

            {finishError ? (
              <Text font="caption" foregroundStyle={palette.danger}>
                {finishError}
              </Text>
            ) : null}

            <Button
              title={finishing ? "保存中…" : "保存并结束训练"}
              action={async () => {
                if (finishing) return
                setFinishing(true)
                setFinishError(null)
                try {
                  await controller.finishWorkout({ note: finishNote, mood: finishMood })
                  await onFinished()
                } catch (err) {
                  setFinishError(err instanceof Error ? err.message : String(err))
                } finally {
                  setFinishing(false)
                }
              }}
              disabled={finishing}
              buttonStyle="borderedProminent"
              frame={{ maxWidth: "infinity", minHeight: 46 }}
            />

            <HStack spacing={8}>
              {controller.finished && controller.logs.length > 0 ? (
                <Button
                  title="撤销最后一组"
                  action={async () => {
                    await controller.undoLastFromCompletion()
                    setShowEarlyFinish(false)
                    setTick((n) => n + 1)
                  }}
                  buttonStyle="bordered"
                  frame={{ maxWidth: "infinity" }}
                />
              ) : null}
              {showEarlyFinish ? (
                <Button
                  title="继续训练"
                  action={() => setShowEarlyFinish(false)}
                  buttonStyle="bordered"
                  frame={{ maxWidth: "infinity" }}
                />
              ) : null}
            </HStack>
          </YoursGlassCard>
        ) : currentCard ? (
          <ZStack>
            {currentIdx > 0 && cards[currentIdx - 1] ? (
              <VStack
                offset={{ x: -22, y: 8 }}
                scaleEffect={0.94}
                opacity={0.5}
                allowsHitTesting={false}
              >
                <YoursGlassCard palette={palette} padding={18}>
                  <Text font="headline" fontWeight="bold" foregroundStyle={palette.fg}>
                    {exerciseLabel(cards[currentIdx - 1].action.exerciseName, locale)}
                  </Text>
                  <Text font="caption" foregroundStyle={palette.muted} monospacedDigit={true}>
                    {`第 ${cards[currentIdx - 1].setIndex} / ${cards[currentIdx - 1].targetSets} 组`}
                  </Text>
                </YoursGlassCard>
              </VStack>
            ) : null}
            {currentIdx < cards.length - 1 && cards[currentIdx + 1] ? (
              <VStack
                offset={{ x: 22, y: 8 }}
                scaleEffect={0.94}
                opacity={0.5}
                allowsHitTesting={false}
              >
                <YoursGlassCard palette={palette} padding={18}>
                  <Text font="headline" fontWeight="bold" foregroundStyle={palette.fg}>
                    {exerciseLabel(cards[currentIdx + 1].action.exerciseName, locale)}
                  </Text>
                  <Text font="caption" foregroundStyle={palette.muted} monospacedDigit={true}>
                    {`第 ${cards[currentIdx + 1].setIndex} / ${cards[currentIdx + 1].targetSets} 组`}
                  </Text>
                </YoursGlassCard>
              </VStack>
            ) : null}
            <ZStack
              offset={{ x: dragX, y: 0 }}
              rotation3DEffect={{
                degrees: Math.max(-10, Math.min(10, dragX / 24)),
                axis: { x: 0, y: 1, z: 0 },
              }}
              gesture={DragGesture({ minDistance: 12 })
                .onChanged((val) => {
                  setDragX(val.translation.width)
                })
                .onEnded((val) => {
                  const target = resolveDeckDropIndex(
                    currentIdx,
                    val.translation.width,
                    val.velocity.width,
                    360,
                    cards.length
                  )
                  setDragX(0)
                  if (target !== currentIdx) {
                    controller.jumpToFlat(target)
                    setTick((n) => n + 1)
                  }
                })}
            >
            <YoursGlassCard palette={palette} padding={18}>
              <HStack>
                <VStack alignment="leading" spacing={2}>
                  <Text font="caption" foregroundStyle={currentCard.status === "done" ? palette.success : palette.accent}>
                    {currentCard.status === "done"
                      ? "已完成"
                      : currentCard.flatIndex === expectedIdx
                        ? "当前待练"
                        : "预览中"}
                  </Text>
                  <Text font="title2" fontWeight="bold" foregroundStyle={palette.fg}>
                    {exerciseLabel(currentCard.action.exerciseName, locale)}
                  </Text>
                  <Text font="caption" foregroundStyle={palette.muted} monospacedDigit={true}>
                    {`第 ${currentCard.setIndex} / ${currentCard.targetSets} 组${
                      currentCard.isFreeRecord ? " · 自由记录" : ""
                    }`}
                  </Text>
                </VStack>
                <Spacer />
                <Button
                  title="替换"
                  action={() => setReplacingIndex(currentCard.exerciseIndex)}
                  buttonStyle="bordered"
                />
              </HStack>

              {/* Weight */}
              <HStack spacing={8}>
                <Button
                  title="-2.5"
                  action={() =>
                    void controller.updateDraft(currentCard.exerciseIndex, currentCard.setIndex, {
                      weightText: stepNumber(currentCard.inputs.weightText, -2.5, false),
                    })
                  }
                  buttonStyle="bordered"
                />
                <TextField
                  title="重量 kg"
                  prompt="0"
                  value={currentCard.inputs.weightText}
                  onChanged={(weightText) =>
                    void controller.updateDraft(currentCard.exerciseIndex, currentCard.setIndex, {
                      weightText,
                    })
                  }
                  padding={10}
                  background={palette.panel}
                  clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
                />
                <Button
                  title="+2.5"
                  action={() =>
                    void controller.updateDraft(currentCard.exerciseIndex, currentCard.setIndex, {
                      weightText: stepNumber(currentCard.inputs.weightText, 2.5, false),
                    })
                  }
                  buttonStyle="bordered"
                />
              </HStack>

              {/* Reps or Duration */}
              {currentCard.isFreeRecord ? (
                <HStack spacing={8}>
                  <Button
                    title="-15s"
                    action={() =>
                      void controller.updateDraft(currentCard.exerciseIndex, currentCard.setIndex, {
                        durationText: stepNumber(currentCard.inputs.durationText, -15, true),
                      })
                    }
                    buttonStyle="bordered"
                  />
                  <TextField
                    title="时长 秒"
                    prompt="0"
                    value={currentCard.inputs.durationText}
                    onChanged={(durationText) =>
                      void controller.updateDraft(currentCard.exerciseIndex, currentCard.setIndex, {
                        durationText,
                      })
                    }
                    padding={10}
                    background={palette.panel}
                    clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
                  />
                  <Button
                    title="+15s"
                    action={() =>
                      void controller.updateDraft(currentCard.exerciseIndex, currentCard.setIndex, {
                        durationText: stepNumber(currentCard.inputs.durationText, 15, true),
                      })
                    }
                    buttonStyle="bordered"
                  />
                </HStack>
              ) : (
                <HStack spacing={8}>
                  <Button
                    title="-1"
                    action={() =>
                      void controller.updateDraft(currentCard.exerciseIndex, currentCard.setIndex, {
                        repsText: stepNumber(currentCard.inputs.repsText, -1, true),
                      })
                    }
                    buttonStyle="bordered"
                  />
                  <TextField
                    title="次数"
                    prompt="0"
                    value={currentCard.inputs.repsText}
                    onChanged={(repsText) =>
                      void controller.updateDraft(currentCard.exerciseIndex, currentCard.setIndex, {
                        repsText,
                      })
                    }
                    padding={10}
                    background={palette.panel}
                    clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
                  />
                  <Button
                    title="+1"
                    action={() =>
                      void controller.updateDraft(currentCard.exerciseIndex, currentCard.setIndex, {
                        repsText: stepNumber(currentCard.inputs.repsText, 1, true),
                      })
                    }
                    buttonStyle="bordered"
                  />
                </HStack>
              )}

              <TextField
                title="休息秒数"
                prompt="90"
                value={currentCard.inputs.restText}
                onChanged={(restText) =>
                  void controller.updateDraft(currentCard.exerciseIndex, currentCard.setIndex, {
                    restText,
                  })
                }
                padding={10}
                background={palette.panel}
                clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
              />

              <TextField
                title="本组备注"
                prompt="组间备注（可选）"
                value={currentCard.inputs.noteText}
                onChanged={(noteText) =>
                  void controller.updateDraft(currentCard.exerciseIndex, currentCard.setIndex, {
                    noteText,
                    noteEdited: noteText.trim().length > 0,
                  })
                }
                padding={10}
                background={palette.panel}
                clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
              />

              {controller.lastError ? (
                <Text font="caption" foregroundStyle={palette.danger}>
                  {controller.lastError}
                </Text>
              ) : null}

              <Button
                title={
                  successFlash
                    ? "已完成 ✓"
                    : currentCard.isDone
                      ? "更新本组"
                      : currentCard.isFreeRecord
                        ? "记录自由组"
                        : "完成本组"
                }
                action={handleSubmit}
                disabled={controller.saving}
                buttonStyle="borderedProminent"
                frame={{ maxWidth: "infinity", minHeight: 48 }}
              />

              <HStack spacing={8}>
                <Button
                  title="‹ 上一组"
                  action={() => {
                    controller.jumpToFlat(Math.max(0, currentIdx - 1))
                    setTick((n) => n + 1)
                  }}
                  disabled={currentIdx <= 0}
                  buttonStyle="bordered"
                  frame={{ maxWidth: "infinity" }}
                />
                {currentCard.isDone ? (
                  <Button
                    title="撤销本组"
                    action={async () => {
                      await controller.undoSet(currentCard.exerciseIndex, currentCard.setIndex)
                      setTick((n) => n + 1)
                    }}
                    buttonStyle="bordered"
                    frame={{ maxWidth: "infinity" }}
                  />
                ) : null}
                <Button
                  title="下一组 ›"
                  action={() => {
                    controller.jumpToFlat(Math.min(cards.length - 1, currentIdx + 1))
                    setTick((n) => n + 1)
                  }}
                  disabled={currentIdx >= cards.length - 1}
                  buttonStyle="bordered"
                  frame={{ maxWidth: "infinity" }}
                />
              </HStack>
            </YoursGlassCard>
          </ZStack>
          </ZStack>
        ) : null}
      </ScrollView>

      <Text font="caption2" foregroundStyle="clear">
        {String(tick)}
      </Text>
    </VStack>
  )
}
