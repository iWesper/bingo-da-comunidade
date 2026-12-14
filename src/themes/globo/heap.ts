import { seeded } from '../../game/seeded'
import { BALL_R, CAGE } from './geometry'
import { cageSpeed, type SpinPlan } from './plan'

/** A ball's centre, relative to the cage's centre (the axle runs along x). */
export interface Vec {
  x: number
  y: number
  z: number
}

/** How far a ball's centre can be from the cage's centre: inside the wires, with a little to spare. */
const INSIDE = CAGE.radius - BALL_R - 0.03
/** Two balls touch at this distance, a hair apart so they never look fused. */
const TOUCH = 2 * BALL_R + 0.004

/**
 * Pushes apart any two balls that overlap and keeps every ball inside the cage. A few passes
 * are enough: the cage holds a handful of balls with plenty of room.
 */
export function separate(balls: Vec[], passes = 10) {
  for (let pass = 0; pass < passes; pass++) {
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i]
        const b = balls[j]
        let dx = b.x - a.x
        let dy = b.y - a.y
        let dz = b.z - a.z
        let d = Math.hypot(dx, dy, dz)
        if (d >= TOUCH) continue
        // exactly on top of each other: part them along the axle
        if (d < 1e-6) [dx, dy, dz, d] = [1, 0, 0, 1]
        const push = (TOUCH - Math.min(d, TOUCH)) / 2 / d
        a.x -= dx * push
        a.y -= dy * push
        a.z -= dz * push
        b.x += dx * push
        b.y += dy * push
        b.z += dz * push
      }
    }
    for (const b of balls) {
      const d = Math.hypot(b.x, b.y, b.z)
      if (d > INSIDE) {
        b.x *= INSIDE / d
        b.y *= INSIDE / d
        b.z *= INSIDE / d
      }
    }
  }
}

/**
 * Where the balls sit when the cage is still: dropped in loosely, then settled under gravity
 * into a heap in the bottom of the cage. The same heap on every load.
 */
export function restHeap(count: number): Vec[] {
  const r = seeded(1411)
  const balls = Array.from({ length: count }, () => ({ x: (r() - 0.5) * 1.1, y: -0.2 - r() * 0.4, z: (r() - 0.5) * 0.9 }))
  for (let step = 0; step < 200; step++) {
    for (const b of balls) b.y -= 0.01
    separate(balls, 2)
  }
  separate(balls, 30)
  return balls
}

/**
 * One frame of the balls. While the cage turns (`s` seconds in) they're carried up the front
 * wall and tumble back through the middle; once it stops (`s` is null) they go back to the
 * heap. Each ball eases from where it was towards its own path, so a turn cut short settles
 * instead of snapping, and then the balls are pushed apart, so they roll over each other
 * rather than through.
 */
export function stepHeap(balls: Vec[], rest: Vec[], plan: SpinPlan, s: number | null, dt: number) {
  const turning = s !== null
  const t = s ?? 0
  const speed = turning ? cageSpeed(t, plan) : 0
  // quick enough to keep up with the churn, slow enough that no ball jumps
  const follow = 1 - Math.exp(-dt * (turning ? 24 : 8))
  rest.forEach((home, i) => {
    // around the axle from straight down (+ is towards the audience), and out from it
    const angle0 = Math.atan2(home.z, -home.y)
    const dist0 = Math.hypot(home.y, home.z)
    const churn = Math.sin(plan.phase[i] + t * 9)
    const angle = angle0 * (1 - 0.5 * speed) + speed * (1.05 + 0.55 * churn)
    const dist = dist0 - speed * plan.lift[i] * 0.38 * Math.abs(Math.sin(plan.phase[i] * 1.3 + t * 11))
    const b = balls[i]
    b.x += (home.x - b.x) * follow
    b.y += (-dist * Math.cos(angle) - b.y) * follow
    b.z += (dist * Math.sin(angle) - b.z) * follow
  })
  separate(balls)
}
