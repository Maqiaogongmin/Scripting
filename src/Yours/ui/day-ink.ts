import type { TouchGestureEvent } from "scripting"

type Point = { x: number; y: number }
export type DayInk = { point?: Point; start: number; release?: number }
export const FADE_MS = 140
const HOLD_MS = 500

// A cancelled scroll must not become a tap if it returns to the starting point.
export function dayTouch(begin: (point: Point) => void, release: () => void, tap?: () => void, share?: () => void) {
  let finger: string | undefined
  let started = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  function cancel() {
    if (timer != null) clearTimeout(timer)
    timer = undefined
    finger = undefined
  }
  function finish(action?: () => void) {
    cancel()
    release()
    action?.()
  }
  function onEvent(e: TouchGestureEvent) {
    if (e.phase === "began") {
      if (finger != null) return
      finger = e.touchId
      started = e.timestamp
      begin(e.startLocation)
      if (share) timer = setTimeout(() => finish(share), HOLD_MS)
    } else if (finger === e.touchId) {
      if (e.phase === "cancelled" || Math.hypot(e.translation.width, e.translation.height) > 10) finish()
      else if (e.phase === "ended") finish(e.timestamp - started >= HOLD_MS ? share : tap)
    }
  }
  return { onEvent, cancel }
}

export function inkFrame(ink: DayInk, width: number, height: number, now: number) {
  const { x, y } = ink.point ?? { x: width / 2, y: height / 2 }
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y))
  const age = Math.max(0, (ink.release ?? now) - ink.start)
  const t = Math.min(1, age / 440)
  const fade = ink.release == null ? 1 : Math.max(0, 1 - (now - ink.release) / FADE_MS)
  return { x, y, radius: 12 + reach * 1.16 * (1 - (1 - t) ** 2), alpha: (0.48 + 0.52 * Math.min(1, age / 230)) * fade }
}
