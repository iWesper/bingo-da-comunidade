import { useLayoutEffect, useState } from 'react'
import { motion } from 'motion/react'
import { SLOW } from '../game/useReveal'
import { between, seeded } from '../game/seeded'
import { inCubic, inOutCubic, outCubic, stepped } from './motionTiming'
import { Num } from './Num'
import { rackRoll } from './rackRoll'
import { useFormat } from '../game/useFormat'
import { BallFace } from './BallFace'

export interface ReelHandoff {
  n: number
  /** The Polaroid's box (untransformed) and its photo, captured just before the draw. */
  card: { x: number; y: number; w: number; h: number }
  photo: { x: number; y: number; w: number; h: number }
  rotate: number
  /** The theme shows numbers as balls: the ball rolls into the rack instead. */
  colour?: string
}

const DURATION = 0.72

/**
 * When a new number is drawn, the previous Polaroid doesn't vanish: it lifts (anticipation),
 * travels down into the newest frame of the reel while its white border melts away, and
 * squashes into place. Rendered as a stand-in over the page because it changes element
 * (Polaroid → film frame); the real frame is revealed when it lands.
 */
export function ReelGhost({ handoff, onDone }: { handoff: ReelHandoff; onDone: () => void }) {
  const [to, setTo] = useState<DOMRect | null>(null)
  const letter = useFormat().letter(handoff.n)
  // A column letter takes room: shrink the number so it still fits the frame.
  const size = (cqw: number) => `${letter ? cqw * 0.7 : cqw}cqw`

  useLayoutEffect(() => {
    const target = document.querySelector(`[data-reel="${handoff.n}"]`)
    if (!target) return onDone()
    setTo(target.getBoundingClientRect())
  }, [handoff, onDone])

  if (!to) return null
  if (handoff.colour) return <BallGhost handoff={handoff} to={to} onDone={onDone} />
  const { card, photo } = handoff
  // The photo is inset in the card; that inset (the white border) shrinks to nothing.
  const pad = { l: photo.x - card.x, t: photo.y - card.y, b: card.y + card.h - (photo.y + photo.h) }
  const r = seeded(handoff.n * 17 + 3)
  const lift = card.h * between(r, 0.025, 0.05)
  const swing = between(r, 0.8, 2.2) * (r() < 0.5 ? -1 : 1)
  const d = DURATION * SLOW
  const times = [0, 0.16, 0.86, 1]
  const ease = [stepped(outCubic, d * 0.16), stepped(inOutCubic, d * 0.7), stepped(outCubic, d * 0.14)]
  const at = (from: number, dest: number) => [from, from, dest, dest]

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[6] overflow-hidden"
      style={{ originX: 0.5, originY: 1, borderRadius: 4 }}
      initial={{ x: card.x, y: card.y, width: card.w, height: card.h, rotate: handoff.rotate }}
      animate={{
        x: at(card.x, to.x),
        y: [card.y, card.y - lift, to.y, to.y], // anticipation: a little lift before it goes
        width: at(card.w, to.width),
        height: at(card.h, to.height),
        rotate: [handoff.rotate, handoff.rotate + swing, -swing * 0.6, 0],
        // stretched while travelling, squashed as it drops into the reel, settled
        scaleX: [1, 1.03, 0.94, 1],
        scaleY: [1, 1.03, 1.08, 1],
        paddingLeft: at(pad.l, 0),
        paddingRight: at(pad.l, 0),
        paddingTop: at(pad.t, 0),
        paddingBottom: at(pad.b, 0),
        backgroundColor: ['rgb(239 227 200 / 1)', 'rgb(239 227 200 / 1)', 'rgb(239 227 200 / 0)', 'rgb(239 227 200 / 0)'],
      }}
      transition={{ duration: d, times, ease }}
      onAnimationComplete={onDone}
    >
      <motion.div
        className="@container grid h-full w-full place-items-center"
        style={{ borderRadius: 4 }}
        initial={{ backgroundColor: '#2b1a12' }}
        animate={{ backgroundColor: ['#2b1a12', '#2b1a12', '#4f3628', '#4f3628'] }}
        transition={{ duration: d, times, ease: stepped(inCubic, d) }}
      >
        <motion.span
          className="font-display leading-none text-paper"
          initial={{ fontSize: size(74) }}
          animate={{ fontSize: [size(74), size(74), size(58), size(58)] }}
          transition={{ duration: d, times, ease }}
        >
          <Num n={handoff.n} letter={letter} letterClass="text-gold" />
        </motion.span>
      </motion.div>
    </motion.div>
  )
}

/** The ball version: the big ball shrinks and rolls into the newest hole of the rack. */
function BallGhost({ handoff, to, onDone }: { handoff: ReelHandoff; to: DOMRect; onDone: () => void }) {
  const { photo: from } = handoff
  // the ball sits in the middle of its hole, 94% of the slot's height
  const size = to.height * 0.94
  const dest = { x: to.x + (to.width - size) / 2, y: to.y + (to.height - size) / 2 }
  const r = seeded(handoff.n * 17 + 3)
  const lift = from.h * between(r, 0.03, 0.06)
  const d = DURATION * SLOW
  const times = [0, 0.16, 0.86, 1]
  const ease = [stepped(outCubic, d * 0.16), stepped(inOutCubic, d * 0.7), stepped(outCubic, d * 0.14)]
  const at = (a: number, b: number) => [a, a, b, b]
  // it rolls as it goes, a turn the way it travels, and rocks back upright as it drops in
  const roll = rackRoll(handoff.n, dest.x < from.x)
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[6]"
      initial={{ x: from.x, y: from.y, width: from.w, height: from.w, rotate: handoff.rotate }}
      animate={{
        x: at(from.x, dest.x),
        y: [from.y, from.y - lift, dest.y, dest.y],
        width: at(from.w, size),
        height: at(from.w, size),
        rotate: [handoff.rotate, handoff.rotate, roll.travel, roll.settle],
        scaleX: [1, 1.02, 1.08, 1],
        scaleY: [1, 1.02, 0.9, 1],
      }}
      transition={{ duration: d, times, ease }}
      onAnimationComplete={onDone}
    >
      <BallFace n={handoff.n} colour={handoff.colour!} className="h-full w-full shadow-[0_0.6vh_1vh_rgb(0_0_0/0.45)]" />
    </motion.div>
  )
}
