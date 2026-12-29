// Generated from assets/data/custom_exercises_seed.json (wger CC BY-SA 3.0)
import type { ExerciseSeedItem } from "../data/exercise-repo"

export const EXERCISE_SEED_ITEMS: readonly (ExerciseSeedItem & { key: string; japaneseName: string })[] = [
  {
    "remoteId": 73,
    "key": "built_in:bench_press",
    "japaneseName": "ベンチプレス",
    "chineseName": "杠铃卧推",
    "englishName": "Bench Press",
    "bodyPart": "胸",
    "equipment": "卧推凳、杠铃",
    "primaryMuscles": "胸大肌 · 三头 · 前束",
    "description": "仰卧在卧推凳上，肩胛下沉稳定，控制杠铃降至胸前，用胸部和三头协同推起。握距可调节侧重不同胸区。",
    "imagePaths": [],
    "isCustom": false
  },
  {
    "remoteId": 184,
    "key": "built_in:deadlift",
    "japaneseName": "デッドリフト",
    "chineseName": "传统硬拉",
    "englishName": "Deadlifts",
    "bodyPart": "背",
    "equipment": "杠铃",
    "primaryMuscles": "臀腿后侧 · 背部 · 核心",
    "description": "双脚与肩同宽站于杠铃后方，保持背部挺直，双手握杠，髋膝协同发力将杠铃拉起至站直，控制下放归位。",
    "imagePaths": [],
    "isCustom": false
  },
  {
    "remoteId": 348,
    "key": "built_in:lateral_raise",
    "japaneseName": "ダンベルサイドレイズ",
    "chineseName": "哑铃侧平举",
    "englishName": "Lateral Raises",
    "bodyPart": "肩",
    "equipment": "哑铃",
    "primaryMuscles": "三角肌中束",
    "description": "双手持哑铃置于身体两侧，手肘微屈，向两侧抬起至肩部高度，顶峰稍停后控制下放，全程避免耸肩借力。",
    "imagePaths": [],
    "isCustom": false
  },
  {
    "remoteId": 615,
    "key": "built_in:barbell_squat",
    "japaneseName": "バーベルスクワット",
    "chineseName": "杠铃深蹲",
    "englishName": "Squats",
    "bodyPart": "腿",
    "equipment": "杠铃",
    "primaryMuscles": "股四头 · 臀部 · 核心",
    "description": "杠铃置于斜方肌上方，双脚与肩同宽，膝盖顺着脚尖方向缓慢下蹲至大腿与地面平行，保持核心收紧后站起。",
    "imagePaths": [],
    "isCustom": false
  },
  {
    "remoteId": 458,
    "key": "built_in:plank",
    "japaneseName": "プランク",
    "chineseName": "平板支撑",
    "englishName": "Plank",
    "bodyPart": "核心",
    "equipment": "自重",
    "primaryMuscles": "腹直肌 · 腹斜肌 · 核心稳定",
    "description": "前臂撑地，身体保持一条直线，收紧腹部和臀部，避免塌腰或抬臀，保持自然呼吸尽量坚持。",
    "imagePaths": [],
    "isCustom": false
  }
]

export function exerciseLabel(reference: string, locale: import("../l10n/index").AppLocale): string {
  const item = EXERCISE_SEED_ITEMS.find(ex => ex.key === reference)
  if (!item) return reference
  if (locale === "ja") return item.japaneseName
  return locale === "en" && item.englishName ? item.englishName : item.chineseName
}
