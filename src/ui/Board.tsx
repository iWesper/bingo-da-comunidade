import type { CSSProperties } from 'react'
import { useFormat } from '../game/useFormat'
import { useText } from '../i18n/context'
import { Num } from './Num'
import { TicketButton } from './TicketButton'

interface GridProps {
  drawn: readonly number[]
  /** Numbers read out from a card being checked: ringed green if drawn, red if not. */
  checked?: ReadonlySet<number>
  /** Cell height in vh, so the same grid fits the full panel and the bingo check. */
  cell?: number
}

/**
 * The board of every number in play: rows of ten, or B-I-N-G-O rows of fifteen
 * in 75-ball. Drawn numbers are filled; the latest one is highlighted.
 */
export function BoardGrid({ drawn, checked, cell = 7.4 }: GridProps) {
  const t = useText()
  const { layout, label } = useFormat()
  const taken = new Set(drawn)
  const last = drawn.at(-1)
  const lettered = layout.rows.some((r) => r.letter)
  const columns = layout.columns + (lettered ? 1 : 0)
  // Nine rows of ten fit the screen at full size; more rows shrink the cells to match.
  const size = cell * Math.min(1, 9 / layout.rows.length)
  const vars = {
    '--cell': `${size}vh`,
    // On a phone held upright the width decides: ten columns get 7.6vw each.
    '--cap': `${76 / columns}vw`,
    gridTemplateColumns: `repeat(${columns}, auto)`,
  } as CSSProperties
  const cellClass =
    'relative grid aspect-square h-(--cell) place-items-center justify-self-center rounded-full font-display text-[calc(var(--cell)*0.6)] leading-none portrait:h-[min(var(--cell),var(--cap))] portrait:text-[calc(min(var(--cell),var(--cap))*0.6)]'
  return (
    <ol className="grid justify-center gap-[0.9vh] portrait:gap-[1vw]" style={vars}>
      {layout.rows.map((row) => [
        row.letter && (
          <li key={row.letter} aria-hidden className={`${cellClass} text-ink`}>
            {row.letter}
          </li>
        ),
        ...row.numbers.map((n) => {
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
            <li key={n} aria-label={t.board.cell(label(n), on, isChecked ? on : null)} className={`${cellClass} ${tone}`}>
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
        }),
      ])}
    </ol>
  )
}

/** The full board (V), big enough to read from the hall. */
export function Board({ drawn, onClose }: { drawn: readonly number[]; onClose: () => void }) {
  const t = useText()
  const { max } = useFormat()
  return (
    <div className="paper w-[min(94vw,150vh)] rotate-[0.4deg] px-[4vh] pt-[3vh] pb-[4vh] portrait:px-[3vw]">
      <div className="mb-[2vh] flex items-center justify-between gap-[2vh]">
        <h2 className="font-display text-[5.5vh] leading-none portrait:text-[8vw]">{t.board.title}</h2>
        <div className="flex items-center gap-[2vh] font-type text-[2.4vh] text-ink-soft">
          <p>{t.board.count(drawn.length, max)}</p>
          <TicketButton className="!bg-paper-2" data-autofocus onClick={onClose}>
            {t.board.close} <kbd className="opacity-60 touch:hidden">Esc</kbd>
          </TicketButton>
        </div>
      </div>
      <BoardGrid drawn={drawn} />
    </div>
  )
}
