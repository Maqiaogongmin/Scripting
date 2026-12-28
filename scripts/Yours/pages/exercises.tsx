// Exercise library page + reusable ExercisePickerSheet shared with Plan Day Edit
// and Mid-Workout Replacement.

import {
  Button,
  HStack,
  Image,
  ScrollView,
  Spacer,
  Text,
  TextField,
  VStack,
  useState,
} from "scripting"
import {
  BODY_PART_ORDER,
  groupExercisesByBodyPart,
  matchesExerciseQuery,
  resolveExerciseDisplayName,
} from "../data/exercise-identity"
import type { CustomExerciseRepository } from "../data/exercise-repo"
import type { CustomExercise } from "../data/models"
import { t, uiText, type AppLocale } from "../l10n/index"
import { YoursGlassCard, YoursHoldButton } from "../ui/glass"
import { LAYOUT, RADII, type YoursPalette } from "../ui/theme"

export function ExerciseLibraryPage({
  exercises,
  repo,
  locale,
  palette,
  dataImagesDir,
  onChanged,
}: {
  exercises: CustomExercise[]
  repo: CustomExerciseRepository
  locale: AppLocale
  palette: YoursPalette
  dataImagesDir?: string
  onChanged: () => Promise<void>
}) {
  const [query, setQuery] = useState("")
  const [editing, setEditing] = useState<Partial<CustomExercise> | null>(null)
  const [expandedParts, setExpandedParts] = useState<string[]>(["胸部", "背部", "腿部"])

  const filtered = exercises.filter((e) => matchesExerciseQuery(e, query))
  const groups = groupExercisesByBodyPart(filtered)

  function togglePart(part: string) {
    setExpandedParts((prev) =>
      prev.includes(part) ? prev.filter((p) => p !== part) : [...prev, part]
    )
  }

  function startQuickCreate(prefillName = "") {
    setEditing({
      chineseName: prefillName,
      englishName: "",
      bodyPart: "胸部",
      equipment: "",
      primaryMuscles: "",
      description: "",
      isCustom: true,
    })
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
            {t(locale, "tabExercises")}
          </Text>
          <Spacer />
          <Button action={() => startQuickCreate("")} buttonStyle="plain">
            <Image systemName="plus" font="title3" foregroundStyle={palette.fg} />
          </Button>
        </HStack>

        <HStack
          spacing={8}
          padding={{ horizontal: 14, vertical: 10 }}
          frame={{ maxWidth: "infinity" }}
          background={palette.surface}
          clipShape={{ type: "capsule", style: "continuous" }}
        >
          <Image systemName="magnifyingglass" foregroundStyle={palette.muted} />
          <TextField
            title="搜索或新建"
            prompt="搜索或新建"
            value={query}
            onChanged={setQuery}
          />
        </HStack>

        {filtered.length === 0 ? (
          <YoursGlassCard palette={palette}>
            <Text font="body" foregroundStyle={palette.muted}>
              未找到匹配「{query}」的动作
            </Text>
            <Button
              title={`快速新建「${query.trim() || "自定义动作"}」`}
              action={() => startQuickCreate(query.trim())}
              buttonStyle="borderedProminent"
            />
          </YoursGlassCard>
        ) : (
          <VStack
            alignment="leading"
            spacing={0}
            frame={{ maxWidth: "infinity" }}
            background={palette.surface}
            clipShape={{ type: "rect", cornerRadius: RADII.card }}
          >
            {groups.map((group, gi) => {
              const isOpen = expandedParts.includes(group.bodyPart) || query.trim().length > 0
              return (
                <VStack key={group.bodyPart} alignment="leading" spacing={0} frame={{ maxWidth: "infinity" }}>
                  <HStack
                    padding={{ horizontal: 16, vertical: 14 }}
                    frame={{ maxWidth: "infinity" }}
                    onTapGesture={() => togglePart(group.bodyPart)}
                  >
                    <Text font="body" fontWeight="semibold" foregroundStyle={palette.fg}>
                      {group.bodyPart}
                    </Text>
                    <Spacer />
                    <Text font="subheadline" foregroundStyle={palette.muted} monospacedDigit={true}>
                      {String(group.items.length)}
                    </Text>
                    <Image
                      systemName={isOpen ? "chevron.down" : "chevron.right"}
                      font="caption"
                      foregroundStyle={palette.subtle}
                    />
                  </HStack>
                  {isOpen ? (
                    <VStack
                      alignment="leading"
                      spacing={6}
                      padding={{ horizontal: 12, bottom: 12 }}
                      frame={{ maxWidth: "infinity" }}
                    >
                      {group.items.map((ex) => (
                        <Button
                          key={ex.id}
                          action={() => setEditing(ex)}
                          buttonStyle="plain"
                        >
                          <HStack
                            padding={12}
                            frame={{ maxWidth: "infinity", alignment: "leading" }}
                            background={palette.elevated}
                            clipShape={{ type: "rect", cornerRadius: RADII.input }}
                          >
                            <VStack alignment="leading" spacing={2}>
                              <Text font="body" fontWeight="semibold" foregroundStyle={palette.fg}>
                                {resolveExerciseDisplayName(ex, locale)}
                              </Text>
                              <Text font="caption" foregroundStyle={palette.muted}>
                                {[ex.englishName, ex.equipment, ex.primaryMuscles]
                                  .filter(Boolean)
                                  .join(" · ") || ex.bodyPart}
                              </Text>
                            </VStack>
                            <Spacer />
                            <Image systemName="chevron.right" font="caption" foregroundStyle={palette.subtle} />
                          </HStack>
                        </Button>
                      ))}
                    </VStack>
                  ) : null}
                  {gi < groups.length - 1 ? (
                    <VStack
                      frame={{ maxWidth: "infinity", minHeight: 1, maxHeight: 1 }}
                      background={palette.border}
                      padding={{ leading: 16 }}
                    />
                  ) : null}
                </VStack>
              )
            })}
          </VStack>
        )}

        {editing ? (
          <ExerciseEditorSheet
            draft={editing}
            repo={repo}
            dataImagesDir={dataImagesDir}
            locale={locale}
            palette={palette}
            onCancel={() => setEditing(null)}
            onSave={async (savedDraft) => {
              await repo.saveExercise({
                id: savedDraft.id,
                syncId: savedDraft.syncId,
                chineseName: savedDraft.chineseName || "未命名动作",
                englishName: savedDraft.englishName ?? "",
                bodyPart: savedDraft.bodyPart ?? "未分类",
                equipment: savedDraft.equipment ?? "",
                primaryMuscles: savedDraft.primaryMuscles ?? "",
                description: savedDraft.description ?? "",
                isCustom: true,
              })
              setEditing(null)
              await onChanged()
            }}
            onDelete={
              editing.id != null
                ? async () => {
                    await repo.deleteExercise(editing.id!)
                    setEditing(null)
                    await onChanged()
                  }
                : undefined
            }
          />
        ) : null}
      </VStack>
    </ScrollView>
  )
}

function ExerciseEditorSheet({
  draft,
  repo,
  dataImagesDir,
  locale,
  palette,
  onCancel,
  onSave,
  onDelete,
}: {
  draft: Partial<CustomExercise>
  repo: CustomExerciseRepository
  dataImagesDir?: string
  locale: AppLocale
  palette: YoursPalette
  onCancel: () => void
  onSave: (draft: Partial<CustomExercise>) => Promise<void>
  onDelete?: () => Promise<void>
}) {
  const [chineseName, setChineseName] = useState(draft.chineseName ?? "")
  const [englishName, setEnglishName] = useState(draft.englishName ?? "")
  const [bodyPart, setBodyPart] = useState(draft.bodyPart ?? "胸部")
  const [equipment, setEquipment] = useState(draft.equipment ?? "")
  const [primaryMuscles, setPrimaryMuscles] = useState(draft.primaryMuscles ?? "")
  const [description, setDescription] = useState(draft.description ?? "")

  const resolvedImages = (draft.imagePaths ?? [])
    .map((p) => (dataImagesDir ? repo.resolveImagePath(p, dataImagesDir) : p))
    .filter((p) => p.length > 0 && FileManager.existsSync(p))

  return (
    <YoursGlassCard palette={palette} padding={16}>
      <HStack>
        <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
          {draft.id != null
            ? uiText(locale, "编辑动作", "Edit Exercise", "種目を編集")
            : uiText(locale, "新建动作", "New Exercise", "新しい種目")}
        </Text>
        <Spacer />
        <Button title={uiText(locale, "取消", "Cancel", "キャンセル")} action={onCancel} />
      </HStack>

      {resolvedImages.length > 0 ? (
        <ScrollView axes="horizontal">
          <HStack spacing={8}>
            {resolvedImages.map((imgPath) => (
              <Image
                key={imgPath}
                filePath={imgPath}
                resizable={true}
                scaleToFill={true}
                frame={{ width: 96, height: 96 }}
                clipShape={{ type: "rect", cornerRadius: 12 }}
              />
            ))}
          </HStack>
        </ScrollView>
      ) : null}

      <TextField
        title="中文名"
        prompt="如：杠铃卧推"
        value={chineseName}
        onChanged={setChineseName}
        padding={10}
        background={palette.panel}
        clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
      />
      <TextField
        title="英文名"
        prompt="如：Barbell Bench Press"
        value={englishName}
        onChanged={setEnglishName}
        padding={10}
        background={palette.panel}
        clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
      />

      <ScrollView axes="horizontal">
        <HStack spacing={6}>
          {BODY_PART_ORDER.map((part) => (
            <Button
              key={part}
              title={part}
              action={() => setBodyPart(part)}
              buttonStyle={bodyPart === part ? "borderedProminent" : "bordered"}
            />
          ))}
        </HStack>
      </ScrollView>

      <TextField
        title="器械"
        prompt="如：杠铃 / 哑铃 / 器械"
        value={equipment}
        onChanged={setEquipment}
        padding={10}
        background={palette.panel}
        clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
      />
      <TextField
        title="主要肌群"
        prompt="如：胸大肌"
        value={primaryMuscles}
        onChanged={setPrimaryMuscles}
        padding={10}
        background={palette.panel}
        clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
      />
      <TextField
        title="说明"
        prompt="动作要点（可选）"
        value={description}
        onChanged={setDescription}
        padding={10}
        background={palette.panel}
        clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
      />

      <Button
        title="保存动作"
        action={() =>
          onSave({
            ...draft,
            chineseName: chineseName.trim() || englishName.trim(),
            englishName: englishName.trim(),
            bodyPart,
            equipment: equipment.trim(),
            primaryMuscles: primaryMuscles.trim(),
            description: description.trim(),
          })
        }
        buttonStyle="borderedProminent"
        frame={{ maxWidth: "infinity", minHeight: 44 }}
      />

      {onDelete ? (
        <YoursHoldButton title="按住删除动作" onConfirm={() => void onDelete()} palette={palette} />
      ) : null}
    </YoursGlassCard>
  )
}

export function ExercisePickerView({
  title = "选择动作",
  exercises,
  locale,
  palette,
  onPick,
  onCancel,
}: {
  title?: string
  exercises: CustomExercise[]
  locale: AppLocale
  palette: YoursPalette
  onPick: (exercise: CustomExercise) => void
  onCancel: () => void
}) {
  const [query, setQuery] = useState("")
  const filtered = exercises.filter((e) => matchesExerciseQuery(e, query))

  return (
    <VStack
      alignment="leading"
      spacing={12}
      padding={16}
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      background={palette.bg}
    >
      <HStack>
        <Text font="headline" fontWeight="semibold" foregroundStyle={palette.fg}>
          {title}
        </Text>
        <Spacer />
        <Button title="取消" action={onCancel} />
      </HStack>

      <TextField
        title="搜索"
        prompt="输入动作关键词"
        value={query}
        onChanged={setQuery}
        padding={10}
        background={palette.surface}
        clipShape={{ type: "rect", cornerRadius: RADII.input }}
      />

      <ScrollView>
        <VStack spacing={8}>
          {filtered.map((ex) => (
            <Button key={ex.id} action={() => onPick(ex)} buttonStyle="plain">
              <HStack
                padding={12}
                frame={{ maxWidth: "infinity", alignment: "leading" }}
                background={palette.surface}
                clipShape={{ type: "rect", cornerRadius: RADII.input }}
              >
                <VStack alignment="leading" spacing={2}>
                  <Text font="body" fontWeight="semibold" foregroundStyle={palette.fg}>
                    {resolveExerciseDisplayName(ex, locale)}
                  </Text>
                  <Text font="caption" foregroundStyle={palette.muted}>
                    {[ex.bodyPart, ex.equipment].filter(Boolean).join(" · ")}
                  </Text>
                </VStack>
                <Spacer />
                <Image systemName="plus.circle" foregroundStyle={palette.accent} />
              </HStack>
            </Button>
          ))}
        </VStack>
      </ScrollView>
    </VStack>
  )
}
