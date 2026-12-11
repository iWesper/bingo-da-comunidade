import { between, seeded } from '../../game/seeded'

/*
 * How the roaster is "rolled": not a rattle, but how you actually roast chestnuts in a pan —
 * a little anticipation dip, two or three rhythmic tosses (the pan lifts and tips, the
 * chestnuts lag a beat behind, fly up, tumble and fall back in), a last gathering dip,
 * and the big kick that launches the chosen chestnut.
 *
 * Every roll draws its own plan from a seed, so no two look identical, but the variation
 * is deliberately small: same choreography, slightly different hands.
 * Times are seconds from the start of the shake (1.2s long) / of the pop.
 */

export interface Toss {
  t: number
  dur: number
  amp: number
}

export interface TossPlan {
  tosses: Toss[]
  /** horizontal direction of the tosses (radians around the vertical) */
  dir: number
  tilt: number
  kick: number
  /** per chestnut: how late it follows the pan, how high it flies, which way it tumbles */
  lag: number[]
  height: number[]
  spin: number[]
  /** the launched chestnut's arc */
  peakX: number
  peakY: number
  spinRate: number
}

export function tossPlan(seed: number, nuts = 16): TossPlan {
  const r = seeded(seed + 7)
  const count = r() < 0.5 ? 2 : 3
  const start = between(r, 0.16, 0.2)
  const end = 0.94
  const span = (end - start) / count
  const tosses = Array.from({ length: count }, (_, k) => ({
    t: start + k * span + between(r, -0.02, 0.02),
    dur: span * between(r, 0.88, 1.0),
    amp: between(r, 0.85, 1.15) * (count === 3 ? 0.85 : 1),
  }))
  return {
    tosses,
    dir: 0.55 + between(r, -0.45, 0.45),
    tilt: between(r, 0.09, 0.14),
    kick: between(r, 1.05, 1.3),
    lag: Array.from({ length: nuts }, () => between(r, 0.035, 0.09)),
    height: Array.from({ length: nuts }, () => between(r, 0.6, 1.25)),
    spin: Array.from({ length: nuts }, () => between(r, -2.2, 2.2)),
    peakX: between(r, -0.18, 0.18),
    peakY: between(r, -0.2, 0.15),
    spinRate: between(r, 0.75, 1.25),
  }
}

/** A toss: eases up quickly (40%), floats over the top and settles back down. C1-smooth. */
export function tossCurve(u: number) {
  if (u <= 0 || u >= 1) return 0
  const peak = 0.4
  return u < peak ? (1 - Math.cos(Math.PI * (u / peak))) / 2 : (1 + Math.cos(Math.PI * ((u - peak) / (1 - peak)))) / 2
}

/** Smooth 0→1→0 bump over [t0, t0+d]. */
export function bump(t: number, t0: number, d: number) {
  if (t <= t0 || t >= t0 + d) return 0
  return Math.sin((Math.PI * (t - t0)) / d) ** 2
}
