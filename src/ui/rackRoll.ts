import { between, seeded } from '../game/seeded'

/**
 * How far the big ball turns as it rolls into the rack, in degrees: one turn the way it
 * travels, a little past upright (`travel`), then back to upright as it settles (`settle`).
 * It has to end on a whole turn: the ball in the rack is upright, and it takes over the
 * moment the roll ends.
 */
export function rackRoll(n: number, leftward: boolean) {
  const r = seeded(n * 17 + 5)
  const way = leftward ? -1 : 1
  return { travel: way * (360 + between(r, 8, 20)), settle: way * 360 }
}
