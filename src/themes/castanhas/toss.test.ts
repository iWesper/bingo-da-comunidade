import { describe, expect, it } from 'vitest'
import { bump, tossCurve, tossPlan } from './toss'

/** The pan's height over the 1.2s shake, as the 3D roaster computes it (without the dips). */
const liftAt = (seed: number, s: number) =>
  tossPlan(seed).tosses.reduce((a, k) => a + 0.13 * k.amp * tossCurve((s - k.t) / k.dur), 0) - 0.035 * bump(s, 0, 0.17) - 0.05 * bump(s, 0.97, 0.23)

describe('tossPlan', () => {
  it('is reproducible per roll and differs between rolls', () => {
    expect(tossPlan(7)).toEqual(tossPlan(7))
    expect(tossPlan(7)).not.toEqual(tossPlan(8))
  })

  it('always plans 2 or 3 tosses inside the shake, before the launch dip', () => {
    for (let seed = 0; seed < 200; seed++) {
      const p = tossPlan(seed)
      expect([2, 3]).toContain(p.tosses.length)
      for (const k of p.tosses) {
        expect(k.t).toBeGreaterThanOrEqual(0.13)
        expect(k.t + k.dur).toBeLessThanOrEqual(0.97)
        expect(k.amp).toBeGreaterThan(0.6)
        expect(k.amp).toBeLessThan(1.2)
      }
    }
  })

  it('varies only slightly between rolls', () => {
    const tilts = Array.from({ length: 100 }, (_, s) => tossPlan(s).tilt)
    expect(Math.max(...tilts) / Math.min(...tilts)).toBeLessThan(1.7)
  })
})

describe('the toss motion', () => {
  it('is continuous: no jumps between 1ms samples', () => {
    for (const seed of [1, 2, 3, 42]) {
      for (let s = 0; s < 1.2; s += 0.001) expect(Math.abs(liftAt(seed, s + 0.001) - liftAt(seed, s))).toBeLessThan(0.003)
    }
  })

  it('changes direction only a few times per roll (a toss, not a seizure)', () => {
    for (let seed = 0; seed < 50; seed++) {
      let turns = 0
      let prev = 0
      for (let s = 0; s < 1.2; s += 0.005) {
        const d = Math.sign(liftAt(seed, s + 0.005) - liftAt(seed, s))
        if (d && prev && d !== prev) turns++
        if (d) prev = d
      }
      // up/down per toss, plus the two dips; the old rattle flipped ~16 times a second
      expect(turns).toBeLessThanOrEqual(2 * tossPlan(seed).tosses.length + 5)
    }
  })

  it('tossCurve is smooth at both ends and peaks at 1', () => {
    expect(tossCurve(0)).toBe(0)
    expect(tossCurve(1)).toBe(0)
    expect(tossCurve(0.4)).toBeCloseTo(1)
    expect(tossCurve(0.001)).toBeLessThan(0.001)
  })
})
