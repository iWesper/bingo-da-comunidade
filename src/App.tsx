import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react'
import { pickNext } from './game/game'
import { useFormat } from './game/useFormat'
import { useGame } from './game/useGame'
import { FORCE_3D, useLite } from './game/useLite'
import { useReveal } from './game/useReveal'
import { useGameSounds, useSoundSetting } from './sound/useSound'
import { BingoCheck } from './ui/BingoCheck'
import { Board } from './ui/Board'
import { Celebration } from './ui/Celebration'
import { ConfirmDialog, type ConfirmSpec } from './ui/ConfirmDialog'
import { FilmStrip, HISTORY } from './ui/FilmStrip'
import type { HeroPoint } from './ui/heroPoint'
import { ReelGhost, type ReelHandoff } from './ui/ReelGhost'
import { Modal } from './ui/Modal'
import { Polaroid } from './ui/Polaroid'
import { Prizes } from './ui/Prizes'
import { CREDIT } from './config'
import { useText } from './i18n/context'
import { useSettings } from './settings/context'
import { useTheme } from './themes/useTheme'
import { isWelcomed, markWelcomed } from './settings/welcome'
import { Setup, type SetupMode } from './setup/Setup'
import { OfflineStatus } from './ui/OfflineStatus'
import { ShortcutLegend } from './ui/ShortcutLegend'
import { Stage } from './ui/Stage'
import { FpsMeter, SHOW_FPS } from './ui/FpsMeter'
import { TicketButton } from './ui/TicketButton'
import { canFullscreen, toggleFullscreen } from './ui/fullscreen'

type Panel = 'board' | 'legend' | 'bingo' | 'prizes' | null

/** Full-screen overlays (start, interval): the veil fades, the card is put down / picked up. */
const VEIL = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0, pointerEvents: 'none' as const, transition: { duration: 0.22, ease: 'easeIn' as const } },
  transition: { duration: 0.3, ease: 'easeOut' as const },
}
const CARD = {
  initial: { y: '3vh', scale: 0.96 },
  animate: { y: 0, scale: 1 },
  exit: { y: '-2vh', scale: 0.97, transition: { duration: 0.22, ease: 'easeIn' as const } },
  transition: { type: 'spring' as const, stiffness: 320, damping: 26 },
}

export default function App() {
  const format = useFormat()
  const [state, dispatch] = useGame(format.max)
  const t = useText()
  const { settings, saved } = useSettings()
  const { theme, words } = useTheme()
  // The theme sets the backdrop's colours (see index.css), before the first paint.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme.id
  }, [theme.id])
  const HAS_PRIZES = settings.prizes.length > 0
  const reduced = useReducedMotion() ?? false
  const { stage, revealing, skip } = useReveal(state.drawn.length, reduced)
  const [panel, setPanel] = useState<Panel>(null)
  const [confirm, setConfirm] = useState<ConfirmSpec | null>(null)
  const { lite, auto, setLite } = useLite()
  const [soundOn, setSoundOn] = useSoundSetting()
  const heroPoint = useRef<HeroPoint | null>(null)
  const [handoff, setHandoff] = useState<ReelHandoff | null>(null)
  const clearHandoff = useCallback(() => setHandoff(null), [])
  const onFallback = useCallback(() => {
    if (!FORCE_3D) setLite(true, true)
  }, [setLite])

  const { phase, drawn, game } = state
  // The first visit opens the guided setup, unless a game is already under way here.
  const [setup, setSetup] = useState<SetupMode | null>(() =>
    !saved && !isWelcomed() && phase === 'intro' && drawn.length === 0 && game === 1 ? 'guided' : null,
  )
  const leaveSetup = () => {
    markWelcomed()
    setSetup(null)
  }
  // Back on the start card after the setup: focus goes to the button that starts the game.
  const playButton = useRef<HTMLButtonElement>(null)
  const hadSetup = useRef(setup !== null)
  useEffect(() => {
    if (setup) hadSetup.current = true
    else if (hadSetup.current) requestAnimationFrame(() => playButton.current?.focus())
  }, [setup])
  useGameSounds(soundOn, phase === 'playing' ? stage : 'done', phase, theme.sounds)
  const current = drawn.at(-1) ?? null
  const history = drawn.slice(-HISTORY - 1, -1)
  const exhausted = drawn.length === format.max

  const askNewGame = () =>
    setConfirm({
      title: t.confirm.newGame.title,
      body: t.confirm.newGame.body(game),
      confirmLabel: t.confirm.newGame.confirm,
      onConfirm: () => dispatch({ type: 'newGame' }),
    })
  /** In a theme that shows balls, each number keeps the colour of the ball it came out on. */
  const ballOf = theme.ball ? (n: number) => theme.ball!(drawn.indexOf(n) + 1) : undefined
  /** Space on desktop, the "Tirar número" button on touch screens. */
  const drawOrSkip = () => {
    if (revealing) return skip()
    const n = pickNext(drawn, format.max)
    if (n === null) return
    // Capture the current Polaroid before it changes: it will travel into the reel.
    const card = document.querySelector<HTMLElement>('[data-polaroid]')
    const photo = document.querySelector<HTMLElement>('[data-polaroid-photo]')
    if (current !== null && card && photo && !reduced) {
      const box = (el: HTMLElement) => {
        // untransformed box: offset size around the transformed centre
        const r = el.getBoundingClientRect()
        const w = el.offsetWidth
        const h = el.offsetHeight
        return { x: r.left + r.width / 2 - w / 2, y: r.top + r.height / 2 - h / 2, w, h }
      }
      const c = box(card)
      const p = box(photo)
      // photo position relative to the card, re-applied to the card's untransformed box
      setHandoff({
        n: current,
        colour: ballOf?.(current),
        card: c,
        photo: { x: c.x + photo.offsetLeft, y: c.y + photo.offsetTop, w: p.w, h: p.h },
        rotate: Number(card.dataset.rest ?? 2), // start from this photo's own tilt
      })
    }
    dispatch({ type: 'draw', n })
  }
  const askUndo = () => {
    if (!current) return
    skip()
    setConfirm({
      title: t.confirm.undo.title(format.label(current)),
      body: words.undoBody,
      confirmLabel: t.confirm.undo.confirm,
      onConfirm: () => dispatch({ type: 'undo' }),
    })
  }
  const openBingoCheck = () => {
    if (drawn.length === 0) return
    skip()
    setPanel('bingo')
  }
  const askReset = () =>
    setConfirm({
      title: t.confirm.reset.title,
      body: t.confirm.reset.body,
      confirmLabel: t.confirm.reset.confirm,
      onConfirm: () => dispatch({ type: 'reset' }),
    })

  // Hotkeys only exist during a game. Kept in a ref so the listener is bound once.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  keys.current = (e) => {
    if (phase !== 'playing' || confirm || panel || e.altKey) return
    const k = e.key.toLowerCase()
    const mod = e.ctrlKey || e.metaKey

    if (e.key === ' ') {
      e.preventDefault() // never let Space click a focused button mid-game
      if (e.repeat) return
      drawOrSkip()
      return
    }
    if (mod && k === 'z') {
      e.preventDefault()
      askUndo()
      return
    }
    if (mod || e.repeat) return
    if (k === 'b') openBingoCheck()
    else if (k === 'v') {
      skip()
      setPanel('board')
    } else if (k === 'p' && HAS_PRIZES) {
      skip()
      setPanel('prizes')
    } else if (k === 'm') setSoundOn(!soundOn)
    else if (k === 'f') toggleFullscreen()
    else if (k === '?' || k === 'h') setPanel('legend')
  }
  useEffect(() => {
    const down = (e: KeyboardEvent) => keys.current(e)
    // Buttons activate on Space *keyup*; swallow that too while playing.
    const up = (e: KeyboardEvent) => {
      if (e.key === ' ' && phase === 'playing' && !confirm && !panel) e.preventDefault()
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [phase, confirm, panel])

  const announce = current !== null && !revealing ? t.announce.drawn(current, format.letter(current)) : ''

  return (
    <MotionConfig reducedMotion="user">
      <div className="backdrop relative flex h-full flex-col overflow-hidden px-[4vh] pt-[3vh] pb-[3.5vh] portrait:h-dvh portrait:px-[4vw] portrait:pt-[max(3vw,env(safe-area-inset-top))] portrait:pb-[max(3vw,env(safe-area-inset-bottom))]">
        <header className="flex items-start justify-between">
          <div>
            {settings.place && (
              <p className="font-serif text-[2.2vh] font-semibold tracking-[0.25em] text-paper/60 portrait:hidden">
                {settings.place}
              </p>
            )}
            <h1 className="font-display text-[7vh] leading-[0.95] text-paper portrait:text-[7.5vw]">
              {settings.title}{' '}
              {settings.subtitle && <span className="font-hand text-[3.4vh] text-gold portrait:text-[3.8vw]">{settings.subtitle}</span>}
            </h1>
          </div>
          {phase !== 'intro' && (
            <div className="flex items-center gap-[2vh]">
              <p className="text-right font-type text-[2.4vh] leading-tight text-paper/80 portrait:text-[3.4vw]">
                <span className="block whitespace-nowrap font-display text-[4.2vh] text-paper portrait:text-[6vw]">{t.header.game(game)}</span>
                {t.header.progress(drawn.length, format.max)}
              </p>
              {phase === 'playing' && (
                <div className="flex flex-col items-end gap-[1vh] portrait:hidden">
                  <div className="flex gap-[1.2vh]">
                    {/* wrapper, not a class on the button: TicketButton's own inline-flex would beat `hidden` */}
                    <span className="hidden touch:contents">
                      <TicketButton tone="ink" onClick={drawOrSkip} disabled={exhausted && !revealing}>
                        {revealing ? t.header.skip : t.header.draw}
                      </TicketButton>
                    </span>
                    <TicketButton tone="gold" onClick={openBingoCheck} disabled={drawn.length === 0} className="disabled:opacity-40">
                      {t.header.bingo}
                    </TicketButton>
                    <TicketButton onClick={() => dispatch({ type: 'pause' })}>{t.header.pause}</TicketButton>
                  </div>
                  <div className="flex gap-[0.8vh]">
                    {HAS_PRIZES && (
                    <button
                      type="button"
                      onClick={() => {
                        skip()
                        setPanel('prizes')
                      }}
                      className="cursor-pointer rounded-full border border-gold/50 px-[1.4vh] py-[0.4vh] font-type text-[1.7vh] text-gold/80 hover:text-gold"
                    >
                      {t.header.prizes}
                    </button>
                    )}
                    <button
                      type="button"
                      aria-pressed={soundOn}
                      onClick={() => setSoundOn(!soundOn)}
                      className="cursor-pointer rounded-full border border-paper/20 px-[1.4vh] py-[0.4vh] font-type text-[1.7vh] text-paper/45 hover:text-paper/80"
                    >
                      {soundOn ? t.header.sound : <s className="decoration-paper/40">{t.header.sound}</s>}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPanel('legend')}
                      className="cursor-pointer rounded-full border border-paper/20 px-[1.4vh] py-[0.4vh] font-type text-[1.7vh] text-paper/45 hover:text-paper/80 touch:hidden"
                    >
                      {t.header.shortcuts}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </header>

        {/* Left: the theme's scene with the reel of previous numbers under it. Right: the Polaroid, full height. */}
        <main className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_auto] gap-[5vh] pt-[3vh] portrait:flex portrait:flex-col portrait:gap-[3vw] portrait:pt-[3vw]">
          <div className="flex min-h-0 min-w-0 flex-col gap-[3.5vh] portrait:flex-1 portrait:gap-[3vw]">
            <div className="min-h-0 flex-1 pt-[1vh] portrait:min-h-[20dvh] portrait:pt-0">
              <Stage
                theme={theme}
                stage={phase === 'playing' ? stage : 'done'}
                hasNumber={current !== null}
                seed={drawn.length}
                reduced={reduced}
                covered={phase !== 'playing' || panel !== null || confirm !== null}
                lite={lite}
                onFallback={onFallback}
                heroPoint={heroPoint}
              />
            </div>
            <FilmStrip numbers={history} incoming={handoff?.n} colourOf={ballOf} />
          </div>
          <div className="flex items-center portrait:order-first portrait:justify-center">
            <Polaroid
              n={current}
              stage={stage}
              order={drawn.length}
              exhausted={exhausted}
              reduced={reduced}
              heroPoint={heroPoint}
              ball={ballOf && (current !== null ? ballOf(current) : null)}
            />
          </div>
        </main>

        {/* the previous Polaroid travelling into the reel */}
        {handoff && <ReelGhost key={handoff.n} handoff={handoff} onDone={clearHandoff} />}

        {phase === 'playing' && (
          <nav aria-label={t.header.controls} className="hidden h-[16vw] shrink-0 items-stretch gap-[2.5vw] pt-[3vw] portrait:flex">
            <TicketButton tone="gold" onClick={openBingoCheck} disabled={drawn.length === 0} className="text-[3.6vw] disabled:opacity-40">
              {t.header.bingo}
            </TicketButton>
            <TicketButton
              tone="ink"
              onClick={drawOrSkip}
              disabled={exhausted && !revealing}
              className="flex-1 justify-center text-[4.4vw] disabled:opacity-40"
            >
              {revealing ? t.header.skip : t.header.drawLong}
            </TicketButton>
            <TicketButton onClick={() => dispatch({ type: 'pause' })} className="text-[3.6vw]">
              {t.header.pause}
            </TicketButton>
          </nav>
        )}

        <div className="grain" aria-hidden />
        <div className="vignette" aria-hidden />
      </div>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      <AnimatePresence>
      {phase === 'intro' && setup && <Setup key="setup" mode={setup} onExit={leaveSetup} />}
      {phase === 'intro' && !setup && (
        <motion.div key="intro" {...VEIL} className="fixed inset-0 z-10 grid place-items-center bg-night/60 backdrop-blur-[2px]">
          <motion.div {...CARD} className="paper relative w-[min(92vw,128vh)] -rotate-[1.2deg] px-[6vh] pt-[5vh] pb-[4vh] text-center portrait:px-[6vw] portrait:py-[8vw]">
            <span aria-hidden className="tape absolute -top-[2vh] left-[10%] h-[4.5vh] w-[16vh] -rotate-6" />
            <p className="font-serif text-[2.6vh] font-semibold tracking-[0.3em] text-ink-soft portrait:text-[3vw]">
              {settings.place ? t.start.eyebrowWithPlace(settings.place) : t.start.eyebrow}
            </p>
            <h2 className="font-display text-[13vh] leading-[0.9] portrait:text-[17vw]">{settings.title}</h2>
            {settings.subtitle && (
              <p className="-mt-[0.5vh] font-hand text-[4.4vh] text-ink-soft portrait:text-[6.5vw]">{settings.subtitle}</p>
            )}
            <ShortcutLegend columns={2} className="mx-auto mt-[4vh] w-fit touch:hidden" />
            <p className="mt-[3vh] font-type text-[1.9vh] text-ink-soft touch:hidden">
              {t.start.shortcutsHint} <kbd>?</kbd> {t.start.shortcutsHintAfter}
            </p>
            <div className="mt-[4vh] flex flex-wrap items-center justify-center gap-[2vh] portrait:mt-[8vw]">
              <TicketButton ref={playButton} tone="ink" size="lg" autoFocus onClick={() => dispatch({ type: 'start' })}>
                {t.start.play}
              </TicketButton>
              {HAS_PRIZES && (
                <TicketButton tone="gold" onClick={() => setPanel('prizes')}>
                  {t.start.seePrizes}
                </TicketButton>
              )}
              {canFullscreen && (
                <TicketButton className="!bg-paper-2" onClick={toggleFullscreen}>
                  {t.start.fullscreen}
                </TicketButton>
              )}
              <TicketButton className="!bg-paper-2" onClick={() => setSetup('edit')}>
                {t.start.setup}
              </TicketButton>
            </div>
            <OfflineStatus />
            {settings.showCredit && (
              <p className="mt-[2.5vh] font-type text-[1.7vh] text-ink-soft/80 portrait:mt-[5vw] portrait:text-[2.8vw]">
                {t.start.credit(CREDIT)}
              </p>
            )}
            <p className="mt-[1vh] font-type text-[1.4vh] tracking-wider text-ink-soft/60 portrait:text-[2.4vw]">{t.start.version(__APP_VERSION__)}</p>
          </motion.div>
        </motion.div>
      )}

      {phase === 'paused' && (
        <motion.div key="paused" {...VEIL} className="fixed inset-0 z-10 grid place-items-center bg-night/70 backdrop-blur-[3px]">
          <motion.div {...CARD} className="paper w-[min(80vw,90vh)] rotate-1 px-[7vh] py-[6vh] text-center portrait:w-[92vw] portrait:px-[5vw] portrait:py-[8vw]">
            <h2 className="font-display text-[14vh] leading-none portrait:text-[16vw]">{t.pause.title}</h2>
            <p className="mt-[1vh] font-hand text-[4.2vh] text-ink-soft portrait:text-[6vw]">{t.pause.subtitle}</p>
            <div className="mt-[6vh] flex flex-wrap justify-center gap-[2.5vh]">
              <TicketButton tone="ink" size="lg" autoFocus onClick={() => dispatch({ type: 'resume' })}>
                {t.pause.resume(game)}
              </TicketButton>
              {HAS_PRIZES && (
                <TicketButton tone="gold" onClick={() => setPanel('prizes')}>
                  {t.pause.prizes}
                </TicketButton>
              )}
            </div>
            <div className="mt-[3vh] flex flex-wrap justify-center gap-[2vh]">
              {/* no Ctrl+Z on a phone */}
              <span className="hidden touch:contents">
                <TicketButton className="!bg-paper-2" onClick={askUndo} disabled={!current}>
                  {t.pause.undoLast}
                </TicketButton>
              </span>
              <TicketButton className="!bg-paper-2" onClick={askNewGame}>
                {t.pause.newGame}
              </TicketButton>
              <TicketButton className="!bg-paper-2" onClick={askReset}>
                {t.pause.reset}
              </TicketButton>
              {canFullscreen && (
                <TicketButton className="!bg-paper-2" onClick={toggleFullscreen}>
                  {t.pause.fullscreen}
                </TicketButton>
              )}
            </div>
            <div className="mx-auto mt-[4vh] flex w-fit flex-col items-start gap-[1.5vh]">
            <label className="flex cursor-pointer items-center gap-[1.2vh] font-type text-[2vh] text-ink-soft">
              <input
                type="checkbox"
                className="size-[2.2vh] accent-ink"
                checked={soundOn}
                onChange={(e) => setSoundOn(e.target.checked)}
              />
              {words.sound}
            </label>
            <label className="flex cursor-pointer items-center gap-[1.2vh] font-type text-[2vh] text-ink-soft">
              <input
                type="checkbox"
                className="size-[2.2vh] accent-ink"
                checked={lite}
                onChange={(e) => setLite(e.target.checked)}
              />
              {words.lite}
            </label>
            </div>
            {auto && (
              <p className="mt-[1vh] font-type text-[1.8vh] text-ink-soft">
                {t.pause.liteAuto}
              </p>
            )}
            <OfflineStatus />
          </motion.div>
        </motion.div>
      )}

      {phase === 'won' && (
        <Celebration
          key="won"
          game={game}
          onNewGame={() => dispatch({ type: 'newGame' })}
          onContinue={() => dispatch({ type: 'continue' })}
        />
      )}
      </AnimatePresence>

      <Modal
        open={panel === 'board'}
        onClose={() => setPanel(null)}
        label={t.board.dialog}
        onKeyDown={(e) => {
          if (e.key.toLowerCase() === 'v') setPanel(null)
        }}
      >
        <Board drawn={drawn} />
      </Modal>

      <Modal open={panel === 'bingo'} onClose={() => setPanel(null)} label={t.check.dialog}>
        <BingoCheck
          drawn={drawn}
          onCancel={() => setPanel(null)}
          onConfirm={() => {
            setPanel(null)
            dispatch({ type: 'bingo' })
          }}
        />
      </Modal>

      <Modal
        open={panel === 'legend'}
        onClose={() => setPanel(null)}
        label={t.shortcuts.dialog}
        onKeyDown={(e) => {
          if (e.key === '?' || e.key.toLowerCase() === 'h') setPanel(null)
        }}
      >
        <div className="paper -rotate-1 px-[6vh] py-[5vh]">
          <h2 className="mb-[3vh] text-center font-display text-[6vh] leading-none">{t.shortcuts.title}</h2>
          <ShortcutLegend />
          <div className="mt-[4vh] text-center">
            <TicketButton tone="ink" autoFocus onClick={() => setPanel(null)}>
              {t.shortcuts.close} <kbd className="opacity-60">Esc</kbd>
            </TicketButton>
          </div>
        </div>
      </Modal>

      <Modal
        open={panel === 'prizes'}
        onClose={() => setPanel(null)}
        label={t.prizes.dialog}
        onKeyDown={(e) => {
          if (e.key.toLowerCase() === 'p') setPanel(null)
        }}
      >
        <Prizes game={game} onClose={() => setPanel(null)} />
      </Modal>

      <ConfirmDialog spec={confirm} onClose={() => setConfirm(null)} />
      {SHOW_FPS && <FpsMeter />}
    </MotionConfig>
  )
}
