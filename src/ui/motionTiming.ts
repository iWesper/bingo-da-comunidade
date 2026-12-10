import { SLOW } from '../game/useReveal'
import { FPS, STOP_MOTION } from '../stage/timeline'

/** Paper objects (Polaroid, reel) animate "on ones": 24fps, twice the scene's 12fps "on twos". */
export const ONES = FPS * 2

/** Ease curves quantised to whole frames, so even the spacing feels hand-animated. */
const quantise = (f: (t: number) => number, frames: number) => (t: number) => f(Math.floor(t * frames) / frames)

export const outCubic = (t: number) => 1 - (1 - t) ** 3
export const inCubic = (t: number) => t ** 3
export const inOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/** `seconds`: how long this segment lasts as passed to Motion (so including ?slow); steps stay 1/24s of real time. */
export const stepped = (f: (t: number) => number, seconds: number) =>
  STOP_MOTION ? quantise(f, Math.max(1, Math.round((seconds / SLOW) * ONES))) : f
