import { describe, expect, it } from 'vitest'
import { rackRoll } from './rackRoll'

describe('the ball rolling into the rack', () => {
  it('ends upright, so the ball in the rack takes over without a jump', () => {
    for (let n = 1; n <= 99; n++) {
      for (const leftward of [true, false]) {
        const { settle } = rackRoll(n, leftward)
        expect(Math.abs(settle % 360)).toBe(0)
      }
    }
  })

  it('rolls the way it travels, a little past upright, then rocks back', () => {
    for (let n = 1; n <= 99; n++) {
      const left = rackRoll(n, true)
      const right = rackRoll(n, false)
      expect(left.settle).toBeLessThan(0)
      expect(right.settle).toBeGreaterThan(0)
      for (const { travel, settle } of [left, right]) {
        const past = Math.abs(travel) - Math.abs(settle)
        expect(Math.sign(travel)).toBe(Math.sign(settle))
        expect(past).toBeGreaterThan(0)
        expect(past).toBeLessThanOrEqual(20)
      }
    }
  })

  it('varies from one number to the next', () => {
    expect(rackRoll(12, false).travel).not.toBe(rackRoll(13, false).travel)
  })
})
