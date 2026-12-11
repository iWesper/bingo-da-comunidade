import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { SettingsContext } from './context'
import { parseSetup, resolveSettings, toSetupFile, type SavedSettings } from './settings'

const KEY = 'bingo-da-comunidade:setup'
/** Typing changes the setup on every key; the browser's storage is written a moment later. */
const STORE_DELAY = 400

function load(): SavedSettings | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = parseSetup(JSON.parse(raw))
    return parsed.ok ? parsed.settings : null
  } catch {
    return null
  }
}

/** Writes the setup; false when the browser has no room for it (too many or too big photos). */
function store(next: SavedSettings | null): boolean {
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(toSetupFile(next)))
    else localStorage.removeItem(KEY)
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') return false
    // Storage blocked (private mode etc.): the setup lasts until the page closes.
  }
  return true
}

/**
 * Holds the settings for the whole app and keeps a saved setup in this browser.
 * A change shows at once; the write to storage follows a moment later, so a
 * setup with photos isn't copied on every key press.
 */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(load)
  const [storageFull, setStorageFull] = useState(false)
  const pending = useRef<{ next: SavedSettings | null } | null>(null)
  const timer = useRef(0)

  const flush = useCallback(() => {
    clearTimeout(timer.current)
    if (!pending.current) return
    const { next } = pending.current
    pending.current = null
    setStorageFull(!store(next))
  }, [])

  const save = useCallback(
    (next: SavedSettings | null) => {
      setSaved(next)
      pending.current = { next }
      clearTimeout(timer.current)
      timer.current = window.setTimeout(flush, STORE_DELAY)
    },
    [flush],
  )

  // Closing the tab mid-typing still keeps the last change.
  useEffect(() => {
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [flush])

  const value = useMemo(
    () => ({ settings: resolveSettings(saved), saved: saved !== null, save, flush, storageFull }),
    [saved, save, flush, storageFull],
  )
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
