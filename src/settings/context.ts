import { createContext, useContext } from 'react'
import { resolveSettings, type SavedSettings, type Settings } from './settings'

export interface SettingsValue {
  settings: Settings
  /** Whether a setup is saved in this browser (or the defaults are in use). */
  saved: boolean
  /** Saves a setup in this browser; null forgets it and goes back to the defaults. */
  save: (saved: SavedSettings | null) => void
  /** Writes a pending change to storage now, instead of a moment later. */
  flush: () => void
  /** The last write failed: the browser has no room for this setup (too many or too big photos). */
  storageFull: boolean
}

export const SettingsContext = createContext<SettingsValue>({
  settings: resolveSettings(null),
  saved: false,
  save: () => {},
  flush: () => {},
  storageFull: false,
})

/** The game's settings: the defaults from src/config.ts with any saved setup on top. */
export function useSettings(): SettingsValue {
  return useContext(SettingsContext)
}
