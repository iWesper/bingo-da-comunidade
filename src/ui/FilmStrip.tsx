import { AnimatePresence, motion } from 'motion/react'
import { useText } from '../i18n/context'
import { useFormat } from '../game/useFormat'
import { Num } from './Num'
import { BallFace } from './BallFace'

export const HISTORY = 5

/**
 * The last five numbers on a film reel under the roaster. Fills from the left,
 * oldest first, so the newest frame sits next to the Polaroid.
 * Sized from its own width (container units) so it fits 16:9 and 4:3.
 */
/**
 * `incoming`: a number still flying in from the Polaroid; its frame stays empty until it lands.
 * `colourOf`: the theme shows numbers as balls, so this is a wooden rack of them instead.
 */
export function FilmStrip({
  numbers,
  incoming,
  colourOf,
}: {
  numbers: readonly number[]
  incoming?: number
  colourOf?: (n: number) => string
}) {
  const t = useText()
  const format = useFormat()
  const slots = HISTORY - numbers.length
  return (
    <section
      aria-label={t.reel.label}
      className={`@container relative shrink-0 px-[2.4vh] py-[2.4vh] shadow-[0_2vh_4vh_rgb(0_0_0/0.5)] portrait:px-[3vw] ${colourOf ? 'rack portrait:py-[2.6vw]' : 'film -rotate-[0.5deg] portrait:py-[2.8vh]'}`}
    >
      <ol className="grid grid-cols-5 gap-[2.2cqw]">
        <AnimatePresence initial={false} mode="popLayout">
          {numbers.map((n, i) => {
            // still on its way from the big number: the slot stays as it was until it lands
            const landing = n === incoming
            return (
              <motion.li
                key={n}
                data-reel={n}
                layout
                initial={false}
                animate={{ x: 0 }}
                transition={{ layout: { type: 'spring', stiffness: 260, damping: 30 } }}
                exit={{ opacity: 0, x: '-4cqw', transition: { type: 'spring', stiffness: 260, damping: 30 } }}
                className={
                  colourOf
                    ? 'rack-hole grid aspect-[5/4] place-items-center'
                    : `grid aspect-[5/4] place-items-center rounded-[0.6vh] ${landing ? 'bg-[#2a1b14]' : 'bg-[linear-gradient(170deg,#6b4a37,#3b261c)]'}`
                }
                style={{ opacity: 0.55 + ((i + slots) / (HISTORY - 1)) * 0.45 }}
              >
                {colourOf ? (
                  <BallFace
                    n={n}
                    colour={colourOf(n)}
                    className={`h-[94%] shadow-[0_0.6vh_1vh_rgb(0_0_0/0.45)] ${landing ? 'opacity-0' : ''}`}
                  />
                ) : (
                  <span
                    className={`font-display leading-none text-paper ${format.letter(n) ? 'text-[8.5cqw]' : 'text-[11.5cqw]'} ${landing ? 'opacity-0' : ''}`}
                  >
                    <Num n={n} letter={format.letter(n)} letterClass="text-gold" />
                  </span>
                )}
              </motion.li>
            )
          })}
        </AnimatePresence>
        {Array.from({ length: slots }, (_, i) => (
          <li
            key={`empty-${i}`}
            className={colourOf ? 'rack-hole grid aspect-[5/4] place-items-center' : 'grid aspect-[5/4] place-items-center rounded-[0.6vh] bg-[#2a1b14]'}
          >
            {!colourOf && <span className="font-hand text-[2vh] text-paper/20">…</span>}
          </li>
        ))}
      </ol>
    </section>
  )
}
