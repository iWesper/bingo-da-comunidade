import { Component, lazy, Suspense, type ReactNode, type RefObject } from 'react'
import type { RevealStage } from '../game/useReveal'
import { FallbackStage } from './FallbackStage'
import type { HeroPoint } from '../ui/heroPoint'

const Stage3D = lazy(() => import('./Stage3D'))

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

/** Picks 3D or the 2D fallback. Any failure (no WebGL, crash, too slow) lands on 2D. */
export function StageHost({ stage, hasNumber, seed, reduced, covered, lite, onFallback, heroPoint }: Props) {
  const flat = <FallbackStage stage={reduced ? 'done' : stage} hasNumber={hasNumber} seed={seed} covered={covered} heroPoint={heroPoint} />
  if (lite || !WEBGL) return flat
  return (
    <Guard fallback={flat} onError={onFallback}>
      {/* nothing while the 3D loads (it fades in): showing the 2D pot first made the scene swap on every load */}
      <Suspense fallback={null}>
        <Stage3D stage={stage} hasNumber={hasNumber} seed={seed} still={reduced} covered={covered} onTooSlow={onFallback} heroPoint={heroPoint} />
      </Suspense>
    </Guard>
  )
}
