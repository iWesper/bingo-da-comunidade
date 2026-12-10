import { useEffect, useMemo, type ReactNode } from 'react'
import { useSettings } from '../settings/context'
import { TextContext } from './context'
import { browserLanguages, detectLanguage, messagesFor } from './languages'

/**
 * Provides the on-screen text: the language chosen in the setup, or else the
 * browser's language. Also tells the page (and screen readers) which language
 * it is in.
 */
export function TextProvider({ children }: { children: ReactNode }) {
  const chosen = useSettings().settings.language
  const messages = useMemo(() => messagesFor(chosen ?? detectLanguage(browserLanguages())), [chosen])
  useEffect(() => {
    document.documentElement.lang = messages.lang
  }, [messages.lang])
  return <TextContext.Provider value={messages}>{children}</TextContext.Provider>
}
