import type { ComponentProps } from 'react'

type Props = ComponentProps<'button'> & { tone?: 'paper' | 'ink' | 'gold' | 'ghost'; size?: 'md' | 'lg' }

/** A vintage "BILHETE" ticket stub, as a button. */
export function TicketButton({ tone = 'paper', size = 'md', className = '', children, ...rest }: Props) {
  const tones = {
    paper: 'bg-paper text-ink',
    ink: 'bg-ink text-paper',
    gold: 'bg-gold text-night',
    ghost: 'bg-paper/15 text-paper hover:bg-paper/25',
  }
  const sizes = {
    md: 'px-[2.6vh] py-[1.1vh] text-[2vh]',
    lg: 'px-[4vh] py-[1.8vh] text-[3vh]',
  }
  return (
    <button
      type="button"
      className={`ticket relative inline-flex cursor-pointer items-center gap-[1vh] font-type uppercase tracking-[0.12em] transition-transform hover:-rotate-1 active:scale-95 ${tones[tone]} ${sizes[size]} ${className}`}
      {...rest}
    >
      <span aria-hidden className="absolute inset-y-[18%] left-[1.6vh] border-l-2 border-dashed border-current opacity-40" />
      <span className="pl-[1.4vh]">{children}</span>
    </button>
  )
}
