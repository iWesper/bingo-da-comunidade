/** The credit line on the start screen (hidden with `showCredit: false`). */
export const CREDIT = 'Criado por Luís Costa · RH+ Rumo ao Horizonte Positivo · Capela de São José'

export interface Prize {
  title: string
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
  /** The big title on screen. */
  title: string
  /** Handwritten line after the title. Empty to hide it. */
  subtitle: string
  /** Show the credit line ("Criado por Luís Costa · RH+ …") on the start screen. */
  showCredit: boolean
  /** One prize per game, in order: the first is game 1. Leave empty to hide the prizes button. */
  prizes: Prize[]
}

// The defaults for your event. A setup saved in the browser overrides them
// (see src/settings/). Edit this for your event. To replay the original RH+ Magusto, swap it for
// the preset: `import { MAGUSTO_2026 } from './presets/magusto-2026'` and
// `export const CONFIG = MAGUSTO_2026`.
export const CONFIG: BingoConfig = {
  place: '',
  title: 'Magusto',
  subtitle: 'e castanhas quentes…',
  showCredit: true,
  prizes: [
    {
      title: 'Cabaz surpresa',
      items: ['Doces caseiros', 'Uma vela', 'Chá de inverno', 'E mais uma surpresa'],
    },
    {
      title: 'Prémio final',
      detail: 'para quem fizer o último bingo',
    },
  ],
}
