import assert from 'node:assert/strict'
import test from 'node:test'
import { moodOrbit } from '../src/Yours/ui/mood-orbit.ts'

test('home mood sprites stay above the card throughout drift and rotation', () => {
  for (const width of [240, 320, 390, 768, 942, 1440]) {
    for (const viewport of [240, 375, 660, 740, 1200]) {
      const height = Math.min(132, viewport * 0.2)
      let right = 0
      for (const [i, diameter] of [118, 92, 150, 100, 112].entries()) {
        const { size, x, y, travel } = moodOrbit(width, height, i, diameter)
        const angle = Math.PI / 30
        const edge = size * (Math.sin(angle) + Math.cos(angle)) / 2
        const vertical = edge + Math.min(10, travel)
        const horizontal = edge + Math.min(14, travel)
        assert.ok(travel > 0 && size > 0)
        assert.ok(y >= vertical && y + vertical <= height)
        assert.ok(x - horizontal >= right)
        right = x + horizontal
      }
      assert.ok(right <= width - Math.min(60, width * 0.2))
    }
  }
})
