import { AppEvents, Notification, Script } from "scripting"
import { uiText, type AppLocale } from "../l10n/index"
import type { KeyValueStore } from "../transfer/preferences"
import type { WorkoutSessionController } from "../workout/session-controller"
import { restAlerts } from "../workout/rest-alerts"
import { ALERT_KEY, captureWorkout, claimWriter, openReminder, RESUME_KEY, restKey } from "../workout/resume"

export const canMinimize = Script.supportsMinimization?.() ?? false
let launchKey: unknown = Notification.current?.request.content.userInfo?.yoursRest

// Script visibility and app visibility are independent: opening another script
// does not put Scripting in the background. Listen before the first DB await.
export function watchWorkout(store: KeyValueStore, ui: {
  locale: () => AppLocale
  present: (open: boolean) => void
  pause: (paused: boolean) => void
  stale: () => void
  alertFailed: () => void
}) {
  let live = true
  const writer = claimWriter(store, () => { if (live) ui.stale() })
  const current = () => live && writer.current()
  let controller: WorkoutSessionController | undefined
  let pendingKey = launchKey
  launchKey = undefined
  let active = true
  let minimized = canMinimize && Script.isMinimized()
  let presented = false
  let enabled = store.get(ALERT_KEY) === true
  let previous: string | undefined
  let manageAlerts = enabled
  const notify = restAlerts(Notification, (r, seconds) => Notification.schedule({
    title: r.title, body: r.body, userInfo: { yoursRest: r.key },
    trigger: new TimeIntervalNotificationTrigger({ timeInterval: seconds, repeats: false }),
  }), current, ui.alertFailed)

  function save() {
    if (!controller || !current()) return
    const point = captureWorkout(controller, presented)
    const serialized = JSON.stringify(point)
    if (serialized === previous) return
    if (point) store.set(RESUME_KEY, point)
    else store.remove(RESUME_KEY)
    previous = serialized
    if (!manageAlerts) return
    const key = enabled && restKey(controller)
    const timer = controller.restTimer
    const ref = timer.targetFlat != null ? controller.flatSets[timer.targetFlat] : null
    if (!key || !ref || timer.deadlineMs <= Date.now()) {
      void notify(null)
      return
    }
    const action = controller.actions[ref.exerciseIndex]
    const set = `${ref.setIndex}/${action.targetSets}`
    void notify({ key, deadline: timer.deadlineMs,
      title: uiText(ui.locale(), "休息结束，继续训练", "Rest over · Resume workout", "休憩終了・トレーニング再開"),
      body: `${action.exerciseName} · ${uiText(ui.locale(), `第 ${set} 组`, `Set ${set}`, `${set} セット`)}`,
    })
  }
  function show(open: boolean) {
    presented = open
    ui.present(open)
    save()
  }
  function updateVisibility() {
    if (!current()) return
    const paused = minimized || !active
    if (!paused && controller) {
      const r = controller.restTimer
      // Do not replay the foreground vibration when returning after expiry.
      if (r.active && Date.now() >= r.deadlineMs) r.overtimeTriggered = true
      if (enabled && openReminder(controller, pendingKey)) show(true)
      pendingKey = undefined
    }
    ui.pause(paused)
    save()
  }
  const removeMinimize = canMinimize ? Script.onMinimize(() => {
    minimized = true
    updateVisibility()
  }) : undefined
  const removeResume = Script.onResume(event => {
    minimized = canMinimize && !event.resumeFromMinimized && Script.isMinimized()
    pendingKey = event.notificationInfo?.request.content.userInfo?.yoursRest ?? pendingKey
    updateVisibility()
  })
  function phase(value: string) {
    active = value === "active"
    updateVisibility()
  }
  AppEvents.scenePhase.addListener(phase)
  return {
    current, guard: writer.guard, save, show,
    visible: () => active && !minimized && current(),
    bind(c: WorkoutSessionController, open: boolean) {
      controller = c
      presented = open
      ui.present(open)
      updateVisibility()
    },
    setAlerts(value: boolean) {
      if (!current()) return
      manageAlerts = true
      enabled = value
      store.set(ALERT_KEY, value)
      previous = undefined
      save()
    },
    async reset() {
      if (!current()) return
      controller = undefined
      store.remove(RESUME_KEY)
      if (manageAlerts) await notify(null)
    },
    dispose() {
      live = false
      removeMinimize?.()
      removeResume()
      AppEvents.scenePhase.removeListener(phase)
    },
  }
}
