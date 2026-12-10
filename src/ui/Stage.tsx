import type { RefObject } from 'react'
import type { RevealStage } from '../game/useReveal'
import { StageHost } from '../stage/StageHost'
import type { HeroPoint } from './heroPoint'

interface Props {
  stage: RevealStage
  hasNumber: boolean
  seed: number
  reduced: boolean
  /** something covers the stage (start card, pause, a dialog): stop its idle loops */
  covered: boolean
  lite: boolean
  onFallback: () => void
  heroPoint: RefObject<HeroPoint | null>
}

/**
 * The roaster scene, unframed: it sits straight on the page and its edges fade into the
 * backdrop (the frame is kept for the number only).
 */
export function Stage(props: Props) {
  return (
    <div className="relative h-full">
      <StageHost {...props} />
    </div>
  )
}
