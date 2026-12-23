import { useMemo, type RefObject } from 'react'
import { useThree } from '@react-three/fiber'
import { bakeLight } from '../../stage/bake'
import { Canvas3D } from '../../stage/Canvas3D'
import { Rest } from '../../stage/Rest'
import { sceneLook } from '../../stage/surface'
import type { Timeline } from '../../stage/timeline'
import type { Stage3DProps } from '../types'
import { Fire, Firewood } from './Fire'
import { Hero, HERO_CENTER } from './Hero'
import { paintAll, ROOM } from './look'
import { Roaster } from './Roaster'
import { Steam } from './Steam'

/** The fire never stops, so it keeps burning between draws, at the pace of old film. */
const IDLE_FPS = 20

function Scene({ tl }: { tl: RefObject<Timeline> }) {
  const gl = useThree((s) => s.gl)
  const { shared, art, light, steam } = useMemo(() => {
    const art = paintAll(gl)
    return { art, light: { value: 1 }, steam: { pot: { value: 0 }, hero: { value: 0 } }, shared: sceneLook(bakeLight(gl, ROOM), { noise: art.noise, film: true }) }
  }, [gl])
  return (
    <>
      <Fire tl={tl} shared={shared} art={art} light={light} />
      <Rest tl={tl} light={light}>
        <Firewood shared={shared} />
        <Roaster tl={tl} shared={shared} art={art} steam={steam.pot} />
        <Hero tl={tl} shared={shared} art={art} steam={steam.hero} />
      </Rest>
      <Steam shared={shared} strength={steam.pot} position={[0.05, 1.25, -0.1]} size={[1.25, 1.4]} />
      <Steam shared={shared} strength={steam.hero} position={[HERO_CENTER.x, HERO_CENTER.y - 0.06, HERO_CENTER.z]} size={[0.75, 1.15]} />
    </>
  )
}

/** The clay roaster over the fire: the chestnut jumps out, lands and cracks open. */
export default function CastanhasStage3D(props: Stage3DProps) {
  return (
    <Canvas3D {...props} heroCenter={HERO_CENTER} idleFps={IDLE_FPS}>
      {(tl) => <Scene tl={tl} />}
    </Canvas3D>
  )
}
