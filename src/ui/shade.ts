/** Mixes a #rrggbb colour towards white (amount > 0) or black (amount < 0). */
export function shade(hex: string, amount: number): string {
  const v = parseInt(hex.slice(1), 16)
  const to = amount > 0 ? 255 : 0
  const a = Math.abs(amount)
  const mix = (c: number) => Math.round(c + (to - c) * a)
  const r = mix(v >> 16)
  const g = mix((v >> 8) & 255)
  const b = mix(v & 255)
  return `rgb(${r} ${g} ${b})`
}
