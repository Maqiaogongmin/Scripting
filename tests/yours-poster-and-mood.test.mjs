import assert from "node:assert/strict"
import test from "node:test"
import {
  evalBurstOpacity,
  evalBurstScale,
  evalBurstTiltDeg,
  evalThrowCurve,
  evaluateThrowParticle,
  MOOD_BURST_COUNT,
  MOOD_BURST_MAX_PARTICLES,
  pruneFinishedThrowParticles,
  spawnThrowBurst,
} from "../scripts/Yours/ui/mood-burst-engine.ts"
import {
  movePosterCard,
  zoomPhoto,
  photoPlacement,
  clampPosterCardAnchor,
  computePosterBaseScale,
  computePosterDragPos,
  posterStackSlotAt,
  resolvePosterDragTarget,
} from "../scripts/Yours/ui/poster-stack-math.ts"

test("zoom preserves a panned focal point until the photo hits its edge", () => {
  const image = { width: 1600, height: 900 }
  const crop = { zoom: 1.5, x: 120, y: -60 }
  const enlarged = photoPlacement(image, zoomPhoto(crop, 0.25))
  assert.equal(enlarged.x, 140)
  assert.equal(enlarged.y, -70)
  assert.deepEqual(zoomPhoto(enlarged, -0.25), crop)
  assert.equal(Math.abs(photoPlacement(image, zoomPhoto(crop, -1)).y), 0)
})

test("restored metrics start dragging from the visible edge and keep the exported anchor", () => {
  const saved = { x: 14, bottom: 414 }
  const moved = movePosterCard(saved, 2, 5, 312, 200)
  assert.deepEqual(moved, { x: 16, bottom: 329 })
  assert.deepEqual(movePosterCard(moved, 0, 0, 312, 200), moved)
})

test("long poster pulls keep the release target visible", () => {
  for (const count of [1, 2, 3]) {
    for (let i = 0; i < count; i++) {
      for (const dx of [-1000, -320, 320, 1000]) {
        const pos = computePosterDragPos(i, dx, i, count)
        const target = resolvePosterDragTarget(i, dx, 0, count)
        assert.equal(Math.round(pos) || 0, target)
        assert.equal(posterStackSlotAt(target - pos).opacity, 1)
      }
    }
  }
})

test("photo crop fills the poster at every edge and clamps zoom", () => {
  for (const [width, height] of [[1600, 900], [900, 2000], [340, 544]]) {
    for (const zoom of [0.5, 1, 1.75, 4]) {
      for (const delta of [-10000, 10000]) {
        const p = photoPlacement({ width, height }, { zoom, x: delta, y: delta })
        assert.equal(p.zoom, Math.max(1, Math.min(3, zoom)))
        assert.equal(p.x, Math.sign(delta) * (p.width - 340) / 2)
        assert.equal(p.y, Math.sign(delta) * (p.height - 544) / 2)
        assert.ok(Math.abs(p.width / p.height - width / height) < 1e-9)
      }
    }
  }
})

test("mood-burst-engine matches Flutter yours_mood_picker.dart curve & particle physics", () => {
  assert.equal(evalThrowCurve(0), 0)
  assert.equal(evalThrowCurve(1), 1)
  let prev = 0
  for (let i = 1; i <= 10; i++) {
    const val = evalThrowCurve(i / 10)
    assert.ok(val >= prev, `curve monotonic at ${i / 10}`)
    prev = val
  }

  // Opacity fades in -> holds 1 -> fades out
  assert.equal(evalBurstOpacity(0, 0.7), 0)
  assert.equal(evalBurstOpacity(0.5, 0.7), 1)
  assert.equal(evalBurstOpacity(1.0, 0.7), 0)

  // Scale starts at 0.6 and finishes at 0.75 * target
  assert.equal(evalBurstScale(0, 1.0), 0.6)
  assert.ok(Math.abs(evalBurstScale(1.0, 1.0) - 0.75) < 1e-6)

  // Tilt stays subtle inside ±tilt
  assert.equal(evalBurstTiltDeg(0, 3), 0)
  assert.ok(Math.abs(evalBurstTiltDeg(0.3, 3) - 3) < 1e-6)
  assert.ok(Math.abs(evalBurstTiltDeg(0.65, 3) + 1.95) < 1e-6)

  // Spawn 5 particles and cap at 60
  const list = []
  let seq = 0
  const fixedRng = () => 0.75
  spawnThrowBurst(list, "great", 180, 168, 1000, () => ++seq, fixedRng)
  assert.equal(list.length, MOOD_BURST_COUNT)
  assert.equal(list[0].delayMs, 0)
  assert.equal(list[4].delayMs, 1000)

  // Evaluate active particle: rises upward (y < originY), subtle tilt within ±4 deg
  const ev = evaluateThrowParticle(list[0], 1500)
  assert.ok(ev !== null)
  assert.ok(ev.y < 168, "particle travels upward")
  assert.ok(Math.abs(ev.x - 180) <= 84, "horizontal drift stays within ±84pt")
  assert.ok(Math.abs((ev.rotRad * 180) / Math.PI) <= 4.01, "tilt stays within ±4 deg")

  for (let i = 0; i < 15; i++) {
    spawnThrowBurst(list, "tired", 180, 168, 1000, () => ++seq, fixedRng)
  }
  assert.equal(list.length, MOOD_BURST_MAX_PARTICLES)

  // Pruning removes expired particles
  const remaining = pruneFinishedThrowParticles(list, 10_000)
  assert.equal(remaining, 0)
  assert.equal(list.length, 0)
})

test("poster-stack-math matches Flutter StackSlot.at, scale, drag damp, and 2D anchor clamp", () => {
  assert.deepEqual(posterStackSlotAt(0), { dx: 0, dy: 0, rotDeg: 0, opacity: 1 })
  assert.deepEqual(posterStackSlotAt(-1), { dx: -56, dy: 12, rotDeg: -6, opacity: 1 })
  assert.deepEqual(posterStackSlotAt(1), { dx: 56, dy: 12, rotDeg: 6, opacity: 1 })
  assert.deepEqual(posterStackSlotAt(-2), { dx: -112, dy: 16, rotDeg: -10, opacity: 0 })
  assert.deepEqual(posterStackSlotAt(2), { dx: 112, dy: 16, rotDeg: 10, opacity: 0 })

  const mid = posterStackSlotAt(0.5)
  assert.equal(mid.dx, 28)
  assert.equal(mid.dy, 6)
  assert.equal(mid.rotDeg, 3)
  assert.equal(mid.opacity, 1)

  // Responsive base scale
  assert.equal(computePosterBaseScale(1000, 900), 1.0)
  const narrow = computePosterBaseScale(320, 600)
  assert.ok(narrow >= 0.45 && narrow < 1.0)

  // Drag damping: 0.55 normally, 0.18 at edges
  assert.ok(Math.abs(computePosterDragPos(1, -56, 1, 3) - 1.55) < 1e-6)
  assert.ok(Math.abs(computePosterDragPos(0, 56, 0, 3) - -0.18) < 1e-6)
  assert.ok(Math.abs(computePosterDragPos(2, -56, 2, 3) - 2.18) < 1e-6)

  // Drag target resolution (distance & velocity)
  assert.equal(resolvePosterDragTarget(1, -60, 0, 3), 2)
  assert.equal(resolvePosterDragTarget(1, 60, 0, 3), 0)
  assert.equal(resolvePosterDragTarget(1, -10, -400, 3), 2)
  assert.equal(resolvePosterDragTarget(1, 10, 400, 3), 0)
  assert.equal(resolvePosterDragTarget(1, -10, 0, 3), 1)
  assert.equal(resolvePosterDragTarget(0, 100, 500, 3), 0)
  assert.equal(resolvePosterDragTarget(2, -100, -500, 3), 2)

  // 2D anchor clamping (340 x 544 with card 312 x 120 and minGap 10)
  assert.deepEqual(clampPosterCardAnchor(-50, -50, 312, 120, 10), { x: 10, bottom: 10 })
  assert.deepEqual(clampPosterCardAnchor(100, 500, 312, 120, 10), { x: 18, bottom: 414 })
  assert.deepEqual(clampPosterCardAnchor(14, 14, 312, 120, 10), { x: 14, bottom: 14 })
})
