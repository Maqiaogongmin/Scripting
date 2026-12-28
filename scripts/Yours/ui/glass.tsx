// Native Liquid Glass wrappers, floating tab bar / iPad sidebar, hold-to-delete button,
// and glass segmented tabs. Relies on iOS 26+ native glassEffect — no fake blur stacking.

import {
  Button,
  GlassEffectContainer,
  HStack,
  Image,
  LongPressGesture,
  RoundedRectangle,
  Spacer,
  Text,
  VStack,
  ZStack,
  useState,
  type VirtualNode,
} from "scripting"
import { LAYOUT, RADII, type YoursPalette } from "./theme"

export type AppTabKey = "home" | "plan" | "exercises" | "profile"

export interface TabItemSpec {
  key: AppTabKey
  label: string
  icon: string
}

type GlassChild = VirtualNode | null | undefined | boolean

export function YoursGlassCard({
  children,
  padding = LAYOUT.cardPadding,
  radius = RADII.card,
  glass = false,
  palette,
}: {
  children?: GlassChild | GlassChild[]
  padding?: number
  radius?: number
  glass?: boolean
  palette: YoursPalette
}) {
  const normalized = Array.isArray(children)
    ? children.filter((c): c is VirtualNode => c != null && typeof c !== "boolean")
    : children != null && typeof children !== "boolean"
      ? children
      : undefined
  return (
    <VStack
      alignment="leading"
      spacing={LAYOUT.compactGap}
      padding={padding}
      background={glass ? undefined : palette.surface}
      glassEffect={glass ? {type:"rect",cornerRadius:radius} : undefined}
      clipShape={glass ? undefined : { type: "rect", cornerRadius: radius }}
    >
      {normalized}
    </VStack>
  )
}

export function YoursGlassTabs<T extends string>({
  options,
  selected,
  onSelect,
  palette,
}: {
  options: readonly { value: T; label: string }[]
  selected: T
  onSelect: (value: T) => void
  palette: YoursPalette
}) {
  return (
    <HStack
      spacing={4}
      padding={4}
      background={palette.panel}
      clipShape={{ type: "capsule", style: "continuous" }}
    >
      {options.map((opt) => {
        const active = opt.value === selected
        return (
          <Button
            key={opt.value}
            action={() => onSelect(opt.value)}
            buttonStyle="plain"
            frame={{ maxWidth: "infinity", minHeight: 34 }}
          >
            <Text
              font="subheadline"
              fontWeight={active ? "semibold" : "regular"}
              foregroundStyle={active ? palette.fg : palette.muted}
              padding={{ horizontal: 10, vertical: 6 }}
              frame={{ maxWidth: "infinity" }}
              background={active ? palette.elevated : "clear"}
              clipShape={{ type: "capsule", style: "continuous" }}
              shadow={active ? { color: "#00000014", radius: 3, y: 1 } : undefined}
            >
              {opt.label}
            </Text>
          </Button>
        )
      })}
    </HStack>
  )
}

export function YoursFloatingTabBar({
  items,
  selected,
  onSelect,
  palette,
}: {
  items: readonly TabItemSpec[]
  selected: AppTabKey
  onSelect: (key: AppTabKey) => void
  palette: YoursPalette
}) {
  return (
    <GlassEffectContainer spacing={10}>
      <HStack
        spacing={4}
        padding={{ horizontal: 10, vertical: 6 }}
        frame={{ height: LAYOUT.tabBarHeight }}
        background={palette.surface}
        clipShape={{ type: "rect", cornerRadius: RADII.tabCapsule }}
        glassEffect={true}
        shadow={{ color: "#00000033", radius: 14, y: 6 }}
      >
        {items.map((item) => {
          const active = item.key === selected
          return (
            <Button
              key={item.key}
              action={() => onSelect(item.key)}
              buttonStyle="plain"
              frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
            >
              <VStack
                spacing={2}
                frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
                background={active ? palette.accentSoft : "clear"}
                clipShape={{ type: "capsule", style: "continuous" }}
              >
                <Image
                  systemName={item.icon}
                  font="title3"
                  foregroundStyle={active ? palette.accent : palette.muted}
                />
                <Text
                  font="caption2"
                  fontWeight={active ? "semibold" : "regular"}
                  foregroundStyle={active ? palette.accent : palette.muted}
                >
                  {item.label}
                </Text>
              </VStack>
            </Button>
          )
        })}
      </HStack>
    </GlassEffectContainer>
  )
}

export function YoursSideTabBar({
  items,
  selected,
  onSelect,
  palette,
}: {
  items: readonly TabItemSpec[]
  selected: AppTabKey
  onSelect: (key: AppTabKey) => void
  palette: YoursPalette
}) {
  return (
    <VStack
      spacing={12}
      padding={{ vertical: 20, horizontal: 10 }}
      frame={{ width: LAYOUT.sidebarWidth, maxHeight: "infinity" }}
      background={palette.panel}
    >
      {items.map((item) => {
        const active = item.key === selected
        return (
          <Button key={item.key} action={() => onSelect(item.key)} buttonStyle="plain">
            <VStack
              spacing={4}
              padding={{ vertical: 10, horizontal: 6 }}
              frame={{ maxWidth: "infinity" }}
              background={active ? palette.accentSoft : "clear"}
              clipShape={{ type: "rect", cornerRadius: 14 }}
            >
              <Image
                systemName={item.icon}
                font="title3"
                foregroundStyle={active ? palette.accent : palette.muted}
              />
              <Text
                font="caption"
                fontWeight={active ? "bold" : "regular"}
                foregroundStyle={active ? palette.fg : palette.muted}
              >
                {item.label}
              </Text>
            </VStack>
          </Button>
        )
      })}
      <Spacer />
    </VStack>
  )
}

/**
 * Hold-to-confirm destructive action button (never downgrades delete to a single tap).
 */
export function YoursHoldButton({
  title,
  onConfirm,
  palette,
}: {
  title: string
  onConfirm: () => void
  palette: YoursPalette
}) {
  const [pressing, setPressing] = useState(false)
  return (
    <ZStack
      frame={{ maxWidth: "infinity", minHeight: 44 }}
      background={pressing ? palette.danger : "#C94A3A22"}
      clipShape={{ type: "rect", cornerRadius: RADII.button }}
      gesture={LongPressGesture({ minDuration: 750 }).onChanged((val) => {
        setPressing(Boolean(val))
      }).onEnded(() => {
        setPressing(false)
        onConfirm()
      })}
    >
      <Text
        font="subheadline"
        fontWeight="semibold"
        foregroundStyle={pressing ? "#FFFFFF" : palette.danger}
      >
        {pressing ? "继续按住确认…" : title}
      </Text>
    </ZStack>
  )
}

export function YoursMetricPill({
  label,
  value,
  palette,
  accent,
}: {
  label: string
  value: string
  palette: YoursPalette
  accent?: `#${string}`
}) {
  return (
    <VStack
      alignment="leading"
      spacing={2}
      padding={{ horizontal: 12, vertical: 8 }}
      frame={{ maxWidth: "infinity", alignment: "leading" }}
      background={palette.panel}
      clipShape={{ type: "rect", cornerRadius: RADII.compactInput }}
    >
      <Text font="caption" foregroundStyle={palette.muted}>
        {label}
      </Text>
      <Text
        font="headline"
        fontWeight="bold"
        foregroundStyle={accent ?? palette.fg}
        monospacedDigit={true}
      >
        {value}
      </Text>
    </VStack>
  )
}

export function YoursSectionSpacer() {
  return <RoundedRectangle cornerRadius={0} fill="clear" frame={{ height: 6 }} />
}
