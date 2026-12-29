// Positions relative to the day card's top edge, not the oversized weather canvas.
export function moodOrbit(width: number, sky: number, card: number, index: number, diameter: number) {
  const scale = Math.min(1, width / 390, index < 2 ? sky / 132 : card / 100)
  const size = diameter * scale
  switch (index) {
    case 0: return { size, x: width * 0.04 + size / 2, y: -size * 0.49, scale }
    case 1: return { size, x: width * 0.61 + size / 2, y: -sky * 0.62, scale }
    case 2: return { size, x: width * 0.34 + size / 2, y: card * 0.66, scale }
    case 3: return { size, x: Math.max(size * 0.16, size / 2 - width * 0.04), y: card * 0.67, scale }
    default: return { size, x: width * 0.66 + size / 2, y: card * 0.55, scale }
  }
}
