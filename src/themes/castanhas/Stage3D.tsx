import { Canvas3D } from '../../stage/Canvas3D'
import type { Stage3DProps } from '../types'
import { Fire } from './Fire'
import { Hero, HERO_CENTER } from './Hero'
import { Roaster } from './Roaster'

const LIGHTS = (
  <>
    <ambientLight intensity={0.6} color="#ffd9b0" />
    <directionalLight position={[-3, 5, 3]} intensity={2.4} color="#ffe2b8" />
    <directionalLight position={[3, 2, -4]} intensity={0.9} color="#ff9a50" />
  </>
)

/** The clay roaster over the fire: the chestnut jumps out, lands and cracks open. */
export default function CastanhasStage3D(props: Stage3DProps) {
  return (
    <Canvas3D {...props} heroCenter={HERO_CENTER} lights={LIGHTS}>
      {(tl) => (
        <>
          <Fire tl={tl} />
          <Roaster tl={tl} />
          <Hero tl={tl} />
        </>
      )}
    </Canvas3D>
  )
}
