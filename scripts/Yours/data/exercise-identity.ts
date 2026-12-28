// Exercise identity & standardization matching Flutter Yours exercise_identity.dart

import type { CustomExercise } from "./models"

export const BODY_PART_ORDER: readonly string[] = [
  "胸部",
  "背部",
  "肩部",
  "腿部",
  "臀部",
  "手臂",
  "核心",
  "全身",
  "有氧",
  "未分类",
]

const BODY_PART_SYNONYMS: Record<string, string> = {
  chest: "胸部",
  pectorals: "胸部",
  胸: "胸部",
  胸部: "胸部",
  back: "背部",
  lats: "背部",
  traps: "背部",
  背: "背部",
  背部: "背部",
  shoulders: "肩部",
  shoulder: "肩部",
  delts: "肩部",
  肩: "肩部",
  肩部: "肩部",
  legs: "腿部",
  quads: "腿部",
  hamstrings: "腿部",
  calves: "腿部",
  腿: "腿部",
  腿部: "腿部",
  glutes: "臀部",
  hips: "臀部",
  臀: "臀部",
  臀部: "臀部",
  arms: "手臂",
  biceps: "手臂",
  triceps: "手臂",
  forearms: "手臂",
  手臂: "手臂",
  二头: "手臂",
  三头: "手臂",
  abs: "核心",
  core: "核心",
  waist: "核心",
  abdominals: "核心",
  核心: "核心",
  腹: "核心",
  腹部: "核心",
  "full body": "全身",
  fullbody: "全身",
  全身: "全身",
  cardio: "有氧",
  有氧: "有氧",
}

export function normalizeExerciseName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase()
}

export function standardizeBodyPart(raw: string | null | undefined): string {
  if (!raw) return "未分类"
  const trimmed = raw.trim()
  if (!trimmed) return "未分类"
  const key = trimmed.toLowerCase()
  return BODY_PART_SYNONYMS[key] ?? trimmed
}

export function resolveExerciseDisplayName(
  exercise: Pick<CustomExercise, "chineseName" | "englishName">,
  locale: "zh" | "en" | "ja"
): string {
  const zh = exercise.chineseName.trim()
  const en = exercise.englishName.trim()
  if (locale === "en") return en || zh
  return zh || en
}

export function matchesExerciseQuery(
  exercise: Pick<
    CustomExercise,
    "chineseName" | "englishName" | "bodyPart" | "equipment" | "primaryMuscles"
  >,
  rawQuery: string
): boolean {
  const q = rawQuery.trim().toLowerCase()
  if (!q) return true
  const haystack = [
    exercise.chineseName,
    exercise.englishName,
    exercise.bodyPart,
    exercise.equipment,
    exercise.primaryMuscles,
  ]
    .join(" ")
    .toLowerCase()
  return haystack.includes(q)
}

export function groupExercisesByBodyPart<T extends { bodyPart: string }>(
  exercises: readonly T[]
): { bodyPart: string; items: T[] }[] {
  const buckets = new Map<string, T[]>()
  for (const ex of exercises) {
    const part = standardizeBodyPart(ex.bodyPart)
    const list = buckets.get(part)
    if (list) list.push(ex)
    else buckets.set(part, [ex])
  }
  const result: { bodyPart: string; items: T[] }[] = []
  for (const part of BODY_PART_ORDER) {
    const items = buckets.get(part)
    if (items && items.length > 0) {
      result.push({ bodyPart: part, items })
      buckets.delete(part)
    }
  }
  for (const [bodyPart, items] of buckets.entries()) {
    if (items.length > 0) {
      result.push({ bodyPart, items })
    }
  }
  return result
}
