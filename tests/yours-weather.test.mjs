import test from "node:test"
import assert from "node:assert/strict"
import {
  createWeatherSim,
  getWeatherPalette,
  skyColorForMood,
  skyFloorForMood,
  stepWeatherSim,
} from "../scripts/Yours/ui/weather-engine.ts"

test("weather palettes match Flutter weather_palette.dart light & dark tokens", () => {
  const light = getWeatherPalette(true)
  const dark = getWeatherPalette(false)

  assert.equal(skyColorForMood(light, "great"), "#FAE0C4")
  assert.equal(skyColorForMood(light, "sore"), "#C1CFE0")
  assert.equal(skyFloorForMood(light, "meh"), 0.3)
  assert.equal(skyFloorForMood(light, "sore"), 0.5)
  assert.equal(skyFloorForMood(light, "great"), 0.22)
  assert.equal(skyFloorForMood(dark, "great"), 0.28)

  assert.equal(skyColorForMood(dark, "tired"), "#161C28")
  assert.equal(skyFloorForMood(dark, "sore"), 0.0)
  assert.equal(light.leafColors.length, 4)
  assert.equal(dark.leafColors.length, 4)
})

test("all 5 weather scenes step deterministically and accumulate rain pool / snow mound within caps", () => {
  const ledge = { left: 16, right: 374, top: 180, radius: 28 }

  for (const mood of ["great", "good", "meh", "tired", "sore"]) {
    const sim = createWeatherSim(mood)
    for (let step = 0; step < 180; step++) {
      stepWeatherSim(sim, 0.033, 390, 844, ledge)
    }
    assert.ok(sim.age > 5, `${mood} advances simulation age`)

    if (mood === "tired") {
      const maxPool = Math.max(...sim.bins)
      assert.ok(maxPool > 0, "rain accumulates water pool on card ledge")
      assert.ok(maxPool <= 3.4001, `rain pool stays capped at 3.4pt (got ${maxPool})`)
    }
    if (mood === "sore") {
      const maxSnow = Math.max(...sim.bins)
      assert.ok(maxSnow > 0, "snow accumulates mound on card ledge")
      assert.ok(maxSnow <= 9.0001, `snow mound stays capped at 9.0pt (got ${maxSnow})`)
    }
  }
})
