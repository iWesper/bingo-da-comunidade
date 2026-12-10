import { useCallback, useState } from 'react'

const KEY = 'bingo-da-comunidade:lite'
const params = new URLSearchParams(window.location.search)

/** URL overrides, handy for rehearsal: ?lite forces 2D, ?force3d disables the slow-laptop guard. */
export const FORCE_3D = params.has('force3d')

function read() {
  if (params.has('lite')) return true
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

/** "Modo leve": 2D roaster instead of 3D. Persisted, and flipped on automatically if 3D struggles. */
export function useLite() {
  const [lite, setLiteState] = useState(read)
  const [auto, setAuto] = useState(false)
  const setLite = useCallback((on: boolean, automatic = false) => {
    setLiteState(on)
    setAuto(on && automatic)
    try {
      localStorage.setItem(KEY, on ? '1' : '0')
    } catch {
      // ignore
    }
  }, [])
  return { lite, auto, setLite }
}
