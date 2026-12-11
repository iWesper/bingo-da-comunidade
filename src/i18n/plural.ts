/** Picks the singular or plural form. Enough for the four languages the game ships in. */
export const plural = (n: number, one: string, other: string) => (n === 1 ? one : other)
