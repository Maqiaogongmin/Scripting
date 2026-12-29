// Strict 1:1 port of Flutter Yours Exercise Library & Exercise Picker:
// - lib/redesign/pages/exercises/exercise_library_page.dart
// - lib/redesign/pages/exercises/exercise_library_cards.dart
// - lib/redesign/pages/exercises/exercise_library_detail.dart
// - lib/redesign/pages/exercises/exercise_library_editor.dart
// - lib/redesign/design_system/yours_choice_chips.dart
// - lib/redesign/design_system/yours_morph_sheet.dart
// - lib/redesign/pages/plan/exercise_picker_page.dart

import {
  Button,
  DragGesture,
  FlowLayout,
  HStack,
  Image,
  Rectangle,
  RoundedRectangle,
  Spacer,
  Text,
  TextField,
  VStack,
  ZStack,
  useEffect,
  useRef,
  useState,
  type Color,
} from "scripting"
import { PageScroll } from "../ui/page-scroll"
import {
  EXERCISE_BODY_PART_PRESETS,
  EXERCISE_EQUIPMENT_PRESETS,
  groupExercisesByPart,
  hasExactExerciseNameMatch,
  localizedBuiltInExercise,
  localizedExerciseCategory,
  matchesExerciseQuery,
  resolveExerciseAbbr,
  resolveExerciseCategoryText,
  resolveExerciseDisplayName,
  resolveExerciseEquipment,
  resolveExerciseSummaryText,
  splitHighlightRuns,
} from "../data/exercise-identity"
import type { CustomExerciseRepository } from "../data/exercise-repo"
import type { CustomExercise } from "../data/models"
import { t, type AppLocale } from "../l10n/index"
import { YoursHoldButton } from "../ui/glass"
import { cardSurface, LAYOUT, type YoursPalette } from "../ui/theme"

export interface ExerciseSheetRequest {
  exercise: CustomExercise | null
  initialName?: string
}

export interface ExerciseSavedEvent {
  id: number
  bodyPart: string
  token: number
}

function softAccentBg(palette: YoursPalette): Color {
  return palette.brightness === "light" ? "rgba(216, 111, 50, 0.14)" : "rgba(232, 121, 58, 0.16)"
}

function softSuccessBg(palette: YoursPalette): Color {
  return palette.brightness === "light" ? "rgba(63, 143, 91, 0.10)" : "rgba(95, 170, 115, 0.14)"
}

function hairlineColor(palette: YoursPalette): Color {
  return palette.brightness === "light" ? "rgba(230, 230, 233, 0.70)" : "rgba(56, 55, 71, 0.70)"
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

function HighlightedExerciseName({
  text,
  query,
  palette,
}: {
  text: string
  query: string
  palette: YoursPalette
}) {
  const q = query.trim()
  if (!q) {
    return (
      <Text font={15} fontWeight="medium" foregroundStyle={palette.fg} lineLimit={1}>
        {text}
      </Text>
    )
  }
  const runs = splitHighlightRuns(text, q)
  const accentBg = softAccentBg(palette)
  return (
    <Text
      font={15}
      fontWeight="medium"
      foregroundStyle={palette.fg}
      lineLimit={1}
      styledText={{
        content: runs.map((run) =>
          run.matched
            ? {
                content: run.text,
                bold: true,
                foregroundColor: palette.accent,
                backgroundColor: accentBg,
              }
            : run.text
        ),
      }}
    />
  )
}

export function ExerciseLibraryPage({
  exercises,
  locale,
  palette,
  lastSavedEvent = null,
  deletingExerciseId = null,
  onOpenSheet,
}: {
  exercises: CustomExercise[]
  repo?: CustomExerciseRepository
  locale: AppLocale
  palette: YoursPalette
  dataImagesDir?: string
  lastSavedEvent?: ExerciseSavedEvent | null
  deletingExerciseId?: number | null
  onOpenSheet: (req: ExerciseSheetRequest) => void
  onChanged?: () => Promise<void>
}) {
  const [query, setQuery] = useState("")
  const [searchFolds, setSearchFolds] = useState<string[]>([])
  const [expandedPart, setExpandedPart] = useState<string | null>(null)
  const [highlightId, setHighlightId] = useState<number | null>(null)
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!lastSavedEvent) return
    setQuery("")
    setExpandedPart(lastSavedEvent.bodyPart.trim())
    setHighlightId(lastSavedEvent.id)
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current)
    highlightTimerRef.current = setTimeout(() => {
      setHighlightId(null)
    }, 1400)
    return () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current)
        highlightTimerRef.current = null
      }
    }
  }, [lastSavedEvent?.token])

  useEffect(() => { setSearchFolds([]) }, [query])
  const trimmedQuery = query.trim()
  const isSearching = trimmedQuery.length > 0
  const groups = groupExercisesByPart(exercises, trimmedQuery, locale)
  const exactMatch = hasExactExerciseNameMatch(exercises, trimmedQuery, locale)
  const showQuickCreate = isSearching && !exactMatch
  const dividerColor = hairlineColor(palette)
  const highlightBg = softAccentBg(palette)

  return (
    <PageScroll palette={palette}>
      <VStack
        alignment="leading"
        spacing={0}
        padding={{
          leading: LAYOUT.pageInset,
          trailing: LAYOUT.pageInset,
          top: 12,
          bottom: 28,
        }}
      >
        {/* YoursPageHeader */}
        <HStack padding={{ bottom: 14 }} frame={{ maxWidth: "infinity" }}>
          <Text font={28} fontWeight="bold" foregroundStyle={palette.fg}>
            {t(locale, "exerciseLibrary")}
          </Text>
          <Spacer />
          <Button
            action={() => onOpenSheet({ exercise: null })}
            buttonStyle="plain"
            accessibilityLabel={t(locale, "exerciseAdd")}
          >
            <Image
              systemName="plus"
              font={22}
              fontWeight="medium"
              foregroundStyle={palette.fg}
              frame={{ width: 36, height: 36 }}
            />
          </Button>
        </HStack>

        {/* YoursSearchField */}
        <HStack
          spacing={12}
          padding={{ horizontal: 16, vertical: 11 }}
          frame={{ maxWidth: "infinity" }}
          background={cardSurface(palette)}
          clipShape={{ type: "rect", cornerRadius: 22, style: "continuous" }}
          overlay={<CardBorderOverlay radius={22} color={palette.border} />}
        >
          <Image systemName="magnifyingglass" font={17} foregroundStyle={palette.muted} />
          <TextField
            title={t(locale, "exerciseSearchOrCreateHint")}
            prompt={t(locale, "exerciseSearchOrCreateHint")}
            value={query}
            onChanged={setQuery}
            font={16}
            foregroundStyle={palette.fg}
            tint={palette.accent}
          />
          {query.length > 0 ? (
            <Button
              action={() => setQuery("")}
              buttonStyle="plain"
              accessibilityLabel={t(locale, "commonCancel")}
            >
              <ZStack
                frame={{ width: 24, height: 24 }}
                background={palette.muted}
                clipShape="circle"
              >
                <Image systemName="xmark" font={11} fontWeight="bold" foregroundStyle="#FFFFFF" />
              </ZStack>
            </Button>
          ) : null}
        </HStack>

        <VStack frame={{ height: 14 }} />

        {groups.length === 0 && !showQuickCreate ? (
          <VStack
            alignment="center"
            spacing={0}
            padding={18}
            frame={{ maxWidth: "infinity" }}
            background={palette.panel}
            clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
            overlay={<CardBorderOverlay radius={24} color={palette.border} />}
          >
            <ZStack
              frame={{ width: 42, height: 42 }}
              background={
                palette.brightness === "light"
                  ? "rgba(107, 107, 113, 0.12)"
                  : "rgba(170, 165, 182, 0.14)"
              }
              clipShape={{ type: "rect", cornerRadius: 14, style: "continuous" }}
            >
              <Image systemName="list.bullet" font={18} foregroundStyle={palette.muted} />
            </ZStack>
            <VStack frame={{ height: 10 }} />
            <Text
              font={13}
              foregroundStyle={palette.muted}
              multilineTextAlignment="center"
            >
              {t(locale, "exerciseEmpty")}
            </Text>
            <VStack frame={{ height: 12 }} />
            <Button
              action={() => onOpenSheet({ exercise: null })}
              buttonStyle="plain"
            >
              <Text font={15} fontWeight="heavy" foregroundStyle={palette.accent}>
                {t(locale, "commonAdd")}
              </Text>
            </Button>
          </VStack>
        ) : (
          <VStack
            alignment="leading"
            spacing={0}
            frame={{ maxWidth: "infinity" }}
            background={cardSurface(palette)}
            clipShape={{ type: "rect", cornerRadius: 24, style: "continuous" }}
            overlay={<CardBorderOverlay radius={24} color={palette.border} />}
          >
            {groups.map((group, gi) => {
              const isOpen = isSearching ? !searchFolds.includes(group.partKey) : expandedPart === group.partKey
              const partLabel =
                group.partKey.length === 0
                  ? t(locale, "exerciseUncategorized")
                  : localizedExerciseCategory(group.partKey, locale)

              return (
                <VStack
                  key={group.partKey || "__uncategorized__"}
                  alignment="leading"
                  spacing={0}
                  frame={{ maxWidth: "infinity" }}
                >
                  {/* _PartSection header */}
                  <Button
                    action={() => {
                      HapticFeedback.selection()
                      if (isSearching) {
                        setSearchFolds(prev => prev.includes(group.partKey)
                          ? prev.filter(key => key !== group.partKey) : [...prev, group.partKey])
                        return
                      }
                      setExpandedPart((prev) => (prev === group.partKey ? null : group.partKey))
                    }}
                    buttonStyle="plain"
                    frame={{ maxWidth: "infinity" }}
                  >
                    <HStack
                      spacing={0}
                      padding={{ horizontal: 18 }}
                      frame={{ maxWidth: "infinity", height: 54 }}
                      contentShape="rect"
                    >
                      <Text
                        font={16}
                        fontWeight="heavy"
                        foregroundStyle={palette.fg}
                        lineLimit={1}
                      >
                        {partLabel}
                      </Text>
                      <Spacer />
                      <Text
                        font={15}
                        fontWeight="bold"
                        fontWidth="condensed"
                        monospacedDigit={true}
                        foregroundStyle={isOpen ? palette.fg : palette.subtle}
                      >
                        {String(group.exercises.length)}
                      </Text>
                      <Image
                        systemName="chevron.right"
                        font={13}
                        fontWeight="semibold"
                        foregroundStyle={palette.subtle}
                        padding={{ leading: 10 }}
                        rotationEffect={isOpen ? 90 : 0}
                        animation={{ animation: Animation.smooth({ duration: 0.28 }), value: isOpen }}
                      />
                    </HStack>
                  </Button>

                  {/* _ExerciseRow list */}
                  {isOpen ? (
                    <VStack alignment="leading" spacing={0} frame={{ maxWidth: "infinity" }}>
                      {group.exercises.map((ex, idx) => {
                        const isLast = idx === group.exercises.length - 1
                        const highlighted = highlightId != null && ex.id === highlightId
                        const isDeleting = deletingExerciseId != null && ex.id === deletingExerciseId
                        const title = resolveExerciseDisplayName(ex, locale)
                        const equip = resolveExerciseEquipment(ex, locale)

                        return (
                          <Button
                            key={ex.id}
                            action={() => onOpenSheet({ exercise: ex })}
                            buttonStyle="plain"
                            frame={{ maxWidth: "infinity" }}
                            opacity={isDeleting ? 0 : 1}
                            animation={{ animation: Animation.easeOut(0.22), value: isDeleting }}
                          >
                            <HStack
                              alignment="firstTextBaseline"
                              spacing={10}
                              padding={{
                                leading: 18,
                                trailing: 18,
                                top: 9,
                                bottom: isLast ? 16 : 9,
                              }}
                              frame={{ maxWidth: "infinity", alignment: "leading" }}
                              background={highlighted ? highlightBg : "rgba(0, 0, 0, 0.001)"}
                              animation={{ animation: Animation.easeOut(0.5), value: highlighted }}
                            >
                              <HighlightedExerciseName
                                text={title}
                                query={trimmedQuery}
                                palette={palette}
                              />
                              <Spacer />
                              {equip.length > 0 ? (
                                <Text font={12} foregroundStyle={palette.subtle} lineLimit={1}>
                                  {equip}
                                </Text>
                              ) : null}
                            </HStack>
                          </Button>
                        )
                      })}
                    </VStack>
                  ) : null}

                  {gi < groups.length - 1 || showQuickCreate ? (
                    <Rectangle fill={dividerColor} frame={{ maxWidth: "infinity", height: 1 }} />
                  ) : null}
                </VStack>
              )
            })}

            {/* _QuickCreateRow */}
            {showQuickCreate ? (
              <Button
                action={() => onOpenSheet({ exercise: null, initialName: trimmedQuery })}
                buttonStyle="plain"
                frame={{ maxWidth: "infinity" }}
              >
                <HStack
                  spacing={8}
                  padding={{ horizontal: 18 }}
                  frame={{ maxWidth: "infinity", height: 54 }}
                  background="rgba(0, 0, 0, 0.001)"
                >
                  <Image systemName="plus" font={16} fontWeight="bold" foregroundStyle={palette.accent} />
                  <Text
                    font={15}
                    fontWeight="heavy"
                    foregroundStyle={palette.accent}
                    lineLimit={1}
                  >
                    {t(locale, "exerciseCreateInline", { name: trimmedQuery })}
                  </Text>
                  <Spacer />
                </HStack>
              </Button>
            ) : null}
          </VStack>
        )}
      </VStack>
    </PageScroll>
  )
}

function YoursSheetActionButton({
  label,
  onPressed,
  primary = false,
  danger = false,
  enabled = true,
  palette,
}: {
  label: string
  onPressed: () => void
  primary?: boolean
  danger?: boolean
  enabled?: boolean
  palette: YoursPalette
}) {
  const fg = primary ? "#FFFFFF" : danger ? palette.danger : palette.fg
  const bg = primary ? palette.accent : palette.surface

  return (
    <Button
      action={() => {
        if (enabled) onPressed()
      }}
      buttonStyle="plain"
      disabled={!enabled}
      frame={{ maxWidth: "infinity" }}
      opacity={enabled ? 1 : 0.4}
    >
      <HStack
        padding={{ horizontal: 16 }}
        frame={{ maxWidth: "infinity", height: 50 }}
        background={bg}
        clipShape={{ type: "rect", cornerRadius: 16, style: "continuous" }}
        overlay={primary ? undefined : <CardBorderOverlay radius={16} color={palette.border} />}
      >
        <Spacer />
        <Text font={15} fontWeight="heavy" foregroundStyle={fg} lineLimit={1}>
          {label}
        </Text>
        <Spacer />
      </HStack>
    </Button>
  )
}

function YoursChoiceChips({
  presets,
  value,
  locale,
  customHint,
  palette,
  onChanged,
}: {
  presets: readonly string[]
  value: string | null
  locale: AppLocale
  customHint: string
  palette: YoursPalette
  onChanged: (next: string | null) => void
}) {
  const [adding, setAdding] = useState(false)
  const [customText, setCustomText] = useState("")

  const active = value?.trim() ?? ""
  const hasCustomActive = active.length > 0 && !presets.includes(active)
  const items = hasCustomActive ? [...presets, active] : [...presets]
  const accentBg = softAccentBg(palette)

  function commitCustom() {
    if (!adding) return
    const trimmed = customText.trim()
    setAdding(false)
    setCustomText("")
    if (!trimmed) return
    const normalized = trimmed.toLowerCase()
    for (const preset of presets) {
      const label = localizedExerciseCategory(preset, locale)
      if (preset.toLowerCase() === normalized || label.toLowerCase() === normalized) {
        onChanged(preset)
        return
      }
    }
    if (active && active.toLowerCase() === normalized) {
      onChanged(active)
      return
    }
    onChanged(trimmed)
  }

  return (
    <VStack alignment="leading" spacing={8} frame={{ maxWidth: "infinity" }}>
      <FlowLayout spacing={8}>
        {items.map((item) => {
          const selected = item === active
          const label = localizedExerciseCategory(item, locale)
          return (
            <Button
              key={item}
              action={() => {
                HapticFeedback.selection()
                onChanged(selected ? null : item)
              }}
              buttonStyle="plain"
            >
              <HStack
                padding={{ horizontal: 14 }}
                frame={{ height: 34 }}
                background={selected ? accentBg : palette.surface}
                clipShape={{ type: "capsule", style: "continuous" }}
                overlay={
                  <RoundedRectangle
                    cornerRadius={17}
                    style="continuous"
                    fill="clear"
                    stroke={{
                      shapeStyle: selected ? palette.accent : palette.border,
                      strokeStyle: { lineWidth: selected ? 1.5 : 1 },
                    }}
                    allowsHitTesting={false}
                  />
                }
              >
                <Text
                  font={14}
                  fontWeight="bold"
                  foregroundStyle={selected ? palette.accent : palette.fg}
                  lineLimit={1}
                >
                  {label}
                </Text>
              </HStack>
            </Button>
          )
        })}
      </FlowLayout>

      {adding ? (
        <HStack spacing={8} frame={{ maxWidth: "infinity" }}>
          <HStack
            padding={{ horizontal: 14 }}
            frame={{ maxWidth: "infinity", height: 34 }}
            background={palette.elevated}
            clipShape={{ type: "capsule", style: "continuous" }}
            overlay={
              <RoundedRectangle
                cornerRadius={17}
                style="continuous"
                fill="clear"
                stroke={{ shapeStyle: palette.accent, strokeStyle: { lineWidth: 1.5 } }}
                allowsHitTesting={false}
              />
            }
          >
            <TextField
              title={customHint}
              prompt={customHint}
              value={customText}
              onChanged={setCustomText}
              autofocus={true}
              onSubmit={commitCustom}
              onBlur={commitCustom}
              font={14}
              foregroundStyle={palette.fg}
              tint={palette.accent}
            />
          </HStack>
          <Button action={commitCustom} buttonStyle="plain">
            <ZStack
              frame={{ width: 34, height: 34 }}
              background={palette.accent}
              clipShape="circle"
            >
              <Image systemName="checkmark" font={13} fontWeight="bold" foregroundStyle="#FFFFFF" />
            </ZStack>
          </Button>
        </HStack>
      ) : (
        <Button
          action={() => {
            setCustomText("")
            setAdding(true)
          }}
          buttonStyle="plain"
          frame={{ maxWidth: "infinity" }}
          accessibilityLabel={t(locale, "exerciseAddCustomChip")}
        >
          <HStack
            frame={{ maxWidth: "infinity", height: 34 }}
            background={cardSurface(palette)}
            clipShape={{ type: "capsule", style: "continuous" }}
            overlay={
              <RoundedRectangle
                cornerRadius={17}
                style="continuous"
                fill="clear"
                stroke={{ shapeStyle: palette.border, strokeStyle: { lineWidth: 1 } }}
                allowsHitTesting={false}
              />
            }
          >
            <Spacer />
            <Text font={14} fontWeight="bold" foregroundStyle={palette.muted}>
              +
            </Text>
            <Spacer />
          </HStack>
        </Button>
      )}
    </VStack>
  )
}

function EditorLabel({
  label,
  optional,
  palette,
}: {
  label: string
  optional?: string
  palette: YoursPalette
}) {
  return (
    <HStack spacing={5} alignment="center">
      <Text font={12} fontWeight="heavy" foregroundStyle={palette.muted}>
        {label}
      </Text>
      {optional ? (
        <Text font={12} fontWeight="bold" foregroundStyle={palette.subtle}>
          {optional}
        </Text>
      ) : null}
      <Spacer />
    </HStack>
  )
}

export function ExerciseSheetModal({
  exercise,
  initialName,
  repo,
  dataImagesDir,
  locale,
  palette,
  isLandscapeTablet = false,
  onDismiss,
  onSaved,
  onDelete,
}: {
  exercise: CustomExercise | null
  initialName?: string
  repo: CustomExerciseRepository
  dataImagesDir?: string
  locale: AppLocale
  palette: YoursPalette
  isLandscapeTablet?: boolean
  onDismiss: () => void
  onSaved: (saved: CustomExercise) => Promise<void>
  onDelete: (exercise: CustomExercise) => Promise<void>
}) {
  const [editing, setEditing] = useState(exercise == null)
  const [saving, setSaving] = useState(false)

  const builtIn = exercise ? localizedBuiltInExercise(exercise, locale) : null
  const [name, setName] = useState(() => initialName ?? builtIn?.name ?? exercise?.chineseName ?? "")
  const [bodyPart, setBodyPart] = useState<string | null>(() => {
    const raw = exercise?.bodyPart.trim() ?? ""
    return raw.length > 0 ? raw : null
  })
  const [equipment, setEquipment] = useState<string | null>(() => {
    const raw = exercise?.equipment.trim() ?? ""
    return raw.length > 0 ? raw : null
  })
  const [description, setDescription] = useState(() => builtIn?.description ?? exercise?.description ?? "")
  const [nameFocused, setNameFocused] = useState(false)
  const [descFocused, setDescFocused] = useState(false)

  async function handleSave() {
    const trimmedName = name.trim()
    if (!trimmedName || saving) return
    setSaving(true)
    try {
      const saved = await repo.saveExercise({
        id: exercise?.id,
        syncId: exercise?.syncId,
        remoteId: exercise?.remoteId ?? null,
        chineseName: trimmedName,
        englishName: exercise?.englishName ?? "",
        bodyPart: (bodyPart ?? "").trim(),
        equipment: (equipment ?? "").trim(),
        primaryMuscles: exercise?.primaryMuscles ?? "",
        description: description.trim(),
        imagePaths: exercise?.imagePaths ?? [],
        isCustom: true,
      })
      await onSaved(saved)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!exercise || saving) return
    await onDelete(exercise)
  }

  const resolvedImagePath = (() => {
    const first = exercise?.imagePaths?.[0]
    if (!first) return null
    const resolved = dataImagesDir ? repo.resolveImagePath(first, dataImagesDir) : first
    try {
      if (resolved && FileManager.existsSync(resolved)) return resolved
    } catch {
      return null
    }
    return null
  })()

  const canSave = name.trim().length > 0 && !saving
  const viewTitle = exercise ? resolveExerciseDisplayName(exercise, locale) : ""
  const showEnglishName = Boolean(
    exercise && !builtIn && exercise.englishName.trim().length > 0
  )
  const categoryText = exercise ? resolveExerciseCategoryText(exercise, locale) : ""
  const summary = exercise ? resolveExerciseSummaryText(exercise, locale) : ""

  return (
    <ZStack alignment="bottom" frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
      {/* Scrim covering entire window including sidebar / floating tab bar */}
      <Rectangle
        fill="rgba(0, 0, 0, 0.34)"
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        onTapGesture={() => {
          if (!saving) onDismiss()
        }}
      />

      {/* Floating bottom card hugging content height */}
      <VStack
        alignment="center"
        spacing={0}
        padding={{ leading: 8, trailing: 8, bottom: 8 }}
        frame={{ maxWidth: isLandscapeTablet ? 520 : "infinity" }}
      >
        <VStack
          alignment="leading"
          spacing={0}
          padding={{ leading: 20, trailing: 20, top: 10, bottom: 22 }}
          frame={{ maxWidth: "infinity" }}
          background={palette.elevated}
          clipShape={{ type: "rect", cornerRadius: 28, style: "continuous" }}
          overlay={<CardBorderOverlay radius={28} color={palette.border} />}
          shadow={{ color: "rgba(0, 0, 0, 0.22)", radius: 24, y: 12 }}
        >
          {/* Grabber handle */}
          <HStack
            frame={{ maxWidth: "infinity" }}
            padding={{ bottom: 14 }}
            background="rgba(0, 0, 0, 0.001)"
            gesture={DragGesture({ minDistance: 8 }).onEnded((val) => {
              if (!saving && val.translation.height > 44) {
                onDismiss()
              }
            })}
          >
            <Spacer />
            <RoundedRectangle
              cornerRadius={3}
              fill={palette.border}
              frame={{ width: 38, height: 5 }}
            />
            <Spacer />
          </HStack>

          {editing || exercise == null ? (
            /* _ExerciseEditorContent */
            <VStack alignment="leading" spacing={0} frame={{ maxWidth: "infinity" }}>
              <TextField
                title={t(locale, "exerciseNamePlaceholder")}
                prompt={t(locale, "exerciseNamePlaceholder")}
                value={name}
                onChanged={setName}
                autofocus={exercise == null && !(initialName ?? "").trim()}
                onFocus={() => setNameFocused(true)}
                onBlur={() => setNameFocused(false)}
                font={24}
                fontWeight="heavy"
                foregroundStyle={palette.fg}
                tint={palette.accent}
                padding={{ top: 4, bottom: 8 }}
              />
              <Rectangle
                fill={nameFocused ? palette.accent : palette.border}
                frame={{ maxWidth: "infinity", height: 1.5 }}
              />

              <VStack frame={{ height: 18 }} />
              <EditorLabel label={t(locale, "exerciseBodyPartHint")} palette={palette} />
              <VStack frame={{ height: 8 }} />
              <YoursChoiceChips
                presets={EXERCISE_BODY_PART_PRESETS}
                value={bodyPart}
                locale={locale}
                customHint={t(locale, "exerciseBodyPartHint")}
                palette={palette}
                onChanged={setBodyPart}
              />

              <VStack frame={{ height: 18 }} />
              <EditorLabel label={t(locale, "exerciseEquipmentHint")} palette={palette} />
              <VStack frame={{ height: 8 }} />
              <YoursChoiceChips
                presets={EXERCISE_EQUIPMENT_PRESETS}
                value={equipment}
                locale={locale}
                customHint={t(locale, "exerciseEquipmentHint")}
                palette={palette}
                onChanged={setEquipment}
              />

              <VStack frame={{ height: 18 }} />
              <EditorLabel
                label={t(locale, "exerciseDescription")}
                optional={t(locale, "exerciseOptionalLabel")}
                palette={palette}
              />
              <VStack frame={{ height: 8 }} />
              <VStack
                alignment="leading"
                padding={{ horizontal: 14, vertical: 12 }}
                frame={{ maxWidth: "infinity", minHeight: 88, alignment: "topLeading" }}
                background={cardSurface(palette)}
                clipShape={{ type: "rect", cornerRadius: 16, style: "continuous" }}
                overlay={
                  <CardBorderOverlay
                    radius={16}
                    color={descFocused ? palette.accent : palette.border}
                    lineWidth={descFocused ? 1.5 : 1}
                  />
                }
              >
                <TextField
                  title={t(locale, "exerciseDescriptionPlaceholder")}
                  prompt={t(locale, "exerciseDescriptionPlaceholder")}
                  value={description}
                  onChanged={setDescription}
                  axis="vertical"
                  lineLimit={{ min: 3, max: 5 }}
                  onFocus={() => setDescFocused(true)}
                  onBlur={() => setDescFocused(false)}
                  font={15}
                  foregroundStyle={palette.fg}
                  tint={palette.accent}
                />
              </VStack>

              <VStack frame={{ height: 22 }} />
              <YoursSheetActionButton
                label={t(locale, "commonSave")}
                primary={true}
                enabled={canSave}
                palette={palette}
                onPressed={() => void handleSave()}
              />
            </VStack>
          ) : (
            /* _ExerciseViewContent */
            <VStack alignment="leading" spacing={0} frame={{ maxWidth: "infinity" }}>
              <Text font={24} fontWeight="heavy" foregroundStyle={palette.fg}>
                {viewTitle}
              </Text>
              {showEnglishName ? (
                <Text
                  font={13}
                  foregroundStyle={palette.muted}
                  padding={{ top: 4 }}
                >
                  {exercise.englishName}
                </Text>
              ) : null}

              {categoryText.length > 0 || resolvedImagePath ? (
                <HStack spacing={12} padding={{ top: 12 }}>
                  {resolvedImagePath ? (
                    <Image
                      filePath={resolvedImagePath}
                      resizable={true}
                      scaleToFill={true}
                      frame={{ width: 54, height: 54 }}
                      background={softAccentBg(palette)}
                      clipShape={{ type: "rect", cornerRadius: 18, style: "continuous" }}
                    />
                  ) : null}
                  {categoryText.length > 0 ? (
                    <HStack
                      padding={{ horizontal: 12 }}
                      frame={{ height: 30 }}
                      background={softAccentBg(palette)}
                      clipShape={{ type: "capsule", style: "continuous" }}
                    >
                      <Text
                        font={13}
                        fontWeight="heavy"
                        foregroundStyle={palette.accent}
                        lineLimit={1}
                      >
                        {categoryText}
                      </Text>
                    </HStack>
                  ) : null}
                  <Spacer />
                </HStack>
              ) : null}

              {summary.length > 0 ? (
                <Text
                  font={15}
                  foregroundStyle={palette.fg}
                  lineSpacing={4}
                  padding={{ top: 14 }}
                >
                  {summary}
                </Text>
              ) : null}

              <VStack frame={{ height: 22 }} />
              <HStack spacing={10} frame={{ maxWidth: "infinity" }}>
                <YoursSheetActionButton
                  label={t(locale, "commonEdit")}
                  palette={palette}
                  onPressed={() => setEditing(true)}
                />
                <YoursHoldButton
                  title={t(locale, "commonDelete")}
                  holdHint={t(locale, "exerciseHoldToDelete")}
                  durationMs={900}
                  danger={true}
                  expand={false}
                  locale={locale}
                  palette={palette}
                  onConfirm={() => void handleDelete()}
                />
              </HStack>
            </VStack>
          )}
        </VStack>
      </VStack>
    </ZStack>
  )
}

export function ExercisePickerView({
  title,
  exercises,
  locale,
  palette,
  selectedBlocks,
  selectedCount = 0,
  onPick,
  onToggle,
  onCancel,
}: {
  title?: string
  exercises: CustomExercise[]
  locale: AppLocale
  palette: YoursPalette
  selectedBlocks?: ReadonlyMap<number, number>
  selectedCount?: number
  onPick?: (exercise: CustomExercise) => void
  onToggle?: (exercise: CustomExercise) => void
  onCancel: () => void
}) {
  const [query, setQuery] = useState("")
  const allowMultiple = selectedBlocks != null
  const filtered = exercises.filter((e) => matchesExerciseQuery(e, query, locale))
  const accentBg = softAccentBg(palette)
  const successBg = softSuccessBg(palette)

  return (
    <VStack
      alignment="leading"
      spacing={0}
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      background={palette.bg}
    >
      {/* Accent AppBar matching Flutter ExercisePickerPage */}
      <HStack
        spacing={8}
        padding={{ horizontal: 12 }}
        frame={{ maxWidth: "infinity", height: 54 }}
        background={palette.accent}
      >
        <Button action={onCancel} buttonStyle="plain">
          <Image
            systemName="chevron.left"
            font={18}
            fontWeight="semibold"
            foregroundStyle="#FFFFFF"
            frame={{ width: 36, height: 36 }}
          />
        </Button>
        <Text font={17} fontWeight="semibold" foregroundStyle="#FFFFFF" lineLimit={1}>
          {title ?? t(locale, "planAddFromLibrary")}
        </Text>
        <Spacer />
        {allowMultiple ? (
          <Text
            font={14}
            fontWeight="heavy"
            foregroundStyle="#FFFFFF"
            padding={{ trailing: 4 }}
          >
            {t(locale, "planSelectedCount", { count: selectedCount })}
          </Text>
        ) : null}
      </HStack>

      {/* Capsule search bar */}
      <VStack
        padding={{ leading: LAYOUT.pageInset, trailing: LAYOUT.pageInset, top: 16, bottom: 8 }}
        frame={{ maxWidth: "infinity" }}
      >
        <HStack
          spacing={12}
          padding={{ horizontal: 16, vertical: 11 }}
          frame={{ maxWidth: "infinity" }}
          background={cardSurface(palette)}
          clipShape={{ type: "capsule", style: "continuous" }}
          overlay={
            <RoundedRectangle
              cornerRadius={24}
              style="continuous"
              fill="clear"
              stroke={{ shapeStyle: palette.border, strokeStyle: { lineWidth: 1 } }}
              allowsHitTesting={false}
            />
          }
        >
          <Image systemName="magnifyingglass" font={17} foregroundStyle={palette.muted} />
          <TextField
            title={t(locale, "planSearchLibrary")}
            prompt={t(locale, "planSearchLibrary")}
            value={query}
            onChanged={setQuery}
            font={16}
            foregroundStyle={palette.fg}
            tint={palette.accent}
          />
          {query.length > 0 ? (
            <Button action={() => setQuery("")} buttonStyle="plain">
              <ZStack
                frame={{ width: 24, height: 24 }}
                background={palette.muted}
                clipShape="circle"
              >
                <Image systemName="xmark" font={11} fontWeight="bold" foregroundStyle="#FFFFFF" />
              </ZStack>
            </Button>
          ) : null}
        </HStack>
      </VStack>

      {filtered.length === 0 ? (
        <VStack
          alignment="center"
          padding={32}
          frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        >
          <Spacer />
          <Text font={14} foregroundStyle={palette.muted} multilineTextAlignment="center">
            {t(locale, "planNoMatchingExercise")}
          </Text>
          <Spacer />
        </VStack>
      ) : (
        <PageScroll palette={palette}>
          <VStack
            alignment="leading"
            spacing={10}
            padding={{
              leading: LAYOUT.pageInset,
              trailing: LAYOUT.pageInset,
              top: 8,
              bottom: 28,
            }}
          >
            {filtered.map((ex) => {
              const displayName = resolveExerciseDisplayName(ex, locale)
              const categoryText = resolveExerciseCategoryText(ex, locale)
              const summaryText = resolveExerciseSummaryText(ex, locale)
              const fullSummary = [categoryText, summaryText].filter(Boolean).join(" · ")
              const added = selectedBlocks?.has(ex.id)
              const abbr = resolveExerciseAbbr(ex, locale)

              return (
                <Button
                  key={ex.id}
                  action={() => {
                    HapticFeedback.selection()
                    if (allowMultiple && onToggle) onToggle(ex)
                    else if (onPick) onPick(ex)
                  }}
                  buttonStyle="plain"
                  frame={{ maxWidth: "infinity" }}
                >
                  <HStack
                    spacing={12}
                    padding={14}
                    frame={{ maxWidth: "infinity", alignment: "leading" }}
                    background={cardSurface(palette)}
                    clipShape={{ type: "rect", cornerRadius: 16, style: "continuous" }}
                    overlay={<CardBorderOverlay radius={16} color={palette.border} />}
                  >
                    <ZStack
                      frame={{ width: 40, height: 40 }}
                      background={accentBg}
                      clipShape="circle"
                    >
                      <Text font={15} fontWeight="heavy" foregroundStyle={palette.accent}>
                        {abbr}
                      </Text>
                    </ZStack>

                    <VStack alignment="leading" spacing={2}>
                      <Text
                        font={15}
                        fontWeight="semibold"
                        foregroundStyle={palette.fg}
                        lineLimit={1}
                      >
                        {displayName}
                      </Text>
                      <Text font={12} foregroundStyle={palette.muted} lineLimit={1}>
                        {fullSummary || t(locale, "notCategorized")}
                      </Text>
                    </VStack>

                    <Spacer />

                    <HStack
                      spacing={3}
                      padding={{ horizontal: 10, vertical: 7 }}
                      background={added ? successBg : accentBg}
                      clipShape={{ type: "capsule", style: "continuous" }}
                    >
                      {added ? (
                        <Image
                          systemName="checkmark"
                          font={12}
                          fontWeight="bold"
                          foregroundStyle={palette.success}
                        />
                      ) : null}
                      <Text
                        font={12}
                        fontWeight="heavy"
                        foregroundStyle={added ? palette.success : palette.accent}
                        lineLimit={1}
                      >
                        {allowMultiple
                          ? added
                            ? t(locale, "planAdded")
                            : t(locale, "commonAdd")
                          : t(locale, "workoutChooseExercise")}
                      </Text>
                    </HStack>
                  </HStack>
                </Button>
              )
            })}
          </VStack>
        </PageScroll>
      )}
    </VStack>
  )
}
