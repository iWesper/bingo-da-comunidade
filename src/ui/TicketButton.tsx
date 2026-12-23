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

/** The small rounded buttons under the tickets: things the operator reaches for now and then. */
export function HeaderChip({ gold = false, className = '', ...rest }: ComponentProps<'button'> & { gold?: boolean }) {
  return (
    <button
      type="button"
      className={`cursor-pointer rounded-full border px-[1.4vh] py-[0.4vh] font-type text-[1.8vh] whitespace-nowrap transition-colors ${gold ? 'border-gold/60 text-gold hover:bg-gold/15' : 'border-paper/40 text-paper/80 hover:bg-paper/10 hover:text-paper'} ${className}`}
      {...rest}
    />
  )
}
