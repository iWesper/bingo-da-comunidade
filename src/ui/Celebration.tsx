import { motion, useReducedMotion } from 'motion/react'
import { useText } from '../i18n/context'
import { TicketButton } from './TicketButton'

function Star({ angle, dist, delay, size }: { angle: number; dist: number; delay: number; size: number }) {
  const rad = (angle * Math.PI) / 180
  return (
    <motion.svg
      viewBox="0 0 24 24"
      aria-hidden
      className="absolute top-1/2 left-1/2 fill-gold"
      style={{ width: `${size}vh`, height: `${size}vh`, marginLeft: `-${size / 2}vh`, marginTop: `-${size / 2}vh` }}
      initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
      animate={{ x: `${Math.cos(rad) * dist}vh`, y: `${Math.sin(rad) * dist}vh`, scale: 1, rotate: 180, opacity: [1, 1, 0] }}
      transition={{ duration: 1.6, delay, ease: [0.1, 0.8, 0.2, 1] }}
    >
      <path d="M12 2l2.9 6.6 7.1.7-5.4 4.8 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.3l7.1-.7z" />
    </motion.svg>
  )
}

export function Celebration({ game, onNewGame, onContinue }: { game: number; onNewGame: () => void; onContinue: () => void }) {
  const reduced = useReducedMotion()
  const t = useText()
  return (
    <motion.div
      className="fixed inset-0 z-20 grid place-items-center bg-night/75 backdrop-blur-[3px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: 'none', transition: { duration: 0.25, ease: 'easeIn' } }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {!reduced &&
        Array.from({ length: 22 }, (_, i) => (
          <Star key={i} angle={(360 / 22) * i + (i % 3) * 7} dist={30 + (i % 4) * 9} delay={0.25 + (i % 5) * 0.04} size={3 + (i % 3) * 1.5} />
        ))}
      <div className="relative text-center">
        <motion.h2
          className="font-display text-[30vh] leading-none text-gold drop-shadow-[0_1.5vh_0_rgb(92_35_21)] portrait:text-[24vw]"
          initial={reduced ? { opacity: 0 } : { scale: 3, rotate: -14, opacity: 0 }}
          animate={reduced ? { opacity: 1 } : { scale: 1, rotate: -6, opacity: 1 }}
          transition={reduced ? { duration: 0.3 } : { type: 'spring', stiffness: 420, damping: 18 }}
        >
          {t.celebration.title}
        </motion.h2>
        <motion.p
          className="mt-[2vh] font-hand text-[4vh] text-paper portrait:text-[5.5vw]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reduced ? 0 : 0.6 }}
        >
          {t.celebration.winner} <span className="ml-[1vh] font-display text-gold">{t.celebration.game(game)}</span>
        </motion.p>
        <motion.div
          className="mt-[6vh] flex flex-wrap justify-center gap-[3vh] portrait:flex-col-reverse portrait:items-center"
          initial={{ opacity: 0, y: '2vh' }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 1.2 }}
        >
          <TicketButton tone="ghost" onClick={onContinue}>
            {t.celebration.keepPlaying}
          </TicketButton>
          <TicketButton size="lg" onClick={onNewGame} autoFocus>
            {t.celebration.newGame}
          </TicketButton>
        </motion.div>
      </div>
    </motion.div>
  )
}
