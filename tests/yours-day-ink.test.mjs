import assert from 'node:assert/strict'
import test from 'node:test'
import { dayTouch, FADE_MS, inkFrame } from '../src/Yours/ui/day-ink.ts'

function fixture(t, record = true) {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const events = []
  const { onEvent, cancel } = dayTouch(point => events.push(point), () => events.push('release'),
    record ? () => events.push('detail') : undefined, record ? () => events.push('poster') : undefined)
  const send = (phase, timestamp, height = 0, touchId = 'A') => onEvent({
    phase, timestamp, touchId, startLocation: { x: 31, y: 47 }, translation: { width: 0, height },
  })
  send('began', 0)
  assert.deepEqual(events, [{ x: 31, y: 47 }])
  return { events, send, cancel, tick: ms => t.mock.timers.tick(ms) }
}

test('stationary touch shows ink before any move, then opens the poster only once', t => {
  const { events, send, tick } = fixture(t)
  send('began', 10, 0, 'B')
  send('ended', 20, 0, 'B')
  tick(499)
  assert.equal(events.length, 1)
  tick(1)
  send('ended', 720)
  assert.deepEqual(events.slice(1), ['release', 'poster'])
})

test('short tap opens details, scroll and system cancellation never open anything', t => {
  const { events, send, tick } = fixture(t)
  send('ended', 105)
  send('began', 150)
  send('moved', 200, 12)
  send('moved', 230, 0)
  send('ended', 250)
  send('began', 300)
  send('cancelled', 360)
  tick(900)
  assert.deepEqual(events.filter(e => typeof e === 'string'), ['release', 'detail', 'release', 'release'])
})

test('a date change cancels a pending hold; late release cannot double-commit', t => {
  const { events, send, tick, cancel } = fixture(t)
  cancel()
  tick(600)
  assert.equal(events.length, 1)
  send('began', 700)
  send('ended', 1220)
  tick(600)
  assert.deepEqual(events.slice(2), ['release', 'poster'])
})

test('rest day has visual feedback without a poster or detail action', t => {
  const { events, send, tick } = fixture(t, false)
  tick(800)
  send('ended', 800)
  assert.deepEqual(events.slice(1), ['release'])
})

test('ink expands from the touch, covers the far corner, fades without shrinking', () => {
  for (const [w, h] of [[208, 64], [346, 150], [694, 184], [1100, 108]]) {
    for (const point of [{ x: 18, y: 15 }, { x: w/2, y: h/2 }, { x: w-25, y: h-24 }]) {
      const frame = (now, release) => inkFrame({ point, start: 0, release }, w, h, now)
      const start = frame(0), middle = frame(180), full = frame(440)
      assert.equal(start.x, point.x)
      assert.equal(start.y, point.y)
      assert.ok(start.radius < middle.radius && middle.radius < full.radius)
      assert.ok(start.alpha < middle.alpha && middle.alpha < full.alpha)
      for (const x of [0, w]) for (const y of [0, h]) assert.ok(Math.hypot(x-point.x, y-point.y) < full.radius)
      assert.equal(frame(220, 180).radius, middle.radius)
      assert.ok(frame(220, 180).alpha < middle.alpha)
      assert.equal(frame(180 + FADE_MS, 180).alpha, 0)
    }
  }
})
