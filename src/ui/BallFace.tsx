import type { ReactNode } from 'react'
import { useFormat } from '../game/useFormat'
import { Num } from './Num'
import { shade } from './shade'

/**
 * A bingo ball seen face on: a coloured ball with a white disc and the number on it.
 * Sized by its own width, so the same face works full size and in the rack.
 * `children` replaces what's on the disc (the reveal animates its own number).
 */
export function BallFace({
  n,
  colour,
  className = '',
  children,
}: {
  n?: number
  colour: string
  className?: string
  children?: ReactNode
}) {
  const letter = useFormat().letter(n ?? 0)
  return (
    <span
      className={`@container relative grid aspect-square place-items-center rounded-full ${className}`}
      style={{
        background: `radial-gradient(circle at 34% 28%, ${shade(colour, 0.45)} 0%, ${colour} 42%, ${shade(colour, -0.45)} 100%)`,
      }}
    >
      <span className="relative grid aspect-square w-[80%] place-items-center rounded-full bg-[#fbf7ee] shadow-[inset_0_-1.2cqw_2.4cqw_rgb(0_0_0/0.18),0_0_0_0.6cqw_rgb(0_0_0/0.08)]">
        {children ??
          (n !== undefined && (
            <span className={`font-display leading-none text-ink ${letter ? 'text-[34cqw]' : 'text-[46cqw]'}`}>
              <Num n={n} letter={letter} letterClass="text-ink-soft" />
            </span>
          ))}
      </span>
      {/* the shine of a plastic ball */}
      <span
        aria-hidden
        className="absolute top-[9%] left-[18%] h-[16%] w-[26%] -rotate-[28deg] rounded-[50%] bg-white/35 blur-[1.2cqw]"
      />
    </span>
  )
}
