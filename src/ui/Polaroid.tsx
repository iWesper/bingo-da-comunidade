import { useLayoutEffect, useRef, type RefObject } from 'react'
import { motion, useAnimate } from 'motion/react'
import { useFormat } from '../game/useFormat'
import { SLOW, TAG, type RevealStage } from '../game/useReveal'
import type { HeroPoint } from './heroPoint'
import { photoVariation } from './photoVariation'
import { inCubic, outCubic, stepped } from './motionTiming'
import { Num } from './Num'
import { BallFace } from './BallFace'
import { useText } from '../i18n/context'

interface Props {
  n: number | null
  stage: RevealStage
  order: number
  exhausted: boolean
  /** Reduced motion: no flight, just a gentle fade. */
  reduced?: boolean
  /** Where the opened chestnut is: the Polaroid launches from there. */
  heroPoint?: RefObject<HeroPoint | null>
  /** The theme shows numbers as bingo balls: this draw's ball colour (null before the first draw). */
  ball?: string | null
}


/**
 * The current number on an instant photo. It comes out of the opened chestnut already
 * looking like itself (white frame, blank photo), flies into its slot, and only once it
 * lands does the number develop. Takes the full height of the right column.
 *
 * Animation principles used where they earn their place:
 * - arc + slow-in/slow-out on the flight
 * - stretch while it shoots out, squash when it hits the slot, a little follow-through wobble
 * - timed "on ones" (24fps steps) so it matches the hand-made scene without strobing
 */
const r0 = (el: HTMLElement) => el.offsetHeight

export function Polaroid({ n, stage, order, exhausted, reduced = false, heroPoint, ball }: Props) {
  const [scope, animate] = useAnimate<HTMLElement>()
  const t = useText()
  const format = useFormat()
  const letter = n === null ? null : format.letter(n)
  const v = photoVariation(order)
  const REST_ROTATE = v.rest
  const flying = useRef(false)
  /** false while hidden or mid-flight: a skip then settles quickly instead of cutting */
  const rest = useRef(true)
  const developed = stage === 'develop' || stage === 'done'
  const visible = n !== null && developed
  // The photo stays blank until the Polaroid has landed.
  const wait = stage === 'develop' && !reduced ? TAG.land * SLOW : 0
  const away = n !== null && (stage === 'shake' || stage === 'pop')

  useLayoutEffect(() => {
    const el = scope.current
    if (!el) return
    if (away) {
      flying.current = false
      rest.current = false
      // Normally a stand-in is already carrying this photo to the reel, so just get out of the
      // way. On the very first draw there is none: the empty photo drops away instead.
      if (order <= 1) void animate(el, { opacity: 0, y: r0(el) * 0.04, scale: 0.96 }, { duration: 0.22 * SLOW, ease: 'easeIn' })
      else void animate(el, { opacity: 0 }, { duration: 0 })
      return
    }
    if (stage === 'develop' && !reduced && !flying.current) {
      flying.current = true
      rest.current = false
      const hero = heroPoint?.current?.()
      // measure the slot with no transform applied
      el.style.transform = 'none'
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const from = hero ?? { x: cx - r.width, y: cy + r.height * 0.4 }
      const dx = from.x - cx
      const dy = from.y - cy
      const lift = Math.min(dy, 0) - r.height * v.lift // the top of the arc sits above both ends
      const leave = TAG.leave * SLOW
      const flight = (TAG.land - TAG.leave) * SLOW
      const t1 = flight * v.apexAt
      const t2 = flight - t1

      void (async () => {
        await animate(
          el,
          { x: dx, y: dy, scale: 0.08, scaleX: 1, scaleY: 1, rotate: v.launch, opacity: 0 },
          { duration: 0 },
        )
        await animate(
          el,
          {
            opacity: [0, 1, 1],
            x: [dx, dx * 0.45, 0],
            y: [dy, lift, 0],
            scale: [0.08, 0.6, 1],
            // stretched along the launch, round at the apex, a touch long as it drops in
            scaleX: [0.78, 1, 0.95],
            scaleY: [1.3, 1, 1.06],
            rotate: [v.launch, v.apexTilt, REST_ROTATE],
          },
          {
            delay: leave,
            duration: flight,
            times: [0, v.apexAt, 1],
            ease: [stepped(outCubic, t1), stepped(inCubic, t2)],
          },
        )
        if (!flying.current) return
        // impact: squash, rebound, settle; the tilt overshoots and comes back (follow-through)
        await animate(
          el,
          {
            scaleX: [1 + 0.1 * v.squash, 1 - 0.03 * v.squash, 1.01, 1],
            scaleY: [1 - 0.12 * v.squash, 1 + 0.05 * v.squash, 0.99, 1],
            rotate: [REST_ROTATE - 2 * v.wobble, REST_ROTATE + 2.5 * v.wobble, REST_ROTATE],
          },
          { duration: 0.3 * SLOW, ease: stepped((t) => t, 0.3) },
        )
        if (flying.current) rest.current = true
      })()
      return
    }
    if (stage === 'done' || reduced || n === null) {
      // skipped mid-flight, restored, or reduced motion: just be there
      flying.current = false
      void animate(
        el,
        { x: 0, y: 0, scale: 1, scaleX: 1, scaleY: 1, rotate: REST_ROTATE, opacity: 1 },
        { duration: reduced ? 0.3 : rest.current ? 0 : 0.2, ease: 'easeOut' },
      )
      rest.current = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- v is derived from order
  }, [stage, away, reduced, n, heroPoint, animate, scope])

  // Developing: a photo comes up out of a sepia blur; a ball's number just comes into focus.
  const asBall = ball !== undefined
  const hidden = asBall
    ? { opacity: 0, filter: 'blur(1.5vh)', scale: 0.92 }
    : { opacity: 0, filter: 'blur(2.5vh) sepia(1) brightness(1.8)', scale: 0.92 }
  const shown = asBall ? { opacity: 1, filter: 'blur(0vh)', scale: 1 } : { opacity: 1, filter: 'blur(0vh) sepia(0) brightness(1)', scale: 1 }
  const number = n !== null && (
    <motion.span
      key={n}
      className={
        asBall
          ? `relative font-display leading-none text-ink ${letter ? 'text-[34cqw]' : 'text-[46cqw]'}`
          : `relative font-display leading-none text-paper drop-shadow-[0_0.8vh_1.5vh_rgb(0_0_0/0.5)] ${letter ? 'text-[52cqw]' : 'text-[74cqw]'}`
      }
      initial={hidden}
      animate={visible ? shown : hidden}
      transition={{ duration: stage === 'done' ? 0.2 : 0.55, delay: visible ? wait : 0, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <Num n={n} letter={letter} letterClass={ball != null ? 'text-ink-soft' : 'text-gold'} />
    </motion.span>
  )

  return (
    <motion.figure
      ref={scope}
      data-polaroid
      data-rest={REST_ROTATE}
      style={{ rotate: REST_ROTATE }}
      className={
        asBall
          ? 'relative w-[min(70vh,46vw)] px-[2.6vh] pt-[2.6vh] pb-[1.2vh] will-change-transform portrait:w-[min(78vw,36dvh)] portrait:px-[3vw] portrait:pt-[3vw]'
          : 'paper relative w-[min(70vh,46vw)] px-[2.6vh] pt-[2.6vh] pb-[1.2vh] will-change-transform portrait:w-[min(78vw,36dvh)] portrait:px-[3vw] portrait:pt-[3vw]'
      }
    >
      {asBall ? (
        n !== null && ball ? (
          <div data-polaroid-photo className="rounded-full shadow-[0_2vh_4vh_rgb(0_0_0/0.5)]">
            <BallFace colour={ball} className="w-full">
              {number}
            </BallFace>
          </div>
        ) : (
          <div
            data-polaroid-photo
            className="grid aspect-square place-items-center rounded-full border-[0.5vh] border-dashed border-paper/25"
          >
            <span className="px-[6vh] text-center font-hand text-[3.4vh] leading-relaxed text-paper/70">{t.polaroid.waiting}</span>
          </div>
        )
      ) : (
        <>
          <span aria-hidden className="tape absolute -top-[2vh] left-1/2 h-[4.5vh] w-[18vh] -translate-x-1/2 -rotate-3" />
          <div data-polaroid-photo className="@container relative grid aspect-square place-items-center overflow-hidden bg-[#2b1a12]">
            {/* Inner photo glow */}
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgb(224_122_50/0.45),transparent_70%)]"
            />
            {number}
            {n === null && (
              <span className="relative px-[4vh] text-center font-hand text-[3.4vh] leading-relaxed text-paper/70">
                {t.polaroid.waiting}
              </span>
            )}
            {/* Undeveloped film sheen */}
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(160deg,#5d4a3e,#2e231d)]"
              animate={{ opacity: n !== null && !developed ? 1 : 0 }}
              transition={{ duration: developed ? 0.6 : 0, delay: developed ? wait : 0 }}
            />
          </div>
        </>
      )}
      <figcaption
        className={`mt-[0.8vh] h-[5.5vh] text-center font-hand text-[2.8vh] leading-[5.5vh] portrait:h-[9vw] portrait:text-[4vw] portrait:leading-[9vw] ${asBall ? 'text-paper/85' : 'text-ink'}`}
      >
        {/* written on the border once the photo has developed, not before */}
        {n !== null && (
          <motion.span
            key={exhausted ? 'all' : n}
            className="block"
            initial={{ opacity: 0 }}
            animate={{ opacity: visible ? 1 : 0 }}
            transition={{ duration: visible ? 0.4 : 0, delay: visible && stage !== 'done' ? wait + 0.25 : 0 }}
          >
            {exhausted ? t.polaroid.allOut(format.max) : t.polaroid.order(order)}
          </motion.span>
        )}
      </figcaption>
    </motion.figure>
  )
}
