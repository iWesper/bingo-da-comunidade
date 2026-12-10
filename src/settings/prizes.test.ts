import { expect, it } from 'vitest'
import { numberPrizes } from './prizes'

it('gives one game per prize, and a line prize shares its game with the next one', () => {
  const games = numberPrizes([
    { title: 'A', stage: 'line' },
    { title: 'B', stage: 'bingo' },
    { title: 'C' },
    { title: 'D', stage: 'line' },
    { title: 'E' },
  ]).map((p) => p.game)
  expect(games).toEqual([1, 1, 2, 3, 3])
})
