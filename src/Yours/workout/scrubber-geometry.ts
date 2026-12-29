// Pure TypeScript port of Flutter ScrubberGeometry (yours_workout_scrubber.dart:19-95).
// Single source of truth shared between YoursWorkoutScrubber UI and unit tests.

export interface ScrubberSegRect {
  x: number
  y: number
  width: number
  height: number
}

export interface ScrubberGeometry {
  width: number
  segs: ScrubberSegRect[]
  centers: number[]
  isEmpty: boolean
  minX: number
  maxX: number
  clampX: (x: number) => number
  xFor: (pos: number) => number
  posFor: (x: number) => number
}

export function computeScrubberGeometry(
  width: number,
  setsPerExercise: readonly number[],
  options?: { padX?: number; gapIn?: number; gapOut?: number },
): ScrubberGeometry {
  const padX = options?.padX ?? 6
  const gapIn = options?.gapIn ?? 2
  const gapOut = options?.gapOut ?? 5
  const segs: ScrubberSegRect[] = []
  const centers: number[] = []

  if (setsPerExercise.length > 0 && width > padX * 2) {
    const total = setsPerExercise.reduce((acc, n) => acc + Math.max(1, n), 0)
    if (total > 0) {
      const inner = Math.max(
        1,
        width - padX * 2 - gapOut * Math.max(0, setsPerExercise.length - 1),
      )
      let x = padX
      for (const rawSets of setsPerExercise) {
        const sets = Math.max(1, rawSets)
        const groupW = (inner * sets) / total
        const segW = Math.max(2, (groupW - gapIn * Math.max(0, sets - 1)) / sets)
        for (let j = 0; j < sets; j++) {
          segs.push({ x, y: 5, width: segW, height: 16 })
          centers.push(x + segW / 2)
          x += segW + gapIn
        }
        x += gapOut - gapIn
      }
    }
  }

  const isEmpty = centers.length === 0
  const minX = isEmpty ? 0 : centers[0]
  const maxX = isEmpty ? 0 : centers[centers.length - 1]

  const clampX = (x: number): number => {
    if (isEmpty) return 0
    return Math.max(minX, Math.min(maxX, x))
  }

  const xFor = (pos: number): number => {
    if (isEmpty) return 0
    if (centers.length === 1) return centers[0]
    const p = Math.max(0, Math.min(centers.length - 1, pos))
    const i = Math.min(centers.length - 2, Math.floor(p))
    return centers[i] + (centers[i + 1] - centers[i]) * (p - i)
  }

  const posFor = (x: number): number => {
    if (centers.length <= 1 || x <= centers[0]) return 0
    let lo = 0, hi = centers.length - 1
    if (x >= centers[hi]) return hi
    while (hi - lo > 1) {
      const mid = (lo + hi) >>> 1
      if (centers[mid] < x) lo = mid
      else hi = mid
    }
    return lo + (x - centers[lo]) / (centers[hi] - centers[lo])
  }

  return { width, segs, centers, isEmpty, minX, maxX, clampX, xFor, posFor }
}

// A second finger or late event cannot move or release the current preview.
export function createScrubHandler(
  preview: (x: number) => void,
  finish: (x: number | null) => void,
) {
  let owner: string | null = null
  let lastX = NaN
  return ({ touchId, phase, location }: {
    touchId: string
    phase: 'began' | 'moved' | 'ended' | 'cancelled'
    location: { x: number }
  }) => {
    if (phase === 'began' && owner == null) owner = touchId
    if (owner !== touchId) return
    if (phase === 'ended' || phase === 'cancelled') {
      owner = null
      lastX = NaN
      finish(phase === 'ended' ? location.x : null)
    } else if (lastX !== location.x) {
      lastX = location.x
      preview(lastX)
    }
  }
}
