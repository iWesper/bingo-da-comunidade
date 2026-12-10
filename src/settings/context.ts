import { createContext, useContext } from 'react'
import { resolveSettings, type Settings } from './settings'

export interface SettingsValue {
  settings: Settings
  /** Saves a setup in this browser; null forgets it and goes back to the defaults. */
  save: (saved: Partial<Settings> | null) => void
}

export const SettingsContext = createContext<SettingsValue>({ settings: resolveSettings(null), save: () => {} })

/** The game's settings: the defaults from src/config.ts with any saved setup on top. */
export function useSettings(): SettingsValue {
  return useContext(SettingsContext)
}
