import { useEffect, useReducer } from 'react'
import { gameReducer, initialState, parseState, type GameState } from './game'

const KEY = 'bingo-da-comunidade:v1'

function load(max: number): GameState {
  try {
    const raw = localStorage.getItem(KEY)
    const saved = raw ? parseState(JSON.parse(raw)) : null
    // A game saved with another format can't be resumed: start fresh.
    return saved && saved.max === max ? saved : initialState(max)
  } catch {
    return initialState(max)
  }
}

/** Game state that survives refreshes and closed tabs. `max` is the top number of the chosen format. */
export function useGame(max: number) {
  const [state, dispatch] = useReducer(gameReducer, max, load)
  useEffect(() => {
    if (state.max !== max) dispatch({ type: 'format', max })
  }, [max, state.max])
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      // Storage blocked (private mode etc.) — the game still works, it just won't survive a refresh.
    }
  }, [state])
  return [state, dispatch] as const
}
