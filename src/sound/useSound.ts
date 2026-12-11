import { useCallback, useEffect, useRef, useState } from 'react'
import type { Phase } from '../game/game'
import { SLOW, TIMELINE, type RevealStage } from '../game/useReveal'
import type { ThemeSounds } from '../themes/types'
import { sound, stopReveal, unlockAudio } from './engine'

const KEY = 'bingo-da-comunidade:sound'

function read() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

/** Sound on/off (off by default, remembered). Turning it on is itself the gesture that unlocks audio. */
export function useSoundSetting() {
  const [on, setOn] = useState(read)
  const set = useCallback((next: boolean) => {
    if (next) unlockAudio()
    else stopReveal()
    setOn(next)
    try {
      localStorage.setItem(KEY, next ? '1' : '0')
    } catch {
      // ignore
    }
  }, [])
  return [on, set] as const
}

/** Plays the reveal (in the theme's voice) and bingo sounds in step with the visuals. */
export function useGameSounds(on: boolean, stage: RevealStage, phase: Phase, cues: ThemeSounds) {
  const prevStage = useRef(stage)
  useEffect(() => {
    const prev = prevStage.current
    prevStage.current = stage
    if (!on || prev === stage) return
    if (stage === 'shake') sound.rattle(cues, (TIMELINE.pop * SLOW) / 1000)
    else if (stage === 'pop') sound.pop(cues)
    else if (stage === 'develop') sound.land(cues)
    else if (stage === 'done' && prev !== 'develop') stopReveal() // skipped mid-reveal
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a theme switch mid-reveal keeps the voice it started with
  }, [on, stage])

  const prevPhase = useRef(phase)
  useEffect(() => {
    const prev = prevPhase.current
    prevPhase.current = phase
    if (on && phase === 'won' && prev === 'playing') sound.fanfare()
  }, [on, phase])

  // After a reload with sound on, audio unlocks on the operator's first key press.
  useEffect(() => {
    if (!on) return
    const unlock = () => unlockAudio()
    window.addEventListener('keydown', unlock, { once: true })
    window.addEventListener('pointerdown', unlock, { once: true })
    return () => {
      window.removeEventListener('keydown', unlock)
      window.removeEventListener('pointerdown', unlock)
    }
  }, [on])
}
