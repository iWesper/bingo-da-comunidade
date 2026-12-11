import { useText } from '../i18n/context'
import type { Language } from '../i18n/languages'
import { useSettings } from '../settings/context'
import { themeText } from './catalog'
import { THEMES } from '.'

/** The theme in use, with its words in the game's language. */
export function useTheme() {
  const id = useSettings().settings.theme
  const lang = useText().lang as Language
  return { theme: THEMES[id], words: themeText(id, lang) }
}
