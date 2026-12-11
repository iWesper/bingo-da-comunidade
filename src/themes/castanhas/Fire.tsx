import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Flames } from './Flames'
import { hash, wobble } from '../../stage/noise'
import { type Timeline } from '../../stage/timeline'

const EMBERS = 70
const SPARKS = 26

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,140,50,1)')
  g.addColorStop(0.35, 'rgba(200,70,20,0.55)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

/** Embers bed, flames licking the pot, rising sparks and the flickering fire light. */
export function Fire({ tl }: { tl: RefObject<Timeline> }) {
  const embers = useRef<THREE.InstancedMesh>(null)
  const sparks = useRef<THREE.InstancedMesh>(null)
  const light = useRef<THREE.PointLight>(null)
  const glow = useMemo(glowTexture, [])
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(), c: new THREE.Color() }), [])

  const emberSpots = useMemo(
    () =>
      Array.from({ length: EMBERS }, (_, i) => {
        const a = hash(i, 11) * Math.PI * 2
        const r = 0.3 + Math.sqrt(hash(i, 12)) * 1.3
        return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.018 + hash(i, 13) * 0.028, r: hash(i, 14) * 3 }
      }),
    [],
  )

  const roar = useRef(0)
  useFrame(({ clock }, dt) => {
    const t = tl.current
    const time = t.still ? 0 : clock.elapsedTime
    const target = (t.stage === 'shake' || t.stage === 'pop') && !t.still ? 1 : 0
    roar.current += (target - roar.current) * Math.min(1, dt * (target ? 5 : 2.5))
    const roaring = 1 + 0.35 * roar.current

    if (embers.current) {
      emberSpots.forEach((e, i) => {
        const heat = (1 - Math.min(Math.hypot(e.x, e.z) / 1.7, 1)) * (0.5 + wobble(i + 300, time, 3) * 0.8)
        tmp.c.setRGB(0.18 + heat * 1.8, 0.04 + heat * 0.45, 0.01)
        embers.current!.setColorAt(i, tmp.c)
      })
      embers.current.instanceColor!.needsUpdate = true
    }

    if (sparks.current) {
      for (let i = 0; i < SPARKS; i++) {
        const speed = 0.5 + hash(i, 21) * 0.7
        const life = ((clock.elapsedTime * speed * (t.still ? 0 : 1) + hash(i, 22) * 4) % 3.2) / 3.2
        const a = hash(i, 23) * Math.PI * 2
        const r = 1.25 + hash(i, 24) * 0.55 + life * 0.35 // outside the pot's belly, never through it
        tmp.v.set(Math.cos(a) * r + Math.sin(life * 8 + i) * 0.1, 0.2 + life * 3.4, Math.sin(a) * r)
        tmp.s.setScalar(0.022 * (1 - life))
        tmp.m.compose(tmp.v, tmp.q.identity(), tmp.s)
        sparks.current.setMatrixAt(i, tmp.m)
      }
      sparks.current.instanceMatrix.needsUpdate = true
    }

    if (light.current) light.current.intensity = (7 + wobble(99, time, 7) * 4) * roaring
  })

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.005}>
        <planeGeometry args={[5, 5]} />
        <meshBasicMaterial map={glow} transparent blending={THREE.AdditiveBlending} depthWrite={false} opacity={0.6} />
      </mesh>
      <Flames tl={tl} />
      {/* embers never move: matrices are written once, only their glow changes per frame */}
      <instancedMesh
        ref={(m) => {
          embers.current = m
          if (!m) return
          const e = new THREE.Euler()
          emberSpots.forEach((sp, i) => {
            tmp.v.set(sp.x, sp.s * 0.4, sp.z)
            tmp.q.setFromEuler(e.set(sp.r, sp.r * 2, 0))
            tmp.s.setScalar(sp.s)
            m.setMatrixAt(i, tmp.m.compose(tmp.v, tmp.q, tmp.s))
          })
          m.instanceMatrix.needsUpdate = true
        }}
        args={[undefined, undefined, EMBERS]}
      >
        <dodecahedronGeometry args={[1, 0]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={sparks} args={[undefined, undefined, SPARKS]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={[2.2, 0.7, 0.12]} toneMapped={false} />
      </instancedMesh>
      <pointLight ref={light} position={[0, 0.25, 0.2]} color="#ff7a2a" intensity={8} distance={5} decay={1.6} />
    </group>
  )
}
