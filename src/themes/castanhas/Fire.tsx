import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { hash } from '../../stage/noise'
import { LAYER } from '../../stage/effects'
import { surface, type SceneLook } from '../../stage/surface'
import { FPS, STOP_MOTION, type Timeline } from '../../stage/timeline'
import { makeCoalGeometry, scatter } from './geometry'
import { COAL, EFFECT_VERTEX, EMBERS, FLAME, FLAME_VERTEX, LOG, RISING, RISING_VERTEX, type Paintings } from './look'

const COALS = scatter(44, 12, 0.95, 1.55)
const LOGS = [0.55, 1.75, 2.95, 4.0, 5.35]
const SPARKS = 34

/** One half of the ring of flame, as part of the whole circle: uv.x carries on from one half to the other. */
function halfRing(from: number) {
  const g = new THREE.CylinderGeometry(1.29, 1.29, 1, 40, 6, true, from, Math.PI).translate(0, 0.5, 0)
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setX(i, (from + uv.getX(i) * Math.PI) / (Math.PI * 2))
  return g
}

/**
 * The ember bed, one ring of flame, and the sparks going up. Lights everything else: `light`
 * says how bright the fire is right now.
 */
export function Fire({ tl, shared, art, light }: { tl: RefObject<Timeline>; shared: SceneLook; art: Paintings; light: THREE.IUniform<number> }) {
  const roar = useRef(0)
  const geo = useMemo(() => {
    const sparks = new THREE.InstancedBufferGeometry()
    const quad = new THREE.PlaneGeometry(1, 1)
    sparks.index = quad.index
    sparks.setAttribute('position', quad.attributes.position)
    sparks.setAttribute('uv', quad.attributes.uv)
    sparks.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: SPARKS * 4 }, (_, i) => hash(i, 21)), 4))
    sparks.instanceCount = SPARKS
    return {
      sparks,
      quad,
      front: halfRing(-Math.PI / 2),
      back: halfRing(Math.PI / 2),
    }
  }, [])
  const mat = useMemo(() => {
    const roaring = { value: 0 }
    const flame = (front: boolean) =>
      new THREE.ShaderMaterial({
        ...LAYER,
        side: THREE.DoubleSide,
        depthTest: !front, // nothing solid stands in front of the near side
        vertexShader: FLAME_VERTEX,
        fragmentShader: FLAME,
        uniforms: { uNoise: shared.uNoise, uTime: shared.uTime, uRoar: roaring, uTongues: { value: art.tongues } },
      })
    const effect = (vertexShader: string, fragmentShader: string) =>
      new THREE.ShaderMaterial({ ...LAYER, vertexShader, fragmentShader, uniforms: { uTime: shared.uTime, uRoar: roaring, uEmbers: { value: art.embers } } })
    return {
      roaring,
      front: flame(true),
      back: flame(false),
      embers: effect(EFFECT_VERTEX, EMBERS),
      sparks: effect(RISING_VERTEX, RISING),
    }
  }, [shared, art])
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo])

  useFrame(() => {
    const t = tl.current
    // a picture of a fire already burning, when it holds still
    const time = 4 + (STOP_MOTION ? Math.floor(t.time * FPS) / FPS : t.time)
    // swell while the pan is being tossed, settle after: eased, not switched
    const target = (t.stage === 'shake' || t.stage === 'pop') && !t.still ? 1 : 0
    roar.current += (target - roar.current) * Math.min(1, t.dt * (target ? 5 : 2.5))
    const r = roar.current
    const flicker = 1 + 0.1 * Math.sin(time * 7.3) * Math.sin(time * 4.1 + 1) + 0.07 * Math.sin(time * 13.7 + 2)
    light.value = flicker * (1 + 0.45 * r)
    shared.uTime.value = time
    shared.uFire.value.set(Math.sin(time * 2.7) * 0.06, 0.12, 0.35 + Math.sin(time * 3.9) * 0.05, 1.55 * light.value)
    mat.roaring.value = r
  }, -0.5) // the light first, then what it falls on

  return (
    <group>
      <mesh geometry={geo.quad} material={mat.embers} rotation-x={-Math.PI / 2} position-y={0.004} scale={3.2} renderOrder={0} />
      {/* in two halves, so the pot can come between them (see Rest) */}
      <mesh geometry={geo.back} material={mat.back} position-y={0.02} renderOrder={1} />
      <mesh geometry={geo.front} material={mat.front} position-y={0.02} renderOrder={2} />
      <mesh geometry={geo.sparks} material={mat.sparks} frustumCulled={false} renderOrder={4} />
    </group>
  )
}

/** What's burning: lumps of charcoal and a few logs with one end in the fire. */
export function Firewood({ shared }: { shared: SceneLook }) {
  const geo = useMemo(() => ({ coal: makeCoalGeometry(), log: new THREE.CylinderGeometry(1, 0.92, 1, 14, 1) }), [])
  const mat = useMemo(() => ({ coal: surface(shared, { paint: COAL, fire: true }), log: surface(shared, { paint: LOG, fire: true }) }), [shared])
  return (
    <>
      <instancedMesh
        ref={(m) => {
          if (!m) return
          const o = new THREE.Object3D()
          COALS.forEach((c, i) => {
            const s = 0.04 + c.size * c.size * 0.062
            o.position.set(c.x, s * 0.45, c.z)
            o.rotation.set(c.turn * 0.3, c.turn, c.turn * 0.2)
            o.scale.setScalar(s)
            o.updateMatrix()
            m.setMatrixAt(i, o.matrix)
            // each coal's own pattern, and how hot it is: hottest under the pot
            m.setColorAt(i, new THREE.Color(c.seed, THREE.MathUtils.clamp(1.75 - c.d, 0.1, 1), 0))
          })
          m.instanceMatrix.needsUpdate = true
          m.instanceColor!.needsUpdate = true
        }}
        args={[geo.coal, mat.coal, COALS.length]}
      />
      <instancedMesh
        ref={(m) => {
          if (!m) return
          const o = new THREE.Object3D()
          LOGS.forEach((a, i) => {
            const len = 0.62 + hash(i, 3) * 0.2
            const r = 1.2
            o.position.set(Math.cos(a) * r, 0.085 + hash(i, 4) * 0.02, Math.sin(a) * r)
            // lying down, pointing at the fire, the outer end on the ground
            o.rotation.set(0, -a + (hash(i, 5) - 0.5) * 0.5, -Math.PI / 2 - 0.05, 'YXZ')
            o.scale.set(0.085, len, 0.085)
            o.updateMatrix()
            m.setMatrixAt(i, o.matrix)
            m.setColorAt(i, new THREE.Color(hash(i, 6), 0, 0))
          })
          m.instanceMatrix.needsUpdate = true
          m.instanceColor!.needsUpdate = true
        }}
        args={[geo.log, mat.log, LOGS.length]}
      />
    </>
  )
}
