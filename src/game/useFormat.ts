import { useMemo } from 'react'
import { useSettings } from '../settings/context'
import { boardLayout, columnLetter, formatMax } from './format'

/** The chosen format: its top number, the 75-ball column letters and the board layout. */
export function useFormat() {
  const { format, customMax } = useSettings().settings
  const max = formatMax(format, customMax)
  return useMemo(
    () => ({
      max,
      /** The column letter for 75-ball, or null. */
      letter: (n: number) => columnLetter(n, max),
      /** "B 7" in 75-ball, "7" otherwise. */
      label: (n: number) => {
        const l = columnLetter(n, max)
        return l ? `${l} ${n}` : String(n)
      },
      layout: boardLayout(max),
    }),
    [max],
  )
}
