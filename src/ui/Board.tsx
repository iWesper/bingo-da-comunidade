import type { CSSProperties } from 'react'
import { MAX_NUMBER } from '../game/game'
import { useText } from '../i18n/context'
import { Num } from './Num'

interface GridProps {
  drawn: readonly number[]
  /** Numbers read out from a card being checked: ringed green if drawn, red if not. */
  checked?: ReadonlySet<number>
  /** Cell height in vh, so the same grid fits the full panel and the bingo check. */
  cell?: number
}

/** The 1–90 grid. Drawn numbers are filled; the latest one is highlighted. */
export function BoardGrid({ drawn, checked, cell = 7.4 }: GridProps) {
  const t = useText()
  const taken = new Set(drawn)
  const last = drawn.at(-1)
  return (
    <ol className="grid grid-cols-10 gap-[0.9vh] portrait:gap-[1vw]">
      {Array.from({ length: MAX_NUMBER }, (_, i) => i + 1).map((n) => {
        const on = taken.has(n)
        const isChecked = checked?.has(n)
        const tone = isChecked
          ? on
            ? 'bg-ink text-paper ring-[0.55vh] ring-[#6f8f2f]'
            : 'bg-[#b3301a] text-paper ring-[0.55vh] ring-[#b3301a]/40'
          : n === last
            ? 'bg-ember text-night ring-[0.5vh] ring-gold'
            : on
              ? 'bg-ink text-paper'
              : 'text-ink/25'
        return (
          <li
            key={n}
            aria-label={t.board.cell(n, on, isChecked ? on : null)}
            style={{ '--cell': `${cell}vh` } as CSSProperties}
            className={`relative grid aspect-square h-(--cell) place-items-center justify-self-center rounded-full font-display text-[calc(var(--cell)*0.6)] leading-none portrait:h-[min(var(--cell),7.6vw)] portrait:text-[calc(min(var(--cell),7.6vw)*0.6)] ${tone}`}
          >
            <Num n={n} />
            {isChecked && (
              <span
                aria-hidden
                className={`absolute -top-[0.4vh] -right-[0.4vh] grid size-[2.6vh] place-items-center rounded-full font-type text-[1.7vh] portrait:size-[3.4vw] portrait:text-[2.2vw] ${on ? 'bg-[#6f8f2f] text-paper' : 'bg-paper text-[#b3301a]'}`}
              >
                {on ? '✓' : '✕'}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/** Full 1–90 panel (V), big enough to read from the hall. */
export function Board({ drawn }: { drawn: readonly number[] }) {
  const t = useText()
  return (
    <div className="paper w-[min(94vw,150vh)] rotate-[0.4deg] px-[4vh] pt-[3vh] pb-[4vh] portrait:px-[3vw]">
      <div className="mb-[2vh] flex items-baseline justify-between">
        <h2 className="font-display text-[5.5vh] leading-none portrait:text-[8vw]">{t.board.title}</h2>
        <p className="font-type text-[2.4vh] text-ink-soft">
          {t.board.count(drawn.length, MAX_NUMBER)} · <kbd>V</kbd> {t.board.or} <kbd>Esc</kbd> {t.board.toClose}
        </p>
      </div>
      <BoardGrid drawn={drawn} />
    </div>
  )
}
