import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { LAYER } from '../../stage/effects'
import type { SceneLook } from '../../stage/surface'
import { EFFECT_VERTEX, STEAM } from './look'

/** A wisp of steam. Turn it up or down through `strength`. */
export function Steam({ shared, strength, position, size, order = 6 }: { shared: SceneLook; strength: THREE.IUniform<number>; position?: [number, number, number]; size: [number, number]; order?: number }) {
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), [])
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ ...LAYER, vertexShader: EFFECT_VERTEX, fragmentShader: STEAM, uniforms: { uNoise: shared.uNoise, uTime: shared.uTime, uStrength: strength } }),
    [shared, strength],
  )
  useEffect(() => () => {
    geo.dispose()
    mat.dispose()
  }, [geo, mat])
  return <mesh geometry={geo} material={mat} position={position} scale={[size[0], size[1], 1]} renderOrder={order} />
}
