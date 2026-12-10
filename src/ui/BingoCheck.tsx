import { useMemo, useState } from 'react'
import { checkCard, parseCardNumber } from '../game/game'
import { BoardGrid } from './Board'
import { Num } from './Num'
import { TicketButton } from './TicketButton'

interface Props {
  drawn: readonly number[]
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Someone shouted "Bingo!": the whole hall sees the board while the operator
 * (optionally) types the card's numbers as they're read out. Each one is marked
 * ✓ drawn / ✕ not yet. Confirming here is the only way to trigger the celebration.
 */
export function BingoCheck({ drawn, onConfirm, onCancel }: Props) {
  const [card, setCard] = useState<number[]>([])
  const [text, setText] = useState('')
  const [hint, setHint] = useState('')
  const result = useMemo(() => checkCard(card, drawn), [card, drawn])
  const checked = useMemo(() => new Set(card), [card])

  const add = () => {
    const n = parseCardNumber(text)
    if (n === null) {
      setHint(text.trim() ? 'Escreve um número de 1 a 90.' : '')
      return
    }
    setText('')
    setHint('')
    setCard((c) => (c.includes(n) ? c : [...c, n]))
  }

  const verdict =
    card.length === 0
      ? { tone: 'text-ink-soft', text: 'Lê os números do cartão em voz alta e escreve-os aqui (opcional).' }
      : result.allDrawn
        ? { tone: 'text-[#4f6a1f]', text: `Todos os ${card.length} números já saíram.` }
        : {
            tone: 'text-[#b3301a]',
            text: `${result.missing.length === 1 ? 'Ainda não saiu o' : 'Ainda não saíram os'} ${result.missing.join(', ')}.`,
          }

  return (
    <div className="paper flex w-[min(96vw,168vh)] -rotate-[0.4deg] gap-[4vh] px-[4vh] py-[3.5vh] portrait:max-h-[94dvh] portrait:flex-col portrait:gap-[4vw] portrait:overflow-y-auto portrait:px-[3vw] portrait:py-[4vw]">
      <div className="min-w-0 flex-1">
        <div className="mb-[1.8vh] flex items-baseline justify-between">
          <h2 className="font-display text-[6vh] leading-none portrait:text-[9vw]">Bingo?</h2>
          <p className="font-type text-[2.2vh] text-ink-soft portrait:text-[3.2vw]">{drawn.length} números saíram</p>
        </div>
        <BoardGrid drawn={drawn} checked={checked} cell={6.6} />
      </div>

      <div className="flex w-[44vh] shrink-0 flex-col portrait:w-full">
        <h3 className="font-hand text-[3.4vh] leading-tight text-ink-soft">verificar o cartão</h3>
        <form
          className="mt-[2vh] flex gap-[1.2vh]"
          onSubmit={(e) => {
            e.preventDefault()
            add()
          }}
        >
          <label className="sr-only" htmlFor="card-number">
            Número do cartão
          </label>
          <input
            id="card-number"
            autoFocus
            inputMode="numeric"
            autoComplete="off"
            maxLength={2}
            value={text}
            onChange={(e) => setText(e.target.value.replace(/\D/g, ''))}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' && text === '' && card.length) setCard((c) => c.slice(0, -1))
            }}
            placeholder="nº"
            className="w-[12vh] rounded-[0.6vh] border-2 border-ink/40 bg-paper-2/60 px-[1.4vh] py-[0.8vh] text-center font-display text-[4.4vh] leading-none text-ink outline-none focus:border-ink"
          />
          <TicketButton type="submit" className="!bg-paper-2">
            Marcar <kbd className="opacity-60 touch:hidden">Enter</kbd>
          </TicketButton>
        </form>
        <p className="mt-[0.8vh] h-[2.4vh] font-type text-[1.8vh] text-[#b3301a]" role="alert">
          {hint}
        </p>

        <ul aria-label="Números do cartão" className="mt-[1vh] flex min-h-[12vh] flex-wrap portrait:min-h-0 content-start gap-[0.9vh]">
          {result.results.map(({ n, drawn: ok }) => (
            <li
              key={n}
              className={`rounded-full px-[1.3vh] py-[0.3vh] font-display text-[3vh] leading-tight ${ok ? 'bg-ink text-paper' : 'bg-[#b3301a] text-paper'}`}
            >
              <Num n={n} /> <span className="font-type text-[2vh]">{ok ? '✓' : '✕'}</span>
            </li>
          ))}
        </ul>

        <p role="status" className={`mt-[1.5vh] font-type text-[2.2vh] leading-snug ${verdict.tone}`}>
          {verdict.text}
        </p>
        {card.length > 0 && (
          <p className="mt-[0.6vh] font-type text-[1.7vh] text-ink-soft">
            <span className="touch:hidden">
              <kbd>⌫</kbd> apaga o último ·{' '}
            </span>
            <button type="button" className="cursor-pointer underline decoration-dotted" onClick={() => setCard([])}>
              limpar
            </button>
          </p>
        )}

        {/* on phones the panel scrolls; keep the verdict buttons pinned in reach */}
        <div className="mt-auto flex flex-col gap-[1.5vh] pt-[3vh] portrait:sticky portrait:-bottom-[4vw] portrait:-mx-[3vw] portrait:bg-paper portrait:px-[3vw] portrait:pb-[4vw]">
          <TicketButton tone="ink" size="lg" onClick={onConfirm} className="justify-center">
            É Bingo!
          </TicketButton>
          <TicketButton onClick={onCancel} className="justify-center !bg-paper-2">
            Não é · continuar <kbd className="opacity-60 touch:hidden">Esc</kbd>
          </TicketButton>
        </div>
      </div>
    </div>
  )
}
