import { Component, Suspense, type ReactNode, type RefObject } from 'react'
import type { RevealStage } from '../game/useReveal'
import type { Theme } from '../themes/types'
import type { HeroPoint } from '../ui/heroPoint'

class Guard extends Component<{ fallback: ReactNode; onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function hasWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}
const WEBGL = hasWebGL()

interface Props {
  theme: Theme
  stage: RevealStage
  hasNumber: boolean
  /** roll number: seeds the per-roll variations */
  seed: number
  reduced: boolean
  covered: boolean
  lite: boolean
  onFallback: () => void
  heroPoint: RefObject<HeroPoint | null>
}

/**
 * Shows the theme's scene: 3D when it has one and the computer can run it, 2D otherwise.
 * Any failure (no WebGL, crash, too slow) lands on 2D.
 */
export function StageHost({ theme, stage, hasNumber, seed, reduced, covered, lite, onFallback, heroPoint }: Props) {
  const { Stage2D, Stage3D } = theme
  const flat = <Stage2D stage={reduced ? 'done' : stage} hasNumber={hasNumber} seed={seed} covered={covered} heroPoint={heroPoint} />
  if (lite || !WEBGL || !Stage3D) return flat
  return (
    // keyed by theme: a crash in one theme's 3D says nothing about another's
    <Guard key={theme.id} fallback={flat} onError={onFallback}>
      {/* nothing while the 3D loads (it fades in): showing the 2D scene first made it swap on every load */}
      <Suspense fallback={null}>
        <Stage3D stage={stage} hasNumber={hasNumber} seed={seed} still={reduced} covered={covered} onTooSlow={onFallback} heroPoint={heroPoint} />
      </Suspense>
    </Guard>
  )
}
