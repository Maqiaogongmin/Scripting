// Single authoritative theme token table matching Flutter Yours redesign_theme.dart
// and yours_design_tokens.dart (with current working tree workout title 17pt w600).

import type { WorkoutMood } from "../data/models"
import type { ThemeModeSetting } from "../transfer/preferences"

export type HexColor = `#${string}`

export interface YoursPalette {
  brightness: "light" | "dark"
  bg: HexColor
  surface: HexColor
  panel: HexColor
  elevated: HexColor
  fg: HexColor
  muted: HexColor
  subtle: HexColor
  border: HexColor
  accent: HexColor
  accentPressed: HexColor
  accentSoft: HexColor
  danger: HexColor
  success: HexColor
  warn: HexColor
}

export const LIGHT_PALETTE: YoursPalette = {
  brightness: "light",
  bg: "#FFFFFF",
  surface: "#F7F7F7",
  panel: "#F8F8F8",
  elevated: "#FFFFFF",
  fg: "#1F1A17",
  muted: "#6B6B71",
  subtle: "#A2A2A8",
  border: "#EAEAEA",
  accent: "#E8793A",
  accentPressed: "#BF5D26",
  accentSoft: "#E8793A22",
  danger: "#C94A3A",
  success: "#3F8F5B",
  warn: "#B88221",
}

export const DARK_PALETTE: YoursPalette = {
  brightness: "dark",
  bg: "#17171F",
  surface: "#242431",
  panel: "#1D1D28",
  elevated: "#2B2B39",
  fg: "#F2F0ED",
  muted: "#AAA5B6",
  subtle: "#8B8998",
  border: "#383747",
  accent: "#E8793A",
  accentPressed: "#FF8A4D",
  accentSoft: "#E8793A26",
  danger: "#ED3B4D",
  success: "#5FAA73",
  warn: "#E2AA45",
}

export const RADII = {
  card: 20,
  input: 14,
  compactInput: 10,
  button: 14,
  status: 10,
  sheet: 24,
  tabCapsule: 31,
  poster: 18,
} as const

export const LAYOUT = {
  pageInset: 20,
  cardPadding: 16,
  componentGap: 14,
  compactGap: 8,
  formGap: 14,
  tabBarHeight: 62,
  sidebarWidth: 96,
  tabletShortestSide: 700,
  workoutMaxWidth: 460,
  workoutTitleFontSize: 17,
  scrubberHeight: 26,
  posterWidth: 340,
  posterHeight: 544,
  posterExportWidth: 1080,
  posterExportHeight: 1728,
} as const

export function getPalette(themeMode: ThemeModeSetting, systemDark = true): YoursPalette {
  if (themeMode === "light") return LIGHT_PALETTE
  if (themeMode === "dark") return DARK_PALETTE
  return systemDark ? DARK_PALETTE : LIGHT_PALETTE
}

export interface MoodVisualSpec {
  key: WorkoutMood
  tint: HexColor
  lightSky: HexColor
  bgTop: HexColor
  bgBottom: HexColor
  symbol: string
}

export const MOOD_VISUALS: Record<WorkoutMood, MoodVisualSpec> = {
  great: {
    key: "great",
    lightSky: "#FAE0C4",
    tint: "#F5B84B",
    bgTop: "#3B2814",
    bgBottom: "#17141A",
    symbol: "sun.max.fill",
  },
  good: {
    key: "good",
    lightSky: "#EEE0CA",
    tint: "#E8793A",
    bgTop: "#322019",
    bgBottom: "#17171F",
    symbol: "leaf.fill",
  },
  meh: {
    key: "meh",
    lightSky: "#CED3DB",
    tint: "#98A1B3",
    bgTop: "#262B36",
    bgBottom: "#161820",
    symbol: "cloud.fog.fill",
  },
  tired: {
    key: "tired",
    lightSky: "#BEC7D3",
    tint: "#5E86C5",
    bgTop: "#1A263A",
    bgBottom: "#12151D",
    symbol: "cloud.rain.fill",
  },
  sore: {
    key: "sore",
    lightSky: "#C1CFE0",
    tint: "#9EC8E8",
    bgTop: "#1F2D3B",
    bgBottom: "#141820",
    symbol: "snowflake",
  },
}
