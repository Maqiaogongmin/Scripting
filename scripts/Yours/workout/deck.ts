// Pure workout deck helpers: flattening, status, wrap-around, drag physics.
// Mirrors local_gym_session_deck.dart & session_actions.dart:141-173,286-295.

import type { TrainingAction, WorkoutLog } from "../data/models"
import { normalizeTargetSetsForRecordMode } from "../data/models"

export interface GymSetRef {
  exerciseIndex: number
  setIndex: number
}

export type GymSetStatus = "done" | "expected" | "pending"

export function buildFlatSets(actions: readonly TrainingAction[]): GymSetRef[] {
  const flat: GymSetRef[] = []
  for (let e = 0; e < actions.length; e++) {
    const count = normalizeTargetSetsForRecordMode(actions[e].recordMode, actions[e].targetSets)
    for (let s = 1; s <= count; s++) {
      flat.push({ exerciseIndex: e, setIndex: s })
    }
  }
  return flat
}

export function setsPerExercise(actions: readonly TrainingAction[]): number[] {
  return actions.map((a) => normalizeTargetSetsForRecordMode(a.recordMode, a.targetSets))
}

export function findFlatIndex(
  flatSets: readonly GymSetRef[],
  exerciseIndex: number,
  setIndex: number
): number {
  const idx = flatSets.findIndex(
    (r) => r.exerciseIndex === exerciseIndex && r.setIndex === setIndex
  )
  return idx === -1 ? 0 : idx
}

export function isFlatDone(
  flatSets: readonly GymSetRef[],
  logs: readonly Pick<WorkoutLog, "actionIndex" | "setIndex">[],
  flatIndex: number
): boolean {
  const ref = flatSets[flatIndex]
  if (!ref) return false
  return logs.some((l) => l.actionIndex === ref.exerciseIndex && l.setIndex === ref.setIndex)
}

/**
 * Searches forward from `fromFlat` for the next uncompleted set,
 * wrapping around to earlier skipped sets before returning null when all are done.
 */
export function nextPendingAfter(
  flatSets: readonly GymSetRef[],
  logs: readonly Pick<WorkoutLog, "actionIndex" | "setIndex">[],
  fromFlat: number
): number | null {
  const n = flatSets.length
  if (n === 0) return null
  for (let k = 1; k <= n; k++) {
    const i = (fromFlat + k + n) % n
    if (!isFlatDone(flatSets, logs, i)) return i
  }
  return null
}

export function resolveExpectedFlat(
  flatSets: readonly GymSetRef[],
  logs: readonly Pick<WorkoutLog, "actionIndex" | "setIndex">[],
  currentExpectedFlat: number | null,
  restTargetFlat: number | null
): number | null {
  if (flatSets.length === 0) return null
  if (restTargetFlat != null && restTargetFlat >= 0 && restTargetFlat < flatSets.length) {
    return restTargetFlat
  }
  if (
    currentExpectedFlat != null &&
    currentExpectedFlat >= 0 &&
    currentExpectedFlat < flatSets.length &&
    !isFlatDone(flatSets, logs, currentExpectedFlat)
  ) {
    return currentExpectedFlat
  }
  return nextPendingAfter(flatSets, logs, -1)
}

export function statusOfFlat(
  flatSets: readonly GymSetRef[],
  logs: readonly Pick<WorkoutLog, "actionIndex" | "setIndex">[],
  flatIndex: number,
  expectedFlat: number | null
): GymSetStatus {
  if (isFlatDone(flatSets, logs, flatIndex)) return "done"
  return flatIndex === expectedFlat ? "expected" : "pending"
}

export const DECK_DRAG_WIDTH_RATIO = 0.85
export const DECK_VELOCITY_THRESHOLD = 400 // pt/s
export const DECK_SUCCESS_DWELL_MS = 260

/**
 * Computes continuous fractional progress from drag translation.
 * Negative translation drags left (advances forward).
 */
export function computeDragCardDelta(translationX: number, stageWidth: number): number {
  const denom = Math.max(1, stageWidth * DECK_DRAG_WIDTH_RATIO)
  return -translationX / denom
}

/**
 * Resolves the target card index when a drag gesture ends.
 * Mirrors session_actions.dart:141-173,286-295:
 * - Nearest card based on translation / (stageWidth * 0.85)
 * - velocityX < -400 advances at least 1 card
 * - velocityX > 400 retreats at least 1 card
 * - Clamped to [0, cardCount - 1]
 */
export function resolveDeckDropIndex(
  startIndex: number,
  translationX: number,
  velocityX: number,
  stageWidth: number,
  cardCount: number
): number {
  if (cardCount <= 1) return 0
  const maxIndex = cardCount - 1
  const raw = startIndex + computeDragCardDelta(translationX, stageWidth)
  let target = Math.round(raw)

  if (velocityX < -DECK_VELOCITY_THRESHOLD && target <= startIndex) {
    target = startIndex + 1
  } else if (velocityX > DECK_VELOCITY_THRESHOLD && target >= startIndex) {
    target = startIndex - 1
  }

  return Math.max(0, Math.min(maxIndex, target))
}
