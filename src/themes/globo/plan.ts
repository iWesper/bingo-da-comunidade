import { between, seeded } from '../../game/seeded'

/*
 * How the cage is turned for one draw: the crank is wound one and a bit turns, the cage
 * picks up speed and slows down, the balls inside are carried up the wall and tumble back,
 * and the gate lets one out. Every draw gets its own plan from a seed, so no two look
 * identical, but the variation is small: same gesture, slightly different hands.
 * Times are seconds from the start of the shake (1.2s long).
 */

/** Classic bingo-ball colours. */
export const BALL_COLOURS = ['#d23a2a', '#2f63b8', '#f0bf2c', '#2f9a52', '#ec7a2a', '#7b4bb3', '#efe6d0'] as const

export interface SpinPlan {
  /** How far the cage turns, in turns. */
  turns: number
  /** When it stops turning (the gate opens just after). */
  stop: number
  /** per ball: where in the churn it is, and how high it tumbles */
  phase: number[]
  lift: number[]
  /** colour of the ball that comes out */
  colour: string
  /** the ball's arc out of the gate */
  peakX: number
  peakY: number
  spinRate: number
}

export function spinPlan(seed: number, balls = 16): SpinPlan {
  const r = seeded(seed + 3)
  return {
    turns: between(r, 1.15, 1.55),
    stop: between(r, 1.0, 1.08),
    phase: Array.from({ length: balls }, () => between(r, 0, Math.PI * 2)),
    lift: Array.from({ length: balls }, () => between(r, 0.6, 1.2)),
    colour: BALL_COLOURS[Math.floor(r() * BALL_COLOURS.length)],
    peakX: between(r, -0.15, 0.15),
    peakY: between(r, -0.18, 0.12),
    spinRate: between(r, 0.8, 1.2),
  }
}

/** 0→1 with zero speed at both ends and a soft start (a hand winding a crank). */
const wind = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10))

/** The cage's angle (radians) `s` seconds into the shake, including a small rock as it stops. */
export function cageAngle(s: number, plan: SpinPlan): number {
  const total = plan.turns * Math.PI * 2
  if (s <= plan.stop) return total * wind(s / plan.stop)
  const after = s - plan.stop
  return total - 0.09 * Math.sin(after * 22) * Math.exp(-after * 14)
}

/** How fast the cage is turning, 0 (still) to 1 (full speed): drives the balls' churn. */
export function cageSpeed(s: number, plan: SpinPlan): number {
  if (s <= 0 || s >= plan.stop) return 0
  const u = s / plan.stop
  // derivative of `wind`, normalised to peak at 1
  return (30 * u * u * (u - 1) * (u - 1)) / 1.875
}
