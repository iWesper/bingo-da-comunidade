import type { ComponentType, LazyExoticComponent, RefObject } from 'react'
import type { Prize } from '../config'
import type { RevealStage } from '../game/useReveal'
import type { HeroPoint } from '../ui/heroPoint'

/** The themes that ship with the game. Add yours here and in ./index.ts. */
export type ThemeId = 'globo' | 'castanhas'

/** What the 2D scene gets. It must work on its own: slow laptops only ever see this one. */
export interface Stage2DProps {
  stage: RevealStage
  hasNumber: boolean
  /** Roll number: seeds the small per-roll variations, so no two draws look the same. */
  seed: number
  /** Something covers the stage (start card, pause, a dialog): pause any idle loops. */
  covered: boolean
  /** Fill this in with where the hero is on screen: the number's Polaroid flies from there. */
  heroPoint?: RefObject<HeroPoint | null>
}

/** What the optional 3D scene gets. */
export interface Stage3DProps extends Omit<Stage2DProps, 'heroPoint'> {
  /** Reduced motion: hold a still frame. */
  still: boolean
  /** The laptop can't keep up: the game switches to the 2D scene. */
  onTooSlow: () => void
  heroPoint: RefObject<HeroPoint | null>
}

/**
 * The reveal in sound. Each schedules onto (ctx, out) from time t, so it can also be
 * rendered offline. See src/sound/sfx.ts for the building blocks.
 */
export interface ThemeSounds {
  /** The draw is being shaken up (`dur` seconds). */
  rattle: (ctx: BaseAudioContext, out: AudioNode, t: number, dur: number) => void
  /** The chosen one comes out. */
  pop: (ctx: BaseAudioContext, out: AudioNode, t: number) => void
  /** It lands. Call `tagOut` from sfx.ts at the same time for the shared Polaroid flick and bell. */
  land: (ctx: BaseAudioContext, out: AudioNode, t: number) => void
}

/** A theme's words, in one language. */
export interface ThemeText {
  /** In the theme picker. */
  name: string
  description: string
  /** Shown until the organiser writes their own. */
  title: string
  subtitle: string
  /** Example prizes, until the organiser writes their own. */
  prizes: Prize[]
  /** Pause screen: what the sound option plays. */
  sound: string
  /** Pause screen: the 2D option. */
  lite: string
  /** Undo confirmation: where the number goes back to. */
  undoBody: string
}

/** Everything a theme brings. Only the 2D scene, its sounds and its text are required. */
export interface Theme {
  id: ThemeId
  Stage2D: ComponentType<Stage2DProps>
  /** Optional, and loaded only when needed. Leave out for a 2D-only theme. */
  Stage3D?: LazyExoticComponent<ComponentType<Stage3DProps>>
  sounds: ThemeSounds
  /**
   * Show the numbers as bingo balls instead of Polaroids and a film strip: the colour of
   * the ball for each draw (the same seed the scene gets, so it matches the one that came out).
   */
  ball?: (seed: number) => string
}
