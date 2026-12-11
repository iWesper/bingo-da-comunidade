import type { Prize } from '../config'

export type NumberedPrize = Prize & { game: number }

/**
 * Gives each prize its game. Prizes go in order, one game each, except that a
 * 'line' prize shares its game with the prize after it.
 */
export function numberPrizes<P extends Pick<Prize, 'stage'> = Prize>(prizes: readonly P[]): (P & { game: number })[] {
  let game = 1
  return prizes.map((p) => {
    const numbered = { ...p, game }
    if (p.stage !== 'line') game++
    return numbered
  })
}
