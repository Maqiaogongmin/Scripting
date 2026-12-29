// The host returns a success flag, not a notification ID. Look up only
// our own tagged requests and serialize replacements across quick +/- taps.
interface Request {
  identifier: string
  content: { userInfo?: Record<string, unknown> | null }
}
export interface Reminder { key: string; deadline: number; title: string; body: string }
interface Alerts {
  getAllPendingsOfCurrentScript(): Promise<Request[]>
  getAllDeliveredsOfCurrentScript(): Promise<{ request: Request }[]>
  removePendings(ids: string[]): Promise<void>
  removeDelivereds(ids: string[]): Promise<void>
}
export function restAlerts(api: Alerts, schedule: (r: Reminder, seconds: number) => Promise<boolean>,
  current: () => boolean, failed: () => void) {
  let wanted: string | null | undefined
  let queue = Promise.resolve()
  let revision = 0
  return (r: Reminder | null) => {
    const key = r?.key ?? null
    if (wanted === key) return queue
    wanted = key
    const ticket = ++revision
    const latest = () => ticket === revision && current()
    queue = queue.then(async () => {
      if (!latest()) return
      const [pending, delivered] = await Promise.all([
        api.getAllPendingsOfCurrentScript(), api.getAllDeliveredsOfCurrentScript(),
      ])
      if (!latest()) return
      let kept = false
      const remove: string[] = []
      for (const p of pending) {
        const k = p.content.userInfo?.yoursRest
        if (typeof k !== "string") continue
        if (k === key && !kept) kept = true
        else remove.push(p.identifier)
      }
      const clear = delivered.filter(({ request }) => typeof request.content.userInfo?.yoursRest === "string")
        .map(({ request }) => request.identifier)
      if (remove.length) await api.removePendings(remove)
      if (clear.length && latest()) await api.removeDelivereds(clear)
      if (!latest() || !r || kept) return
      const seconds = (r.deadline - Date.now()) / 1000
      if (seconds > 0 && !await schedule(r, seconds)) throw new Error("Reminder unavailable")
    }).catch(() => {
      if (latest()) {
        wanted = undefined
        failed()
      }
    })
    return queue
  }
}
