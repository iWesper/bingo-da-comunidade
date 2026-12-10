import { useCallback, useEffect, useRef, useState } from 'react'

export type RevealStage = 'shake' | 'pop' | 'develop' | 'done'

/** ms from the draw at which each stage starts. Total ≈ 3s. */
export const TIMELINE = { shake: 0, pop: 1200, develop: 1800, done: 3000 } as const
const REDUCED = { shake: 0, pop: 0, develop: 0, done: 450 } as const

/**
 * Inside `develop` (seconds from its start): the chestnut cracks at 0, the paper tag with
 * the number leaves it at TAG.leave, lands in the Polaroid at TAG.land, and only then
 * does the Polaroid develop.
 */
export const TAG = { leave: 0.12, land: 0.68 } as const

/** Debug: ?slow=10 stretches the reveal 10× so individual frames can be inspected. */
export const SLOW = Math.max(1, Number(new URLSearchParams(window.location.search).get('slow')) || 1)

/**
 * Runs the reveal choreography whenever a new number is added.
 * Undo and restores from storage don't replay it.
 */
export function useReveal(count: number, reduced: boolean) {
  const [state, setState] = useState<{ stage: RevealStage; count: number }>({ stage: 'done', count })
  const timers = useRef<number[]>([])
  const first: RevealStage = reduced ? 'develop' : 'shake'

  // A new number exists from the very first render after the draw, but the effect below
  // only runs after that render. Derive the stage here so nothing ever renders the new
  // number as "done" for a frame (that was the glimpse of the number before its reveal).
  const pending = count > state.count
  const stage = pending ? first : state.stage

  const clear = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  useEffect(() => {
    clear()
    setState((s) => {
      if (count <= s.count) return { stage: 'done', count }
      return { stage: first, count }
    })
    return clear
  }, [count, first])

  useEffect(() => {
    if (state.stage !== first || state.count !== count) return
    const t = reduced ? REDUCED : TIMELINE
    for (const s of ['pop', 'develop', 'done'] as const) {
      if (t[s] > 0) timers.current.push(window.setTimeout(() => setState((x) => ({ ...x, stage: s })), t[s] * SLOW))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- schedule once per draw
  }, [state.count])

  const skip = useCallback(() => {
    clear()
    setState((s) => ({ ...s, stage: 'done' }))
  }, [])

  return { stage, revealing: stage !== 'done', skip }
}
