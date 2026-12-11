import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useText } from '../i18n/context'
import { useSettings } from '../settings/context'
import { numberPrizes } from '../settings/prizes'
import { imageSrc } from '../settings/settings'
import { TicketButton } from './TicketButton'

/**
 * One prize at a time, as big as the screen allows, so the back of the hall can see it.
 * Opens on the current game's prize; ← → (or the buttons) flip to the others.
 */
/**
 * The prizes, one at a time. `at` pins it to one prize with no buttons: the preview
 * beside Personalizar, which follows the prize being edited.
 */
export function Prizes({ game, onClose, at }: { game: number; onClose?: () => void; at?: number }) {
  const t = useText()
  const PRIZES = numberPrizes(useSettings().settings.prizes)
  const start = Math.max(0, PRIZES.findIndex((p) => p.game === game))
  const [[index, dir], setView] = useState<[number, number]>([at ?? start, 0])
  if (at !== undefined && at !== index && at < PRIZES.length) setView([at, at > index ? 1 : -1])
  const close = useRef<HTMLButtonElement>(null)
  const go = (step: number) => {
    const next = index + step
    if (next < 0 || next >= PRIZES.length) return
    setView([next, step])
    // the button just used hides at either end: keep focus in the dialog (P and arrows need it)
    if (next === 0 || next === PRIZES.length - 1) close.current?.focus()
  }
  // Photos that fail to load (e.g. a public/local/ file that isn't on this machine) are dropped.
  const [broken, setBroken] = useState<Set<number>>(new Set())
  const p = PRIZES[index]
  const tilt = index % 2 ? 1.2 : -1.2
  if (!p) return null
  const showImage = Boolean(p.image) && !broken.has(index)

  return (
    <div
      className="flex flex-col items-center gap-[2.5vh] portrait:gap-[4vw]"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1)
        else if (e.key === 'ArrowLeft') go(-1)
      }}
    >
      <AnimatePresence mode="wait" initial={false} custom={dir}>
        <motion.figure
          key={index}
          custom={dir}
          variants={{
            enter: (d: number) => ({ opacity: 0, x: `${d * 8}vw`, rotate: tilt + d * 4 }),
            show: { opacity: 1, x: 0, rotate: tilt },
            leave: (d: number) => ({ opacity: 0, x: `${d * -8}vw`, rotate: tilt - d * 4, transition: { duration: 0.16, ease: 'easeIn' } }),
          }}
          initial="enter"
          animate="show"
          exit="leave"
          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          className={`paper relative grid items-center gap-[5vh] p-[3vh] portrait:grid-cols-1 portrait:gap-[3vw] portrait:p-[3vw] ${
            showImage ? 'grid-cols-[auto_minmax(0,1fr)]' : 'grid-cols-1 px-[6vh] py-[5vh]'
          }`}
        >
          <span aria-hidden className="tape absolute -top-[2.2vh] left-[18%] h-[4.5vh] w-[18vh] -rotate-3" />
          {showImage && (
            <img
              src={imageSrc(p.image!)}
              alt={p.alt ?? ''}
              width={800}
              height={1000}
              onError={() => setBroken((b) => new Set(b).add(index))}
              className="aspect-[4/5] h-[min(78vh,50vw)] w-auto bg-night-2 object-cover sepia-[0.12] portrait:h-auto portrait:w-[86vw]"
            />
          )}
          <figcaption
            className={`pr-[2vh] portrait:w-auto portrait:pr-0 portrait:text-center ${showImage ? 'w-[min(40vw,62vh)]' : 'w-[min(70vw,110vh)]'}`}
          >
            <p className="font-type text-[3.2vh] tracking-[0.25em] text-ink-soft uppercase portrait:text-[3.6vw]">
              {t.prizes.eyebrow(p.game, p.stage)}
            </p>
            <p className="mt-[1vh] font-display text-[11vh] leading-[0.95] portrait:text-[10vw]">{p.title.trim() || t.setup.prizes.noName}</p>
            {p.detail && <p className="mt-[1.5vh] font-hand text-[5.5vh] text-ink-soft portrait:text-[6vw]">{p.detail}</p>}
            {p.items && (
              <ul className="mt-[3vh] font-type text-[4.4vh] leading-[1.4] portrait:mt-[2vw] portrait:text-[4.4vw]">
                {p.items.map((it) => (
                  <li key={it}>
                    <span aria-hidden className="mr-[1.5vh] text-ember">✦</span>
                    {it}
                  </li>
                ))}
              </ul>
            )}
          </figcaption>
        </motion.figure>
      </AnimatePresence>

      {at === undefined && (
      <nav className="flex items-center gap-[2vh] portrait:gap-[3vw]" aria-label={t.prizes.nav}>
        <TicketButton tone="ghost" onClick={() => go(-1)} disabled={index === 0} className="whitespace-nowrap disabled:invisible">
          {index > 0 && `‹ ${t.prizes.short(PRIZES[index - 1].game, PRIZES[index - 1].stage)}`}
        </TicketButton>
        <TicketButton ref={close} data-autofocus tone="paper" onClick={onClose}>
          {t.prizes.close} <kbd className="opacity-60 touch:hidden">Esc</kbd>
        </TicketButton>
        <TicketButton tone="ghost" onClick={() => go(1)} disabled={index === PRIZES.length - 1} className="whitespace-nowrap disabled:invisible">
          {index < PRIZES.length - 1 && `${t.prizes.short(PRIZES[index + 1].game, PRIZES[index + 1].stage)} ›`}
        </TicketButton>
      </nav>
      )}
    </div>
  )
}
