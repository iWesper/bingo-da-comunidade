/**
 * The bingo formats communities play. Presets cover the common cards; the
 * custom range is for home-made cards and kids' games.
 */
export type FormatKind = '90' | '75' | 'custom'

export const FORMATS: readonly FormatKind[] = ['90', '75', 'custom']

/** Smallest and largest top number for a custom range (always starting at 1). */
export const CUSTOM_MIN = 10
export const CUSTOM_MAX = 99
export const CUSTOM_DEFAULT = 30

/** The highest number in play for a format. */
export function formatMax(kind: FormatKind, customMax: number = CUSTOM_DEFAULT): number {
  if (kind === '75') return 75
  if (kind === 'custom') return clampCustom(customMax)
  return 90
}

/** Keeps a custom top number inside the allowed range. */
export function clampCustom(n: number): number {
  if (!Number.isFinite(n)) return CUSTOM_DEFAULT
  return Math.min(CUSTOM_MAX, Math.max(CUSTOM_MIN, Math.round(n)))
}

const BINGO = ['B', 'I', 'N', 'G', 'O'] as const

/**
 * The column letter a number is called with in 75-ball bingo
 * (B 1–15, I 16–30, N 31–45, G 46–60, O 61–75). Other formats have none.
 */
export function columnLetter(n: number, max: number): string | null {
  if (max !== 75 || n < 1 || n > 75) return null
  return BINGO[Math.floor((n - 1) / 15)]
}

/** How the board lays out a format: rows of numbers, each with an optional letter. */
export interface BoardLayout {
  columns: number
  rows: { letter: string | null; numbers: number[] }[]
}

export function boardLayout(max: number): BoardLayout {
  if (max === 75) {
    return {
      columns: 15,
      rows: BINGO.map((letter, i) => ({ letter, numbers: Array.from({ length: 15 }, (_, j) => i * 15 + j + 1) })),
    }
  }
  const rows: BoardLayout['rows'] = []
  for (let start = 1; start <= max; start += 10) {
    rows.push({ letter: null, numbers: Array.from({ length: Math.min(10, max - start + 1) }, (_, j) => start + j) })
  }
  return { columns: 10, rows }
}
