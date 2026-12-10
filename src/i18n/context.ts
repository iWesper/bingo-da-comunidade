import { createContext, useContext } from 'react'
import { ptPT, type Messages } from './pt-PT'

export const TextContext = createContext<Messages>(ptPT)

/** The on-screen text in the current language. */
export function useText(): Messages {
  return useContext(TextContext)
}
