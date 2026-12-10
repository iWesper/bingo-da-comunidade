/**
 * A bingo number, underlined when it could be read upside down (6/9). In 75-ball
 * bingo, `letter` puts the column letter (B, I, N, G, O) in front, a little
 * smaller, on the same baseline. `letterClass` colours it (it inherits by default).
 */
export function Num({
  n,
  letter,
  letterClass = '',
  className = '',
}: {
  n: number
  letter?: string | null
  letterClass?: string
  className?: string
}) {
  const flip = n === 6 || n === 9
  return (
    <span className={className}>
      {letter && <span className={`mr-[0.12em] text-[0.62em] ${letterClass}`}>{letter}</span>}
      <span className={flip ? 'flip-mark' : ''}>{n}</span>
    </span>
  )
}
