import { useEffect, type ReactNode } from 'react'
import { TextContext } from './context'
import { ptPT } from './pt-PT'

/** Provides the on-screen text. Only Portuguese (Portugal) for now. */
export function TextProvider({ children }: { children: ReactNode }) {
  const messages = ptPT
  useEffect(() => {
    document.documentElement.lang = messages.lang
  }, [messages.lang])
  return <TextContext.Provider value={messages}>{children}</TextContext.Provider>
}
