import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

export type OfflineStatus = 'unsupported' | 'preparing' | 'ready'

const supported = typeof navigator !== 'undefined' && 'serviceWorker' in navigator

/** Whether the app is fully cached for venues with no wifi, plus any pending update. */
export function useOffline() {
  // Registration can be refused even where service workers exist (privacy settings, some
  // private windows, policies). Without this the screen would say "preparing" forever.
  const [refused, setRefused] = useState(false)
  const {
    offlineReady: [offlineReady],
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({ onRegisterError: () => setRefused(true) })

  // An *active* worker means precaching finished (install only succeeds once every file is cached).
  // Any later load of the page, online or not, is then served from cache.
  const [active, setActive] = useState(false)
  useEffect(() => {
    if (!supported) return
    let alive = true
    navigator.serviceWorker.ready.then(() => alive && setActive(true))
    return () => {
      alive = false
    }
  }, [])

  const status: OfflineStatus = !supported || refused ? 'unsupported' : offlineReady || active ? 'ready' : 'preparing'
  return { status, needRefresh, update: () => updateServiceWorker(true) }
}
