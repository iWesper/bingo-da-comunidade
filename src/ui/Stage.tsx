import type { ComponentProps } from 'react'
import { StageHost } from '../stage/StageHost'

/**
 * The theme's scene, unframed: it sits straight on the page and its edges fade into the
 * backdrop (the frame is kept for the number only).
 */
export function Stage(props: ComponentProps<typeof StageHost>) {
  return (
    <div className="relative h-full">
      <StageHost {...props} />
    </div>
  )
}
