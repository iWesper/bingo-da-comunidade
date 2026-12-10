/** Small seeded PRNG (mulberry32): the same roll always varies the same way. */
export function seeded(seed: number) {
  let a = (seed * 2654435761) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Uniform in [a, b] from a seeded generator. */
export const between = (r: () => number, a: number, b: number) => a + r() * (b - a)
