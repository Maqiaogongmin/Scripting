import {
  Button,
  DragGesture,
  HStack,
  Image,
  ImageRenderer,
  ScrollView,
  Spacer,
  Text,
  VStack,
  ZStack,
  useState,
} from "scripting"
import type { DailyTrainingRecord, SessionWithLogs } from "../data/models"
import { formatVolume } from "../data/stats"
import { t, type AppLocale } from "../l10n/index"
import { LAYOUT, RADII, type YoursPalette } from "./theme"
import { YoursWeatherScene } from "./weather-scene"

export type PosterKind = "mood" | "date" | "photo"

function posterElements(record: DailyTrainingRecord, sessions: SessionWithLogs[], locale: AppLocale) {
  const { year, month, day } = record
  const weekday = t(locale, "homeWeekdays").split(/[,、]/)[
    (new Date(year, month - 1, day).getDay() + 6) % 7
  ]
  const names = new Set(
    sessions.flatMap((s) =>
      s.logs
        .filter((l) => l.recordMode !== "free")
        .map((l) => l.exerciseName.trim())
        .filter(Boolean),
    ),
  )
  const elements = [
    { key: "brand", label: "sharePosterBrand", value: t(locale, "sharePosterBrandPill") },
    {
      key: "date",
      label: "sharePosterDate",
      value: t(locale, "sharePosterDateLabel", { year, month, day, weekday }),
    },
    {
      key: "name",
      label: "sharePosterWorkoutName",
      value: record.dayNames.join(" + ") || t(locale, "homeDefaultRecordName"),
    },
    {
      key: "volume",
      label: "sharePosterTotalVolume",
      value: record.setCount ? formatVolume(Math.round(record.totalVolume)) : "",
      unit: "kg",
    },
    {
      key: "sets",
      label: "sharePosterSetCount",
      value: record.setCount ? String(record.setCount) : "",
      unit: t(locale, "homeMetricSetsUnit"),
    },
    {
      key: "exercises",
      label: "sharePosterExerciseCount",
      value: names.size ? String(names.size) : "",
      unit: t(locale, "sharePosterExercisesUnit"),
    },
    {
      key: "free",
      label: "sharePosterFreeRecord",
      value: record.freeRecordCount ? String(record.freeRecordCount) : "",
      unit: t(locale, "homeMetricItemsUnit"),
    },
    {
      key: "duration",
      label: "sharePosterDuration",
      value: String(Math.floor(record.durationSeconds / 60)),
      unit: t(locale, "homeMetricMinutesUnit"),
    },
    { key: "note", label: "sharePosterNote", value: record.userNotes.join(" · ").trim() },
  ]
  return elements.filter((e) => e.value)
}

function PosterCanvasContent({
  kind,
  record,
  visible,
  photoImage,
  cardOffsetY,
  onCardOffsetYChange,
  palette,
  paused,
  onRemove,
}: {
  kind: PosterKind
  record: DailyTrainingRecord
  visible: ReturnType<typeof posterElements>
  photoImage: UIImage | null
  cardOffsetY: number
  onCardOffsetYChange?: (next: number) => void
  palette: YoursPalette
  paused: boolean
  onRemove?: (key: string) => void
}) {
  const [drag, setDrag] = useState(0)
  const clamp = (y: number) => Math.max(-285, Math.min(0, y))
  const frame = { width: LAYOUT.posterWidth, height: LAYOUT.posterHeight }
  const brand = visible.find((el) => el.key === "brand")
  const metrics = visible.filter((el) => el.unit)
  const light = palette.brightness === "light"
  const shape = { type: "rect" as const, cornerRadius: RADII.poster }
  const remove = (key: string) => (onRemove ? () => onRemove(key) : undefined)
  return (
    <ZStack frame={frame} background={palette.bg} clipShape={shape}>
      {kind === "photo" ? (
        photoImage ? (
          <Image image={photoImage} resizable scaleToFill frame={frame} clipped />
        ) : (
          <Image systemName="photo" font={44} foregroundStyle={palette.subtle} />
        )
      ) : kind === "mood" && record.mood ? (
        <YoursWeatherScene mood={record.mood} light={light} poster paused={paused} />
      ) : (
        <ZStack
          frame={frame}
          background={{
            colors: [palette.accentSoft, palette.bg],
            startPoint: "topLeading",
            endPoint: "bottomTrailing",
          }}
        >
          <Text
            font={224}
            fontWeight="black"
            foregroundStyle={palette.accent}
            opacity={0.42}
            offset={{ x: 0, y: -88 }}
          >
            {String(record.day)}
          </Text>
        </ZStack>
      )}
      <VStack alignment="leading" frame={{ width: 312, height: 516 }} spacing={10}>
        <HStack>
          {brand ? (
            <HStack
              padding={{ horizontal: 10, vertical: 6 }}
              spacing={5}
              background={light ? "#FFFFFFDC" : "#17171FDC"}
              clipShape="capsule"
              onTapGesture={remove("brand")}
            >
              <Image systemName="house.fill" foregroundStyle={palette.accent} font={12} />
              <Text font={12} fontWeight="bold" foregroundStyle={palette.fg}>
                {brand.value}
              </Text>
            </HStack>
          ) : null}
          <Spacer />
        </HStack>
        <Spacer />
        {visible.some((e) => e.key !== "brand") ? (
          <VStack
            alignment="leading"
            spacing={7}
            padding={{ horizontal: 16, vertical: 14 }}
            frame={{ width: 312, alignment: "leading" }}
            background={onRemove ? undefined : light ? "#FFFFFFE6" : "#17171FE6"}
            glassEffect={onRemove ? shape : undefined}
            clipShape={shape}
            offset={{ x: 0, y: clamp(cardOffsetY + drag) }}
            gesture={
              onCardOffsetYChange
                ? DragGesture({ minDistance: 6 })
                    .onChanged((v) => setDrag(v.translation.height))
                    .onEnded((v) => {
                      onCardOffsetYChange(clamp(cardOffsetY + v.translation.height))
                      setDrag(0)
                    })
                : undefined
            }
          >
            {visible
              .filter((e) => e.key === "date" || e.key === "name")
              .map((e) => (
                <Text
                  key={e.key}
                  font={e.key === "date" ? 12 : 20}
                  lineLimit={2}
                  foregroundStyle={palette.fg}
                  fontWeight={e.key === "date" ? "medium" : "bold"}
                  onTapGesture={remove(e.key)}
                >
                  {e.value}
                </Text>
              ))}
            {metrics.length ? (
              <HStack spacing={10}>
                {metrics.map((e) => (
                  <HStack key={e.key} spacing={2} onTapGesture={remove(e.key)}>
                    <Text
                      font={metrics.length > 4 ? 16 : 20}
                      lineLimit={1}
                      fontWeight="bold"
                      foregroundStyle={palette.fg}
                    >
                      {e.value}
                    </Text>
                    <Text font={10} lineLimit={1} foregroundStyle={palette.fg}>
                      {e.unit}
                    </Text>
                  </HStack>
                ))}
              </HStack>
            ) : null}
            {visible
              .filter((e) => e.key === "note")
              .map((e) => (
                <Text
                  key={e.key}
                  font={14}
                  lineLimit={3}
                  foregroundStyle={palette.fg}
                  onTapGesture={remove(e.key)}
                >
                  {e.value}
                </Text>
              ))}
          </VStack>
        ) : null}
      </VStack>
    </ZStack>
  )
}

export function SharePosterSheet({
  record,
  sessions,
  locale,
  palette,
  onClose,
  paused,
}: {
  record: DailyTrainingRecord
  sessions: SessionWithLogs[]
  locale: AppLocale
  palette: YoursPalette
  onClose: () => void
  paused: boolean
}) {
  const kinds: PosterKind[] = record.mood ? ["mood", "date", "photo"] : ["date", "photo"]
  const [kind, setKind] = useState<PosterKind>(kinds[0])
  const [hidden, setHidden] = useState<string[]>([])
  const [photo, setPhoto] = useState<UIImage | null>(null)
  const [cardOffsetY, setCardOffsetY] = useState(0)
  const [statusText, setStatusText] = useState("")
  const [saving, setSaving] = useState(false)
  const elements = posterElements(record, sessions, locale)
  const visible = elements.filter((e) => !hidden.includes(e.key))
  const content = { record, visible, kind, photoImage: photo, cardOffsetY, palette }
  function toggleElement(key: string) {
    setHidden((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  }

  async function pickPhoto() {
    try {
      const picked = await Photos.pick({ limit: 1 })
      if (picked && picked.length > 0) {
        const pickedImage = await picked[0].uiImage()
        if (pickedImage) {
          setPhoto(pickedImage)
          setKind("photo")
          setStatusText("")
        }
      }
    } catch {
      setStatusText("未选择照片")
    }
  }

  async function savePoster() {
    if (kind === "photo" && !photo) {
      setStatusText("请先选择照片后再保存")
      return
    }
    setSaving(true)
    setStatusText("正在导出 1080×1728 PNG…")
    try {
      const scale = LAYOUT.posterExportWidth / LAYOUT.posterWidth
      const node = <PosterCanvasContent {...content} paused />
      const pngData = await ImageRenderer.toPNGData(node, { scale })
      const ok = await Photos.savePhoto(pngData, { fileName: `yours-poster-${Date.now()}.png` })
      setStatusText(ok ? "已保存到相册 ✓" : "保存失败，请检查相册权限")
    } catch (err) {
      setStatusText(`导出失败: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScrollView background={palette.surface} tint={palette.accent}>
      <VStack padding={16} spacing={14} frame={{ maxWidth: "infinity" }}>
        <HStack frame={{ maxWidth: 480 }}>
          <Button title="返回" action={onClose} buttonStyle="plain" />
          <Spacer />
          <Text font="headline" foregroundStyle={palette.fg}>
            分享海报
          </Text>
          <Spacer />
          <Button
            title={t(locale, saving ? "sharePosterSaving" : "sharePosterSaveShort")}
            action={savePoster}
            disabled={saving || (kind === "photo" && !photo)}
            buttonStyle="borderedProminent"
          />
        </HStack>
        <HStack padding={4} glassEffect="capsule" spacing={4}>
          {kinds.map((k) => (
            <Button
              key={k}
              buttonStyle="plain"
              action={() => {
                setCardOffsetY(0)
                setStatusText("")
                setKind(k)
                if (k === "photo" && !photo) void pickPhoto()
              }}
            >
              <Text
                padding={{ horizontal: 16, vertical: 7 }}
                font="subheadline"
                fontWeight="semibold"
                background={k === kind ? palette.fg : "#00000000"}
                clipShape="capsule"
                foregroundStyle={k === kind ? palette.bg : palette.fg}
              >
                {t(
                  locale,
                  k === "date"
                    ? "sharePosterKindDate"
                    : k === "photo"
                      ? "sharePosterKindPhoto"
                      : "sharePosterKindMood",
                )}
              </Text>
            </Button>
          ))}
        </HStack>
        <PosterCanvasContent
          {...content}
          paused={paused}
          onCardOffsetYChange={setCardOffsetY}
          onRemove={toggleElement}
        />
        {kind === "photo" ? <Button title={photo ? "换一张" : "选照片"} action={pickPhoto} /> : null}
        {statusText ? (
          <Text font="caption" foregroundStyle={palette.fg}>
            {statusText}
          </Text>
        ) : null}
        {hidden.length ? (
          <ScrollView axes="horizontal" frame={{ maxWidth: 340 }}>
            <HStack spacing={6}>
              {elements
                .filter((e) => hidden.includes(e.key))
                .map((e) => (
                  <Button
                    key={e.key}
                    title={"+ " + t(locale, e.label)}
                    buttonStyle="bordered"
                    action={() => toggleElement(e.key)}
                  />
                ))}
            </HStack>
          </ScrollView>
        ) : (
          <Text font="caption" foregroundStyle={palette.muted}>
            轻点隐藏元素，拖动调整卡片位置
          </Text>
        )}
        <Spacer minLength={90} />
      </VStack>
    </ScrollView>
  )
}
