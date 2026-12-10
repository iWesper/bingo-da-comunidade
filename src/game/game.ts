/** The top number of the classic 90-ball game, and of games saved before formats existed. */
export const DEFAULT_MAX = 90

export type Phase = 'intro' | 'playing' | 'paused' | 'won'

export interface GameState {
  phase: Phase
  /** 1-based count of games played this night. */
  game: number
  /** Numbers drawn in the current game, oldest first. */
  drawn: number[]
  /** The highest number in play (90, 75, or a custom range starting at 1). */
  max: number
}

export type GameAction =
  | { type: 'start' }
  | { type: 'draw'; n: number }
  | { type: 'undo' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'bingo' }
  | { type: 'continue' }
  | { type: 'newGame' }
  | { type: 'reset' }
  /** The format changed: start over with the new range. */
  | { type: 'format'; max: number }

export const initialState = (max: number = DEFAULT_MAX): GameState => ({ phase: 'intro', game: 1, drawn: [], max })

export function remaining(drawn: readonly number[], max: number = DEFAULT_MAX): number[] {
  const taken = new Set(drawn)
  const out: number[] = []
  for (let n = 1; n <= max; n++) if (!taken.has(n)) out.push(n)
  return out
}

/** Unbiased integer in [0, max) from crypto, rejecting the modulo tail. */
export function cryptoRandomInt(max: number): number {
  const limit = Math.floor(0x1_0000_0000 / max) * max
  const buf = new Uint32Array(1)
  do crypto.getRandomValues(buf)
  while (buf[0] >= limit)
  return buf[0] % max
}

/** Picks the next number uniformly from those not yet drawn, or null when all are out. */
export function pickNext(
  drawn: readonly number[],
  max: number = DEFAULT_MAX,
  randomInt: (max: number) => number = cryptoRandomInt,
): number | null {
  const pool = remaining(drawn, max)
  return pool.length ? pool[randomInt(pool.length)] : null
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'start':
      return state.phase === 'intro' ? { ...state, phase: 'playing' } : state
    case 'draw': {
      const { n } = action
      const valid = Number.isInteger(n) && n >= 1 && n <= state.max && !state.drawn.includes(n)
      if (state.phase !== 'playing' || !valid) return state
      return { ...state, drawn: [...state.drawn, n] }
    }
    case 'undo':
      // Also from the pause screen: touch screens have no Ctrl+Z, so undo lives there.
      if ((state.phase !== 'playing' && state.phase !== 'paused') || state.drawn.length === 0) return state
      return { ...state, drawn: state.drawn.slice(0, -1) }
    case 'pause':
      return state.phase === 'playing' ? { ...state, phase: 'paused' } : state
    case 'resume':
      return state.phase === 'paused' ? { ...state, phase: 'playing' } : state
    case 'bingo':
      return state.phase === 'playing' && state.drawn.length > 0 ? { ...state, phase: 'won' } : state
    case 'continue':
      return state.phase === 'won' ? { ...state, phase: 'playing' } : state
    case 'newGame':
      if (state.phase === 'intro') return state
      return { ...state, phase: 'playing', game: state.game + 1, drawn: [] }
    case 'reset':
      return initialState(state.max)
    case 'format':
      return action.max === state.max ? state : initialState(action.max)
  }
}

/**
 * Validates anything read back from storage; returns null if it isn't a usable
 * state. Games saved before formats existed were all 90-ball.
 */
export function parseState(raw: unknown): GameState | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { phase, game, drawn, max: rawMax = DEFAULT_MAX } = raw as Record<string, unknown>
  if (!Number.isInteger(rawMax) || (rawMax as number) < 1) return null
  const max = rawMax as number
  const phases: Phase[] = ['intro', 'playing', 'paused', 'won']
  if (!phases.includes(phase as Phase)) return null
  if (!Number.isInteger(game) || (game as number) < 1) return null
  if (!Array.isArray(drawn)) return null
  const nums = drawn as unknown[]
  const ok = nums.every((n) => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= max)
  if (!ok || new Set(nums).size !== nums.length) return null
  return { phase: phase as Phase, game: game as number, drawn: nums as number[], max }
}

export interface CardCheck {
  results: { n: number; drawn: boolean }[]
  /** Numbers on the card that haven't come out yet. */
  missing: number[]
  allDrawn: boolean
}

/** Checks the numbers read out from a player's card against what has been drawn. */
export function checkCard(card: readonly number[], drawn: readonly number[]): CardCheck {
  const out = new Set(drawn)
  const results = card.map((n) => ({ n, drawn: out.has(n) }))
  const missing = results.filter((r) => !r.drawn).map((r) => r.n)
  return { results, missing, allDrawn: results.length > 0 && missing.length === 0 }
}

/** Parses what the operator typed into a card number, or null if it isn't 1–max. */
export function parseCardNumber(text: string, max: number = DEFAULT_MAX): number | null {
  const t = text.trim()
  if (!/^\d{1,2}$/.test(t)) return null
  const n = Number(t)
  return n >= 1 && n <= max ? n : null
}
