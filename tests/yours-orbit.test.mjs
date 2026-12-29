import assert from 'node:assert/strict'
import test from 'node:test'
import { moodOrbit } from '../src/Yours/ui/mood-orbit.ts'

test('two sprites above, one at left, two behind the glass across window sizes', () => {
  for (const width of [240, 320, 390, 768, 942, 1440]) {
    for (const sky of [48, 75, 132]) {
      for (const card of [80, 100, 140]) {
        const [left, right, center, edge, back] = [118, 92, 150, 100, 112].map(
          (d, i) => moodOrbit(width, sky, card, i, d))
        for (const sprite of [left, right]) {
          assert.ok(sprite.y + 10 * sprite.scale < 0)
          assert.ok(sprite.y - 10 * sprite.scale - sprite.size * 0.55 >= -sky - 12)
        }
        assert.ok(edge.x < edge.size / 2 && edge.x > 0)
        for (const sprite of [center, back]) {
          assert.ok(sprite.y - 10 * sprite.scale > 0 && sprite.y + 10 * sprite.scale < card)
          assert.ok(sprite.x > width / 3 && sprite.x + 14 * sprite.scale < width - 16)
        }
        assert.ok(center.x < back.x && center.size > back.size)
      }
    }
  }
})
