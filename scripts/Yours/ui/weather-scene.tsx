// All 5 Yours mood weather scenes rendered on Scripting's TimelineCanvas
// (and static Canvas for share poster export).
// Particles are stored in useMemo so frames never trigger React re-renders.

import { Canvas, TimelineCanvas, useMemo, type CanvasProps } from "scripting"
import type { WorkoutMood } from "../data/models"
import { moodPNG } from "../assets/mood"
import { MOOD_VISUALS } from "./theme"

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  phase: number
  rot: number
  vrot: number
  layer: number
}

function createParticles(mood: WorkoutMood, count: number): Particle[] {
  const arr: Particle[] = []
  let seed = mood.charCodeAt(0) * 131 + mood.charCodeAt(1) * 31
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  for (let i = 0; i < count; i++) {
    const layer = i % 3
    arr.push({
      x: rand(),
      y: rand(),
      vx:
        mood === "good"
          ? 0.04 + rand() * 0.06
          : mood === "meh"
            ? 0.015 + rand() * 0.02
            : mood === "sore"
              ? (rand() - 0.5) * 0.03
              : (rand() - 0.5) * 0.015,
      vy:
        mood === "tired"
          ? 0.65 + layer * 0.25 + rand() * 0.2
          : mood === "sore"
            ? 0.08 + layer * 0.04 + rand() * 0.04
            : mood === "good"
              ? 0.1 + rand() * 0.08
              : mood === "great"
                ? -0.025 - rand() * 0.025
                : (rand() - 0.5) * 0.008,
      size:
        mood === "meh"
          ? 90 + rand() * 110
          : mood === "good"
            ? 5 + rand() * 6
            : mood === "sore"
              ? 2 + layer * 1.4 + rand() * 2.2
              : mood === "great"
                ? 1.5 + rand() * 3.5
                : 1.2 + layer * 0.4,
      alpha:
        mood === "meh"
          ? 0.08 + rand() * 0.08
          : mood === "great"
            ? 0.22 + rand() * 0.48
            : 0.3 + rand() * 0.55,
      phase: rand() * Math.PI * 2,
      rot: rand() * Math.PI * 2,
      vrot: (rand() - 0.5) * 1.8,
      layer,
    })
  }
  return arr
}

function drawWeatherFrame(
  ctx: Parameters<CanvasProps["draw"]>[0],
  size: { width: number; height: number },
  time: number,
  mood: WorkoutMood,
  particles: Particle[],
  light: boolean,
  image: UIImage | null,
  poster: boolean,
) {
  const { width: w, height: h } = size
  if (w <= 0 || h <= 0) return

  for (const p of particles) {
    const px =
      (((p.x +
        p.vx * time +
        Math.sin(time * 0.9 + p.phase) * (mood === "sore" ? 0.025 : mood === "good" ? 0.04 : 0.008)) %
        1) +
        1) %
      1
    const py = (((p.y + p.vy * time) % 1) + 1) % 1
    const x = px * w
    const y = py * h

    if (mood === "great") {
      const pulse = 0.65 + 0.35 * Math.sin(time * 1.8 + p.phase)
      ctx.globalAlpha = p.alpha * pulse
      ctx.fillStyle = "#FFD78A"
      ctx.beginPath()
      ctx.arc(x, y, p.size, 0, Math.PI * 2)
      ctx.fill()
    } else if (mood === "good") {
      ctx.save()
      ctx.globalAlpha = p.alpha
      ctx.translate(x, y)
      ctx.rotate(p.rot + p.vrot * time)
      ctx.fillStyle = p.layer === 0 ? "#E8793A" : p.layer === 1 ? "#D95F38" : "#F0A060"
      ctx.beginPath()
      ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    } else if (mood === "meh") {
      ctx.globalAlpha = p.alpha
      ctx.fillStyle = light ? "#848E9C" : "#CBD5E1"
      ctx.beginPath()
      ctx.ellipse(x, y, p.size, p.size * 0.36, 0, 0, Math.PI * 2)
      ctx.fill()
    } else if (mood === "tired") {
      ctx.globalAlpha = p.alpha
      ctx.strokeStyle = light ? "#4E5C74" : "#A9C6F0"
      ctx.lineWidth = p.size
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x - 3, y + 14 + p.layer * 7)
      ctx.stroke()
    } else if (mood === "sore") {
      ctx.globalAlpha = p.alpha
      ctx.fillStyle = "#EEF6FC"
      ctx.beginPath()
      ctx.arc(x, y, p.size, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.globalAlpha = 1
  if (!image) return
  const scale = poster ? w / 390 : 1
  const specs = poster ? posterSprites : homeSprites
  specs.forEach(([x, y, size, ax, ay, period], i) => {
    const phase = i * 1.7
    const angle = (time * Math.PI * 2) / period
    const side = size * scale
    ctx.save()
    ctx.translate(
      (x * w) / 390 + ax * Math.sin(angle + phase) + side / 2,
      y * scale + ay * Math.cos(angle * 0.8 + phase) + side / 2,
    )
    ctx.rotate((Math.PI / 30) * Math.sin(angle * 0.6 + phase))
    ctx.drawImage({ image }, -side / 2, -side / 2, side, side)
    ctx.restore()
  })
}

// x, y, side, horizontal and vertical travel, period in seconds (YoursHomeHero).
const homeSprites = [
  [14, 34, 118, 10, 8, 9],
  [238, 6, 92, 8, 10, 11],
  [132, 150, 150, 14, 9, 13],
  [-16, 174, 100, 9, 10, 10],
  [258, 162, 112, 10, 8, 12],
]
const posterSprites = [
  ...homeSprites.slice(0, 3),
  [-26, 214, 108, 9, 12, 10],
  [262, 196, 128, 12, 8, 12],
]

export function YoursWeatherScene({
  mood,
  paused = false,
  light,
  poster = false,
}: {
  mood: WorkoutMood
  paused?: boolean
  light: boolean
  poster?: boolean
}) {
  const visual = MOOD_VISUALS[mood]
  const image = useMemo(() => UIImage.fromBase64String(moodPNG[mood]), [mood])
  const particles = useMemo(
    () => createParticles(mood, mood === "meh" ? 18 : mood === "tired" ? 68 : mood === "sore" ? 56 : 36),
    [mood],
  )
  const background = mood === "great" ? {
    colors: [light ? visual.lightSky : visual.bgTop, light ? ("#FFFFFF" as const) : visual.bgBottom],
    center: "topTrailing" as const,
    startRadius: 0, endRadius: poster ? 420 : 720,
  } : {
    colors: [light ? visual.lightSky : visual.bgTop, light ? ("#FFFFFF" as const) : visual.bgBottom],
    startPoint: "top" as const,
    endPoint: "bottom" as const,
  }
  function draw(
    ctx: Parameters<CanvasProps["draw"]>[0],
    size: { width: number; height: number },
    time: number,
  ) {
    drawWeatherFrame(ctx, size, time, mood, particles, light, image, poster)
  }
  return paused ? (
    <Canvas opaque={false} background={background} draw={(ctx, size) => draw(ctx, size, 2.4)} />
  ) : (
    <TimelineCanvas
      opaque={false}
      background={background}
      schedule={{ minimumInterval: 1 / 30 }}
      draw={draw}
    />
  )
}
