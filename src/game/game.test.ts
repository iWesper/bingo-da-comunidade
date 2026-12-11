import { describe, expect, it } from 'vitest'
import { checkCard, cryptoRandomInt, gameReducer, initialState, parseCardNumber, parseState, pickNext, remaining, type GameState } from './game'

const playing = (drawn: number[] = [], max = 90): GameState => ({ phase: 'playing', game: 1, drawn, max })

describe('pickNext', () => {
  it('never returns a drawn number and exhausts all 90 exactly once', () => {
    let drawn: number[] = []
    for (let i = 0; i < 90; i++) {
      const n = pickNext(drawn)!
      expect(drawn).not.toContain(n)
      drawn = [...drawn, n]
    }
    expect(new Set(drawn).size).toBe(90)
    expect(pickNext(drawn)).toBeNull()
  })

  it('picks from the remaining pool by index', () => {
    expect(pickNext([1, 2], 90, () => 0)).toBe(3)
    expect(pickNext([], 90, (max) => max - 1)).toBe(90)
  })
})

describe('cryptoRandomInt', () => {
  it('stays in range', () => {
    for (let i = 0; i < 2000; i++) {
      const v = cryptoRandomInt(7)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(7)
    }
  })
})

describe('gameReducer', () => {
  it('only draws while playing, and rejects duplicates / out of range', () => {
    const intro = initialState()
    expect(gameReducer(intro, { type: 'draw', n: 5 })).toBe(intro)
    const s = gameReducer(playing([5]), { type: 'draw', n: 5 })
    expect(s.drawn).toEqual([5])
    expect(gameReducer(playing(), { type: 'draw', n: 91 }).drawn).toEqual([])
    expect(gameReducer(playing(), { type: 'draw', n: 0 }).drawn).toEqual([])
    expect(gameReducer(playing([1]), { type: 'draw', n: 2 }).drawn).toEqual([1, 2])
  })

  it('undo also works while paused, but not on the intro or after a bingo', () => {
    expect(gameReducer({ phase: 'paused', game: 1, drawn: [4, 8], max: 90 }, { type: 'undo' }).drawn).toEqual([4])
    const won: GameState = { phase: 'won', game: 1, drawn: [4], max: 90 }
    expect(gameReducer(won, { type: 'undo' })).toBe(won)
  })

  it('undo removes the last number only', () => {
    expect(gameReducer(playing([4, 8]), { type: 'undo' }).drawn).toEqual([4])
    const empty = playing()
    expect(gameReducer(empty, { type: 'undo' })).toBe(empty)
  })

  it('bingo needs at least one number and can be continued', () => {
    expect(gameReducer(playing(), { type: 'bingo' }).phase).toBe('playing')
    const won = gameReducer(playing([3]), { type: 'bingo' })
    expect(won.phase).toBe('won')
    expect(gameReducer(won, { type: 'continue' })).toEqual(playing([3]))
  })

  it('new game bumps the counter and clears numbers', () => {
    const next = gameReducer({ phase: 'won', game: 2, drawn: [1, 2], max: 90 }, { type: 'newGame' })
    expect(next).toEqual({ phase: 'playing', game: 3, drawn: [], max: 90 })
  })

  it('pause/resume round-trips', () => {
    const paused = gameReducer(playing([9]), { type: 'pause' })
    expect(paused.phase).toBe('paused')
    expect(gameReducer(paused, { type: 'draw', n: 10 })).toBe(paused)
    expect(gameReducer(paused, { type: 'resume' }).phase).toBe('playing')
  })
})

describe('parseState', () => {
  it('accepts valid state and rejects junk', () => {
    expect(parseState(playing([1, 2]))).toEqual(playing([1, 2]))
    expect(parseState(null)).toBeNull()
    expect(parseState({ phase: 'x', game: 1, drawn: [] })).toBeNull()
    expect(parseState({ phase: 'playing', game: 1, drawn: [1, 1] })).toBeNull()
    expect(parseState({ phase: 'playing', game: 0, drawn: [] })).toBeNull()
    expect(parseState({ phase: 'playing', game: 1, drawn: [91] })).toBeNull()
  })
})

it('remaining is complement of drawn', () => {
  expect(remaining([1, 90]).length).toBe(88)
})


describe('checkCard', () => {
  it('marks each card number and reports what is missing', () => {
    const r = checkCard([5, 12, 47], [12, 5, 80])
    expect(r.results).toEqual([
      { n: 5, drawn: true },
      { n: 12, drawn: true },
      { n: 47, drawn: false },
    ])
    expect(r.missing).toEqual([47])
    expect(r.allDrawn).toBe(false)
  })
  it('is a bingo only when every number came out, and never for an empty card', () => {
    expect(checkCard([1, 2], [2, 1, 3]).allDrawn).toBe(true)
    expect(checkCard([], [1]).allDrawn).toBe(false)
  })
})

describe('parseCardNumber', () => {
  it('accepts 1–90 only', () => {
    expect(parseCardNumber(' 7 ')).toBe(7)
    expect(parseCardNumber('90')).toBe(90)
    expect(parseCardNumber('0')).toBeNull()
    expect(parseCardNumber('91')).toBeNull()
    expect(parseCardNumber('1a')).toBeNull()
    expect(parseCardNumber('')).toBeNull()
  })
})

describe('formats', () => {
  it('draws every number of a smaller range exactly once', () => {
    let drawn: number[] = []
    for (let i = 0; i < 75; i++) drawn = [...drawn, pickNext(drawn, 75)!]
    expect([...drawn].sort((a, b) => a - b)).toEqual(Array.from({ length: 75 }, (_, i) => i + 1))
    expect(pickNext(drawn, 75)).toBeNull()
  })

  it('rejects numbers above the range', () => {
    expect(gameReducer(playing([], 30), { type: 'draw', n: 31 }).drawn).toEqual([])
    expect(parseCardNumber('31', 30)).toBeNull()
    expect(parseCardNumber('30', 30)).toBe(30)
  })

  it('starts over when the format changes, and keeps the range on reset', () => {
    expect(gameReducer(playing([5, 80]), { type: 'format', max: 75 })).toEqual(initialState(75))
    const same = playing([5])
    expect(gameReducer(same, { type: 'format', max: 90 })).toBe(same)
    expect(gameReducer(playing([5], 30), { type: 'reset' })).toEqual(initialState(30))
  })

  it('reads games saved before formats existed as 90-ball', () => {
    expect(parseState({ phase: 'paused', game: 2, drawn: [88] })).toEqual({ phase: 'paused', game: 2, drawn: [88], max: 90 })
    expect(parseState({ phase: 'paused', game: 2, drawn: [70], max: 30 })).toBeNull()
  })
})
