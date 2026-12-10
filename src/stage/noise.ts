import { SimplexNoise } from 'three/examples/jsm/math/SimplexNoise.js'
import { FPS, STOP_MOTION } from './timeline'

/** Small seeded PRNG so the "handmade" lumps look the same on every load. */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const simplex = new SimplexNoise({ random: mulberry32(1411) })

/** Deterministic pseudo-random in [0,1) for (i, frame) — drives stop-motion jitter. */
export function hash(i: number, frame: number) {
  const s = Math.sin(i * 127.1 + frame * 311.7) * 43758.5453
  return s - Math.floor(s)
}

/**
 * Animated jitter in [0,1] for channel i at time t (seconds).
 * Stop-motion: a fresh random pose every 1/12s. Smooth: continuous noise moving at `rate`
 * (a new random per frame at 60fps would just buzz).
 */
export function wobble(i: number, t: number, rate = 10) {
  if (STOP_MOTION) return hash(i, Math.floor(t * FPS))
  return simplex.noise(i * 13.17 + 0.37, t * rate) * 0.5 + 0.5
}

/** A damped spring hit: 1 at rest; starts at 1-amp and overshoots back. Used for squash on impact. */
export function springHit(t: number, amp: number, freq = 30, damp = 15) {
  if (t < 0) return 1
  return 1 - amp * Math.exp(-t * damp) * Math.cos(t * freq)
}
