import { useEffect, useReducer } from 'react'
import { gameReducer, initialState, parseState, type GameState } from './game'

const KEY = 'bingo-da-comunidade:v1'

function load(): GameState {
  try {
    const raw = localStorage.getItem(KEY)
    return (raw && parseState(JSON.parse(raw))) || initialState
  } catch {
    return initialState
  }
}

/** Game state that survives refreshes and closed tabs. */
export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, undefined, load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      // Storage blocked (private mode etc.) — the game still works, it just won't survive a refresh.
    }
  }, [state])
  return [state, dispatch] as const
}
