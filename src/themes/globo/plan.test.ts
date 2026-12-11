import { describe, expect, it } from 'vitest'
import { BALL_COLOURS, cageAngle, cageSpeed, spinPlan } from './plan'

describe('the cage’s spin', () => {
  it('is the same for the same draw and varies between draws', () => {
    expect(spinPlan(7)).toEqual(spinPlan(7))
    expect(spinPlan(7).turns).not.toBe(spinPlan(8).turns)
  })

  it('starts still, turns one and a bit turns, and stops before the gate opens', () => {
    for (let seed = 1; seed < 50; seed++) {
      const p = spinPlan(seed)
      expect(p.turns).toBeGreaterThanOrEqual(1.15)
      expect(p.turns).toBeLessThanOrEqual(1.55)
      expect(p.stop).toBeLessThan(1.2)
      expect(cageAngle(0, p)).toBe(0)
      expect(cageAngle(p.stop, p)).toBeCloseTo(p.turns * Math.PI * 2, 6)
      // the rock as it stops is small and has died out by the end of the shake
      expect(Math.abs(cageAngle(1.2, p) - p.turns * Math.PI * 2)).toBeLessThan(0.05)
      expect(BALL_COLOURS).toContain(p.colour)
    }
  })

  it('speeds up and slows down smoothly, peaking halfway', () => {
    const p = spinPlan(3)
    expect(cageSpeed(0, p)).toBe(0)
    expect(cageSpeed(p.stop, p)).toBe(0)
    expect(cageSpeed(p.stop / 2, p)).toBeCloseTo(1, 6)
    expect(cageSpeed(p.stop * 0.25, p)).toBeLessThan(cageSpeed(p.stop * 0.4, p))
  })
})
