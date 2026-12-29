// Reserve the settings corner; constrain the entire orbit, not individual frames.
const heights = [0.62, 0.34, 0.55, 0.31, 0.65]

export function moodOrbit(width: number, height: number, index: number, diameter: number) {
  const lane = (width - Math.min(60, width * 0.2)) / heights.length
  const size = Math.min(lane * 0.76, height * 0.7) * (diameter / 150)
  // A square rotated up to six degrees needs < 0.55 diameters on each side.
  const radius = size * 0.55
  const travel = Math.min(lane / 2 - radius, height / 2 - radius)
  return {
    size,
    x: (index + 0.5) * lane,
    y: height / 2 + (heights[index] - 0.5) * (height - 2 * (radius + Math.min(10, travel))),
    travel,
  }
}
