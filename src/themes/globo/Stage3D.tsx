import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { Canvas3D } from '../../stage/Canvas3D'
import type { Stage3DProps } from '../types'
import { Ball } from './Ball'
import { Cage } from './Cage'
import { HERO_CENTER } from './geometry'

const LIGHTS = (
  <>
    <ambientLight intensity={0.35} color="#fff1dc" />
    {/* a warm lamp above and to the left, a cooler fill from the right */}
    <directionalLight position={[-3, 6, 4]} intensity={2.2} color="#ffe6c4" />
    <directionalLight position={[4, 2.5, -2]} intensity={0.7} color="#cfe2ff" />
    <pointLight position={[2.3, 1.4, 1.6]} intensity={2.5} distance={4} decay={2} color="#ffd9a0" />
  </>
)

/** Brass needs something to reflect: a soft room, generated here (no image to download). */
function giveReflections(gl: THREE.WebGLRenderer, scene: THREE.Scene) {
  const pmrem = new THREE.PMREMGenerator(gl)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.55
  pmrem.dispose()
}

/** The wire cage: wound round, a ball drops out, flies over and lands in its dish. */
export default function GloboStage3D(props: Stage3DProps) {
  return (
    <Canvas3D {...props} heroCenter={HERO_CENTER} lights={LIGHTS} bloom={0.6} sepia={0.08} onCreated={giveReflections}>
      {(tl) => (
        <>
          <Cage tl={tl} />
          <Ball tl={tl} />
        </>
      )}
    </Canvas3D>
  )
}
