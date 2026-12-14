import { describe, expect, it } from 'vitest'
import { BALL_R, CAGE } from './geometry'
import { restHeap, stepHeap, type Vec } from './heap'
import { spinPlan } from './plan'

/** How far the balls sink into each other, at worst, as a share of a ball's width. */
function deepestOverlap(balls: Vec[]) {
  let worst = 0
  for (let i = 0; i < balls.length; i++)
    for (let j = i + 1; j < balls.length; j++) {
      const d = Math.hypot(balls[i].x - balls[j].x, balls[i].y - balls[j].y, balls[i].z - balls[j].z)
      worst = Math.max(worst, 2 * BALL_R - d)
    }
  return worst / (2 * BALL_R)
}

const furthestOut = (balls: Vec[]) => Math.max(...balls.map((b) => Math.hypot(b.x, b.y, b.z) + BALL_R))

describe('the balls in the cage', () => {
  const rest = restHeap(16)

  it('rest in a heap at the bottom, without sinking into each other', () => {
    expect(deepestOverlap(rest)).toBeLessThan(0.01)
    expect(furthestOut(rest)).toBeLessThan(CAGE.radius)
    // a heap: every ball is in the lower half of the cage
    for (const b of rest) expect(b.y).toBeLessThan(0)
  })

  it('never pass through each other or the wires while the cage turns', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const plan = spinPlan(seed, rest.length)
      const balls = rest.map((b) => ({ ...b }))
      // the whole shake and the settle after it, frame by frame at 60 fps
      for (let frame = 0; frame <= 120; frame++) {
        const s = frame / 60
        stepHeap(balls, rest, plan, s < 1.2 ? s : null, 1 / 60)
        expect(deepestOverlap(balls)).toBeLessThan(0.03)
        expect(furthestOut(balls)).toBeLessThan(CAGE.radius)
      }
    }
  })

  it('move smoothly, without popping from one frame to the next', () => {
    const plan = spinPlan(5, rest.length)
    const balls = rest.map((b) => ({ ...b }))
    let fastest = 0
    for (let frame = 0; frame <= 72; frame++) {
      const before = balls.map((b) => ({ ...b }))
      stepHeap(balls, rest, plan, frame / 60, 1 / 60)
      balls.forEach((b, i) => {
        fastest = Math.max(fastest, Math.hypot(b.x - before[i].x, b.y - before[i].y, b.z - before[i].z))
      })
    }
    // no more than a ball's width in a frame
    expect(fastest).toBeLessThan(2 * BALL_R)
  })

  it('come back to the same heap once the cage stops', () => {
    const plan = spinPlan(9, rest.length)
    const balls = rest.map((b) => ({ ...b }))
    for (let frame = 0; frame <= 72; frame++) stepHeap(balls, rest, plan, frame / 60, 1 / 60)
    for (let frame = 0; frame < 180; frame++) stepHeap(balls, rest, plan, null, 1 / 60)
    balls.forEach((b, i) => {
      expect(b.x).toBeCloseTo(rest[i].x, 2)
      expect(b.y).toBeCloseTo(rest[i].y, 2)
      expect(b.z).toBeCloseTo(rest[i].z, 2)
    })
  })
})
