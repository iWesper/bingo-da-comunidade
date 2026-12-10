import { between, seeded } from '../game/seeded'

/**
 * Small per-photo differences so it feels handled, not stamped: every Polaroid rests at its
 * own slight tilt, and each flight leaves at a different angle, arcs a little higher or lower,
 * peaks a bit earlier or later and lands a touch harder or softer.
 */
export function photoVariation(order: number) {
  const r = seeded(order * 31 + 5)
  return {
    rest: between(r, 1, 3) * (r() < 0.2 ? -1 : 1),
    launch: between(r, -36, -18),
    apexTilt: between(r, 4, 14),
    lift: between(r, 0.12, 0.24),
    apexAt: between(r, 0.38, 0.52),
    squash: between(r, 0.85, 1.15),
    wobble: between(r, 0.7, 1.3),
  }
}
