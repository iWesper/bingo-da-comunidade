import { describe, expect, it } from 'vitest'
import { frameJudge, frameStep, nextFrameIn, SETTLE, type Verdict } from './pace'

const idle = { revealing: false, sinceChange: SETTLE + 1, still: false, covered: false, idleFps: 0 }

describe('when the scene draws', () => {
  it('runs at full speed during a reveal and until things settle', () => {
    expect(nextFrameIn({ ...idle, revealing: true })).toBe(0)
    expect(nextFrameIn({ ...idle, sinceChange: 200 })).toBe(0)
  })
  it('stops when nothing moves', () => {
    expect(nextFrameIn(idle)).toBeNull()
  })
  it('keeps a slow idle for a scene that never stops, such as a fire', () => {
    const wait = nextFrameIn({ ...idle, idleFps: 20 })!
    expect(wait).toBeGreaterThan(30)
    expect(wait).toBeLessThanOrEqual(50)
  })
  it('draws once and stops when covered or with reduced motion, even mid-reveal', () => {
    expect(nextFrameIn({ ...idle, revealing: true, covered: true, idleFps: 20 })).toBeNull()
    expect(nextFrameIn({ ...idle, revealing: true, still: true, idleFps: 20 })).toBeNull()
  })
  it('wakes up without jumping ahead', () => {
    expect(frameStep(16, false)).toBeCloseTo(0.016)
    expect(frameStep(60_000, true)).toBeCloseTo(1 / 60)
  })
  it.each([16, 100, 400, 1000])('lets things finish moving before it stops, at %i ms a frame', (ms) => {
    // something growing to full size the way the scenes ease: 14 times a second towards the end
    let size = 0
    let moved = 0
    let waking = true
    while (nextFrameIn({ ...idle, sinceChange: moved }) === 0) {
      const dt = frameStep(ms, waking)
      waking = false
      moved += dt * 1000
      size += (1 - size) * Math.min(1, dt * 14)
    }
    expect(size).toBeGreaterThan(0.99)
  })
})

describe('judging the frame rate', () => {
  /** Plays `seconds` of frames at `fps`; returns every verdict that wasn't "carry on". */
  const play = (judge: ReturnType<typeof frameJudge>, fps: number, seconds: number) => {
    const out: Verdict[] = []
    for (let i = 0; i < fps * seconds; i++) {
      const v = judge.sample(1000 / fps)
      if (v) out.push(v)
    }
    return out
  }

  it('leaves a 50 Hz projector alone', () => {
    expect(play(frameJudge(3), 50, 60)).toEqual([])
  })
  it('lowers the resolution step by step, then gives up', () => {
    const judge = frameJudge(3)
    expect(play(judge, 12, 30).slice(0, 3)).toEqual(['lower', 'lower', 'give-up'])
    expect(judge.step).toBe(2)
  })
  it('stays in 3D at the lowest resolution when it is slow but watchable', () => {
    expect(play(frameJudge(2), 30, 60)).toEqual(['lower'])
  })
  it('forgives a single slow patch, and a tab that was hidden', () => {
    const judge = frameJudge(2)
    play(judge, 60, 5)
    expect(play(judge, 15, 2)).toEqual([])
    judge.sample(20_000)
    expect(play(judge, 60, 10)).toEqual([])
  })
})
