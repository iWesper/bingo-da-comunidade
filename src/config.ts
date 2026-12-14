/** Who made the game, for the credit line on the start screen (hidden with `showCredit: false`). */
export const CREDIT = 'Luís Costa · RH+ Rumo ao Horizonte Positivo · Capela de São José'
/** The name in CREDIT that links to its author's site. */
export const CREDIT_AUTHOR = { name: 'Luís Costa', url: 'https://luiscosta.dev' }

import type { FormatKind } from './game/format'
import type { Language } from './i18n/languages'
import type { ThemeId } from './themes/types'

export interface Prize {
  title: string
  /**
   * Optional: which stage of the game this prize is for. A 'line' prize and the
   * 'bingo' prize after it belong to the same game.
   */
  stage?: 'line' | 'bingo'
  /** A smaller handwritten line under the title. */
  detail?: string
  /** What's inside, one line each. */
  items?: string[]
  /**
   * Optional photo: a file inside public/, e.g. 'local/prizes/cabaz.webp'.
   * Keep prize photos in public/local/ so they are never committed.
   */
  image?: string
  /** Describes the photo for screen readers. Needed when there is an image. */
  alt?: string
}

export interface BingoConfig {
  /** Small line above the title, e.g. the parish or group. Empty to hide it. */
  place: string
  /**
   * The big title on screen. Leave out to use the theme's, in the game's language
   * ("Bingo" for Globo, "Magusto" for Castanhas in Portuguese…).
   */
  title?: string
  /** Handwritten line after the title. Empty to hide it; leave out to use the theme's. */
  subtitle?: string
  /** Show the credit line ("Criado por Luís Costa · RH+ …") on the start screen. */
  showCredit: boolean
  /**
   * The look of the stage: 'globo' (the wire bingo cage, any time of year) or
   * 'castanhas' (a chestnut roaster over the fire, for autumn). Leave out for 'globo'.
   */
  theme?: ThemeId
  /**
   * Which cards you play with: '90' (common in Portugal, Spain and the UK),
   * '75' (common in Brazil and the US, called by column: B, I, N, G, O) or
   * 'custom' (1 to `customMax`). Leave out for '90'.
   */
  format?: FormatKind
  /** The top number for the 'custom' format, from 10 to 99. */
  customMax?: number
  /**
   * The language of everything the game shows: 'pt-PT', 'pt-BR', 'es' or 'en'.
   * Leave out to follow the browser's language. Your own texts (title, prizes)
   * are shown as you write them.
   */
  language?: Language
  /**
   * One prize per game, in order: the first is game 1. Empty to hide the prizes button;
   * leave out to show the theme's example prizes.
   */
  prizes?: Prize[]
}

// The defaults for your event. A setup saved in the browser overrides them
// (see src/settings/). Edit this for your event. To replay the original RH+ Magusto, swap it for
// the preset: `import { MAGUSTO_2026 } from './presets/magusto-2026'` and
// `export const CONFIG = MAGUSTO_2026`.
export const CONFIG: BingoConfig = {
  place: '',
  showCredit: true,
  theme: 'globo',
  format: '90',
}
