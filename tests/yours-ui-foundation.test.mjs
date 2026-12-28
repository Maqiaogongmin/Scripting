import test from "node:test"
import assert from "node:assert/strict"
import {
  BRAND_ICON_PNG_BASE64,
  getTabSvgCode,
  TAB_SVG_TEMPLATES,
} from "../scripts/Yours/assets/icons.ts"
import {
  brandMarkRadius,
  DARK_PALETTE,
  LAYOUT,
  LIGHT_PALETTE,
  RADII,
  TYPOGRAPHY,
} from "../scripts/Yours/ui/theme.ts"

test("theme tokens match Flutter redesign_theme.dart and yours_design_tokens.dart", () => {
  assert.equal(LIGHT_PALETTE.bg, "#FFFFFF")
  assert.equal(LIGHT_PALETTE.surface, "#F6F6F7")
  assert.equal(LIGHT_PALETTE.border, "#E6E6E9")
  assert.equal(LIGHT_PALETTE.accent, "#D86F32")
  assert.equal(LIGHT_PALETTE.accentSoft, "#D86F3224")
  assert.equal(LIGHT_PALETTE.controlOverlay, "#EFEFF1")

  assert.equal(DARK_PALETTE.bg, "#17171F")
  assert.equal(DARK_PALETTE.surface, "#242431")
  assert.equal(DARK_PALETTE.panel, "#1D1D28")
  assert.equal(DARK_PALETTE.accent, "#E8793A")
  assert.equal(DARK_PALETTE.danger, "#ED3B4D")
  assert.equal(DARK_PALETTE.success, "#5FAA73")

  assert.equal(RADII.card, 24)
  assert.equal(RADII.button, 18)
  assert.equal(RADII.sheet, 28)
  assert.equal(RADII.status, 999)

  assert.equal(LAYOUT.pageInset, 16)
  assert.equal(LAYOUT.cardPadding, 18)
  assert.equal(LAYOUT.workoutMaxWidth, 460)
  assert.equal(LAYOUT.workoutTitleFontSize, 17)
  assert.equal(TYPOGRAPHY.pageTitle, 28)
  assert.equal(TYPOGRAPHY.workoutNumber, 38)
  assert.equal(Math.round(brandMarkRadius(40) * 100) / 100, 8.95)
})

test("embedded original Tab SVGs and brand PNG are valid", () => {
  for (const key of ["home", "plan", "exercises", "profile"]) {
    assert.ok(TAB_SVG_TEMPLATES[key].includes("currentColor"), `${key} template uses currentColor`)
    assert.match(TAB_SVG_TEMPLATES[key], /width="23" height="23" viewBox="0 0 96 96"/, `${key} has a native tab-sized bitmap`)
    const colored = getTabSvgCode(key, "#D86F32")
    assert.ok(!colored.includes("currentColor"), `${key} replaces all currentColor`)
    assert.ok(colored.includes("#D86F32"), `${key} injects requested hex color`)
    assert.ok(colored.includes('stroke-opacity="0.72"'), `${key} preserves sub-path stroke opacity`)
  }

  const pngBytes = Buffer.from(BRAND_ICON_PNG_BASE64, "base64")
  assert.equal(pngBytes[0], 0x89)
  assert.equal(pngBytes[1], 0x50)
  assert.equal(pngBytes[2], 0x4e)
  assert.equal(pngBytes[3], 0x47)
})
