import { SLOW, type RevealStage } from '../game/useReveal'

/** Stop-motion frame rate ("on twos"), used only with ?stopmotion. */
export const FPS = 12

/**
 * Smooth 60fps is the default. `?stopmotion` brings back the original hand-made look:
 * the scene renders 12 times a second and paper objects move in 24fps steps.
 */
export const STOP_MOTION = new URLSearchParams(window.location.search).has('stopmotion')

export interface Timeline {
  stage: RevealStage
  /** performance.now() when `stage` began */
  since: number
  hasNumber: boolean
  still: boolean
  /** which roll this is: seeds the small per-roll variations */
  seed: number
  /** seconds the scene has been moving: for fire, smoke and anything else that never stops */
  time: number
  /** only what never stops is still going (a fire, steam): everything else can stay as it is */
  resting: boolean
  /** seconds since the last frame, for easing; never a jump, even after a long rest */
  dt: number
}

export const secondsIn = (tl: Timeline) => (performance.now() - tl.since) / 1000 / SLOW
