import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { SettingsContext } from './context'
import { parseSetup, resolveSettings, toSetupFile, type Settings } from './settings'

const KEY = 'bingo-da-comunidade:setup'

function load(): Partial<Settings> | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = parseSetup(JSON.parse(raw))
    return parsed.ok ? parsed.settings : null
  } catch {
    return null
  }
}

/** Holds the settings for the whole app and keeps a saved setup in this browser. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(load)
  const save = useCallback((next: Partial<Settings> | null) => {
    setSaved(next)
    try {
      if (next) localStorage.setItem(KEY, JSON.stringify(toSetupFile(next)))
      else localStorage.removeItem(KEY)
    } catch {
      // Storage blocked (private mode etc.): the setup lasts until the page closes.
    }
  }, [])
  const value = useMemo(() => ({ settings: resolveSettings(saved), save }), [saved, save])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
