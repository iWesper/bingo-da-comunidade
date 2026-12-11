import { describe, expect, it } from 'vitest'
import { boardLayout, clampCustom, columnLetter, formatMax } from './format'

describe('formatMax', () => {
  it('gives each preset its top number', () => {
    expect(formatMax('90')).toBe(90)
    expect(formatMax('75')).toBe(75)
    expect(formatMax('custom', 40)).toBe(40)
  })

  it('keeps a custom range between 10 and 99', () => {
    expect(clampCustom(3)).toBe(10)
    expect(clampCustom(150)).toBe(99)
    expect(clampCustom(24.6)).toBe(25)
    expect(clampCustom(Number.NaN)).toBe(30)
  })
})

describe('columnLetter', () => {
  it('calls 75-ball numbers by their column', () => {
    expect([1, 15, 16, 30, 31, 45, 46, 60, 61, 75].map((n) => columnLetter(n, 75))).toEqual([
      'B', 'B', 'I', 'I', 'N', 'N', 'G', 'G', 'O', 'O',
    ])
  })

  it('has no letters in other formats', () => {
    expect(columnLetter(7, 90)).toBeNull()
    expect(columnLetter(7, 30)).toBeNull()
  })
})

describe('boardLayout', () => {
  it('lays out 90 as nine rows of ten', () => {
    const b = boardLayout(90)
    expect(b.columns).toBe(10)
    expect(b.rows).toHaveLength(9)
    expect(b.rows.flatMap((r) => r.numbers)).toEqual(Array.from({ length: 90 }, (_, i) => i + 1))
  })

  it('lays out 75 as B-I-N-G-O rows of fifteen', () => {
    const b = boardLayout(75)
    expect(b.columns).toBe(15)
    expect(b.rows.map((r) => r.letter)).toEqual(['B', 'I', 'N', 'G', 'O'])
    expect(b.rows[4].numbers.at(-1)).toBe(75)
  })

  it('ends a custom range on a short last row', () => {
    const b = boardLayout(23)
    expect(b.rows.map((r) => r.numbers.length)).toEqual([10, 10, 3])
  })
})
