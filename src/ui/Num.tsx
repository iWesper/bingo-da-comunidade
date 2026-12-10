/** A bingo number, underlined when it could be read upside down (6/9). */
export function Num({ n, className = '' }: { n: number; className?: string }) {
  const flip = n === 6 || n === 9
  return <span className={`${flip ? 'flip-mark' : ''} ${className}`}>{n}</span>
}
