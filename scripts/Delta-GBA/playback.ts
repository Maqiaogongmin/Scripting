/** Match the device audio clock without changing the emulated frame rate. */
export function audioInputStep(queued: number, target: number): number {
  return 1 + Math.min(0.006, Math.max(-0.006, (queued - target) / (target * 48)))
}

/** 5-bit RGB lookup table based on hunterk and Pokefan531's public-domain gba-color profile. */
export function buildGbaColorTable(): Uint8ClampedArray {
  const table = new Uint8ClampedArray(32 * 32 * 32 * 3)
  const linear = Array.from({ length: 32 }, (_, value) => 0.94 * (value / 31) ** 3.2)
  for (let r = 0; r < 32; r++) {
    for (let g = 0; g < 32; g++) {
      for (let b = 0; b < 32; b++) {
        const red = linear[r]
        const green = linear[g]
        const blue = linear[b]
        const offset = ((r << 10) | (g << 5) | b) * 3
        table[offset] = 255 * Math.max(0, 0.82 * red + 0.24 * green - 0.06 * blue) ** (1 / 2.2)
        table[offset + 1] = 255 * (0.125 * red + 0.665 * green + 0.21 * blue) ** (1 / 2.2)
        table[offset + 2] = 255 * (0.195 * red + 0.075 * green + 0.73 * blue) ** (1 / 2.2)
      }
    }
  }
  return table
}
