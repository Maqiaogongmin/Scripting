import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'

const callbacks = new Map()
function listen(key, callback) {
  assert.equal(callbacks.has(key), false)
  callbacks.set(key, callback)
  return () => callbacks.delete(key)
}
let minimized = false
let pending = []
const api = globalThis.mockYoursHost = {
  AppEvents: { scenePhase: {
    addListener: f => listen('phase', f),
    removeListener: f => { assert.equal(f, callbacks.get('phase')); callbacks.delete('phase') },
  } },
  Script: {
    supportsMinimization: () => true,
    isMinimized: () => minimized,
    onMinimize: f => listen('hide', f),
    onResume: f => listen('resume', f),
  },
  Notification: {
    current: null,
    getAllPendingsOfCurrentScript: async () => pending,
    getAllDeliveredsOfCurrentScript: async () => [],
    removePendings: async ids => { pending = pending.filter(p => !ids.includes(p.identifier)) },
    schedule: async content => {
      pending.push({ identifier: content.userInfo.yoursRest, content })
      return true
    },
  },
}
globalThis.TimeIntervalNotificationTrigger = class { constructor(options) { Object.assign(this, options) } }
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'scripting') return next('data:text/javascript,export const {Script,Notification,AppEvents}=globalThis.mockYoursHost', context)
    if (/^\.\.?\//.test(specifier) && !specifier.endsWith('.ts') && context.parentURL.includes('/src/Yours/')) return next(specifier + '.ts', context)
    return next(specifier, context)
  },
})
const { watchWorkout } = await import('../src/Yours/runtime/workout-lifecycle.ts')
const { WorkoutSessionController } = await import('../src/Yours/workout/session-controller.ts')
const { createMemoryStore } = await import('../src/Yours/transfer/preferences.ts')
const { RESUME_KEY, restKey } = await import('../src/Yours/workout/resume.ts')
hooks.deregister()
const settle = () => new Promise(resolve => setImmediate(resolve))

test('script minimize and app phase are independent; prompt routes once, no duplicate listener or late buzz', async () => {
  const store = createMemoryStore()
  let paused, shown, failures = 0
  const watch = watchWorkout(store, {
    locale: () => 'zh', pause: p => { paused = p }, present: s => { shown = s },
    alertFailed: () => failures++, stale: assert.fail,
  })
  const c = new WorkoutSessionController({ repo: { saveSetLog: async input => ({ ...input, id: 123 }) },
    onChange: watch.save, onRestOvertimeHaptic: assert.fail })
  c.load({ id: 12, syncId: 'abc', startedAt: Math.floor(Date.now()/1000), endedAt: null,
    actionsSnapshot: [{ exerciseName: 'Bench', targetSets: 5, restSeconds: 120 }] }, [], [])
  watch.bind(c, true)
  await c.submitSet(0, 1)
  await settle()
  assert.equal(pending.length, 0)
  watch.setAlerts(true)
  await settle()
  assert.equal(pending.length, 1)
  assert.equal(pending[0].content.trigger.repeats, false)
  assert.match(pending[0].content.body, /2\/5/)
  const key = restKey(c)
  watch.show(false)
  c.jumpToFlat(3)
  for (let i = 0; i < 10; i++) {
    minimized = true
    callbacks.get('hide')()
    assert.equal(paused, true)
    callbacks.get('phase')('background')
    callbacks.get('phase')('active')
    assert.equal(paused, true)
    minimized = false
    callbacks.get('resume')({ resumeFromMinimized: true })
    assert.equal(paused, false)
    assert.equal(c.flatIndex, 3)
    assert.equal(shown, false)
  }
  callbacks.get('phase')('inactive')
  callbacks.get('resume')({ notificationInfo: { request: pending[0] } })
  assert.equal(paused, true)
  callbacks.get('phase')('active')
  assert.equal(shown, true)
  assert.equal(c.flatIndex, 1)
  assert.equal(store.get(RESUME_KEY).visible, true)
  c.jumpToFlat(2)
  callbacks.get('phase')('active')
  assert.equal(c.flatIndex, 2)
  await settle()
  assert.deepEqual(pending.map(p => p.identifier), [key])
  c.adjustRest(15)
  await settle()
  assert.deepEqual(pending.map(p => p.identifier), [restKey(c)])
  watch.setAlerts(false)
  await settle()
  assert.equal(pending.length, 0)
  callbacks.get('phase')('background')
  c.restTimer.deadlineMs = Date.now() - 30000
  callbacks.get('phase')('active')
  c.tickRest()
  assert.equal(failures, 0)
  c.clear()
  assert.equal(store.get(RESUME_KEY), null)
  watch.dispose()
  assert.equal(callbacks.size, 0)
  assert.equal(api.Notification.current, null)
})
