import type { Language } from '../i18n/languages'
import { castanhasText } from './castanhas/text'
import { globoText } from './globo/text'
import type { ThemeId, ThemeText } from './types'

/**
 * The themes by name and words only: no scenes, so settings and tests can use it
 * without loading any drawing code. The scenes are in ./index.ts.
 */
export const THEME_IDS: readonly ThemeId[] = ['globo', 'castanhas']

/** Year-round, so it's what a new game opens with. */
export const DEFAULT_THEME: ThemeId = 'globo'

const TEXT: Record<ThemeId, Record<Language, ThemeText>> = { globo: globoText, castanhas: castanhasText }

export const isThemeId = (v: unknown): v is ThemeId => THEME_IDS.includes(v as ThemeId)

export function themeText(id: ThemeId, language: Language): ThemeText {
  return TEXT[id][language]
}
