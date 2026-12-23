/*
 * When the 3D scene draws, and when it's too much for the computer. Drawing is by far the
 * biggest cost of the whole game, and between draws there's little or nothing new to show:
 * so the scene runs at full speed only while something moves, and rests in between.
 */

/**
 * How long things take to come to rest after the last change (a cut-short toss, balls settling),
 * in ms of the scene's own time: the sum of its steps (frameStep), not the clock on the wall. On a
 * slow computer that takes longer, but nothing is ever left frozen halfway.
 */
export const SETTLE = 1600

export interface PaceInput {
  /** a number is being revealed */
  revealing: boolean
  /** ms the scene has moved since anything last changed (stage, number, uncovered…) */
  sinceChange: number
  /** reduced motion: a still picture */
  still: boolean
  /** something covers the stage */
  covered: boolean
  /** frames per second while nothing is happening: 0 for a scene that's completely still */
  idleFps: number
}

/** ms until the next frame is due: 0 for "right away", null when there's nothing new to draw. */
export function nextFrameIn({ revealing, sinceChange, still, covered, idleFps }: PaceInput): number | null {
  if (still || covered) return null
  if (revealing || sinceChange < SETTLE) return 0
  // a little early: the timer only asks for a frame, and the screen's next refresh draws it
  return idleFps > 0 ? Math.max(1, 1000 / idleFps - 8) : null
}

/**
 * Seconds to move the scene forward, `ms` after the last frame. Waking from a rest counts as one
 * ordinary frame, not as the whole nap; and one very slow frame moves things a tenth of a second
 * at most, so nothing jumps.
 */
export function frameStep(ms: number, waking: boolean): number {
  return waking ? 1 / 60 : Math.min(ms / 1000, 0.1)
}

export type Verdict = 'lower' | 'give-up' | null

interface JudgeOptions {
  /** below this, lower the resolution. Well under 60, so a 50 Hz projector doesn't trip it. */
  target?: number
  /** below this at the lowest resolution, 3D is hopeless here */
  giveUp?: number
  /** ms of moving frames per reading */
  window?: number
  /** bad readings in a row before acting */
  strikes?: number
  /** ms ignored at the start and after each change: shaders compiling, a new canvas size */
  warmUp?: number
}

/**
 * Judges the frame rate from the frames that matter: the ones where something moves.
 * Lowers the resolution one step at a time, and gives up on 3D only at the last one.
 * It never goes back up, so a struggling laptop isn't made to struggle again.
 */
export function frameJudge(steps: number, { target = 42, giveUp = 20, window = 2000, strikes = 2, warmUp = 1000 }: JudgeOptions = {}) {
  let step = 0
  let skip = warmUp
  let frames = 0
  let ms = 0
  let bad = 0
  return {
    /** which resolution step is in use, 0 being the best */
    get step() {
      return step
    },
    sample(dt: number): Verdict {
      if (dt > 1000) return null // a hidden tab, not a slow frame
      if (skip > 0) {
        skip -= dt
        return null
      }
      frames++
      ms += dt
      if (ms < window) return null
      const fps = (frames * 1000) / ms
      frames = ms = 0
      bad = fps < target ? bad + 1 : 0
      if (bad < strikes) return null
      bad = 0
      if (step < steps - 1) {
        step++
        skip = warmUp
        return 'lower'
      }
      return fps < giveUp ? 'give-up' : null
    },
  }
}
