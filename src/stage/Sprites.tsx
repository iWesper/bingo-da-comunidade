import type { Ref } from 'react'
import type * as THREE from 'three'
import { plane } from './effects'

interface FlatProps {
  ref?: Ref<THREE.Mesh>
  material: THREE.Material
  position?: [number, number, number]
  scale?: [number, number, number]
  order?: number
}

/** A light on its own, always turned to the camera (see glowMaterial). */
export const Glow = ({ ref, material, position, scale, order = 5 }: FlatProps) => (
  <mesh ref={ref} geometry={plane} material={material} position={position} scale={scale} renderOrder={order} />
)
/** A shadow lying on the ground (see shadowMaterial). */
export const Shadow = ({ ref, material, position, scale, order = 1 }: FlatProps) => (
  <mesh ref={ref} geometry={plane} material={material} position={position} scale={scale} rotation-x={-Math.PI / 2} renderOrder={order} />
)
