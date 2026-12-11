import { createContext, useContext } from 'react'
import { resolveSettings, type SavedSettings, type Settings } from './settings'

export interface SettingsValue {
  settings: Settings
  /** Whether a setup is saved in this browser (or the defaults are in use). */
  saved: boolean
  /**
   * Saves a setup in this browser; null forgets it and goes back to the defaults.
   * Returns false when the browser has no room for it (too many or too big photos).
   */
  save: (saved: SavedSettings | null) => boolean
}

export const SettingsContext = createContext<SettingsValue>({ settings: resolveSettings(null), saved: false, save: () => true })

/** The game's settings: the defaults from src/config.ts with any saved setup on top. */
export function useSettings(): SettingsValue {
  return useContext(SettingsContext)
}
