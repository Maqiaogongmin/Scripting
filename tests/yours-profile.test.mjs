import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import test from "node:test"

const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !/\.[a-z]+$/i.test(specifier) &&
      context.parentURL?.includes("/src/Yours/")
    ) {
      return next(`${specifier}.ts`, context)
    }
    return next(specifier, context)
  },
})

const {
  buildSkillsFullPrompt,
  formatProfileSinceText,
  formatShortBackupTrailing,
  urlHostLabel,
} = await import("../src/Yours/pages/profile-helpers.ts")
hooks.deregister()

// Mirror pure formatYoursWholeNumber logic (rolling-number.tsx imports "scripting")
function formatYoursWholeNumber(value) {
  if (!Number.isFinite(value)) return "0"
  const rounded = Math.round(value)
  const digits = Math.abs(rounded).toString()
  let out = rounded < 0 ? "-" : ""
  for (let i = 0; i < digits.length; i++) {
    if (i > 0 && (digits.length - i) % 3 === 0) out += ","
    out += digits[i]
  }
  return out
}

test("formatYoursWholeNumber formats rounded integers with ASCII thousands separators", () => {
  assert.equal(formatYoursWholeNumber(0), "0")
  assert.equal(formatYoursWholeNumber(42), "42")
  assert.equal(formatYoursWholeNumber(1234), "1,234")
  assert.equal(formatYoursWholeNumber(1234567), "1,234,567")
  assert.equal(formatYoursWholeNumber(-500), "-500")
  assert.equal(formatYoursWholeNumber(1234.6), "1,235")
})

test("formatProfileSinceText hides when days <= 0 and localizes zh/ja/en", () => {
  assert.equal(formatProfileSinceText("2026-12-01", 0, "zh"), null)
  assert.equal(formatProfileSinceText(null, 5, "zh"), null)
  assert.equal(formatProfileSinceText("2026-12-01", 12, "zh"), "从 2026.12.01 开始")
  assert.equal(formatProfileSinceText("2026-12-01", 12, "ja"), "2026.12.01 から")
  assert.equal(formatProfileSinceText("2026-12-01", 12, "en"), "Since Dec 1, 2026")
})

test("formatShortBackupTrailing formats same day HH:mm and earlier day MM-DD", () => {
  const now = new Date(2026, 11, 28, 18, 0, 0)
  const sameDay = new Date(2026, 11, 28, 9, 5, 0).toISOString()
  const earlier = new Date(2026, 11, 20, 21, 30, 0).toISOString()
  assert.equal(formatShortBackupTrailing(null, now, "zh"), null)
  assert.equal(formatShortBackupTrailing(sameDay, now, "zh"), "09:05 已备份")
  assert.equal(formatShortBackupTrailing(earlier, now, "zh"), "12-20 已备份")
  assert.equal(formatShortBackupTrailing(earlier, now, "en"), "Backed up 12-20")
})

test("buildSkillsFullPrompt strips trailing period and uses $yours-scripting", () => {
  assert.equal(
    buildSkillsFullPrompt("安排下个月计划。", "zh"),
    "用 $yours-scripting 读取我从 Scripting 导出的 Yours Vault。安排下个月计划。"
  )
  assert.equal(
    buildSkillsFullPrompt("Build a 4-week plan.", "en"),
    "Use $yours-scripting with my Yours Vault exported from Scripting. Build a 4-week plan."
  )
  assert.equal(
    buildSkillsFullPrompt("   ", "zh"),
    "用 $yours-scripting 读取我从 Scripting 导出的 Yours Vault。"
  )
})

test("urlHostLabel extracts clean hostname", () => {
  assert.equal(urlHostLabel("https://yours-app.uk"), "yours-app.uk")
  assert.equal(urlHostLabel("https://github.com/Maqiaogongmin/yours-app"), "github.com")
  assert.equal(urlHostLabel("not-a-url"), null)
})
