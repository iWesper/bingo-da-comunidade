import { useMemo, type RefObject } from 'react'
import { useThree } from '@react-three/fiber'
import { bakeLight } from '../../stage/bake'
import { Canvas3D } from '../../stage/Canvas3D'
import { sceneLook, surface } from '../../stage/surface'
import type { Timeline } from '../../stage/timeline'
import type { Stage3DProps } from '../types'
import { Ball } from './Ball'
import { Cage } from './Cage'
import { HERO_CENTER } from './geometry'
import { ROOM, STAND } from './look'

function Scene({ tl }: { tl: RefObject<Timeline> }) {
  const gl = useThree((s) => s.gl)
  const { shared, stand, dish } = useMemo(() => {
    // colours stay true, so the ball in the dish matches the big one with the number
    const shared = sceneLook(bakeLight(gl, ROOM))
    const dish = { value: 0 } // how much of the dish's light the ball takes
    return { shared, dish, stand: surface(shared, { paint: STAND, metal: true, uniforms: { uBall: dish } }) }
  }, [gl])
  return (
    <>
      <Cage tl={tl} shared={shared} stand={stand} />
      <Ball tl={tl} shared={shared} dish={dish} />
    </>
  )
}

/** The wire cage: wound round, a ball drops out, flies over and lands in its dish. */
export default function GloboStage3D(props: Stage3DProps) {
  return (
    <Canvas3D {...props} heroCenter={HERO_CENTER}>
      {(tl) => <Scene tl={tl} />}
    </Canvas3D>
  )
}
