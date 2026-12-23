import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SLOW, TIMELINE } from '../../game/useReveal'
import { BURST, glowMaterial, shadowMaterial, useBurst } from '../../stage/effects'
import { Glow, Shadow } from '../../stage/Sprites'
import { springHit } from '../../stage/noise'
import { surface, type SceneLook } from '../../stage/surface'
import { secondsIn, STOP_MOTION, type Timeline } from '../../stage/timeline'
import { CAGE, HERO_R, LAND } from './geometry'
import { BALL } from './look'
import { spinPlan } from './plan'

/** Out through the bottom of the cage, on the audience's side. */
const START = new THREE.Vector3(CAGE.center.x + 0.5, CAGE.center.y - 0.55, CAGE.center.z + 0.35)
const PEAK = new THREE.Vector3(1.35, 2.15, 0.6)
const FLIGHT = (TIMELINE.develop - TIMELINE.pop) / 1000
/** Seconds the previous ball takes to bow out when a new number is drawn. */
const EXIT = 0.42
/** Settled with its blank face turned up towards the audience (see BALL in look.ts). */
const REST = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.6, -0.3, 0, 'YXZ'))
const IDENTITY = new THREE.Quaternion()
const UP = new THREE.Vector3(0, 1, 0)

// per-draw arc: the peak moves a little each time (written once per draw, no per-frame allocation)
const peak = PEAK.clone()
const A = new THREE.Vector3().subVectors(PEAK, START)
const B = new THREE.Vector3().subVectors(LAND, PEAK)
let arcSeed = -1
let spinRate = 1
function arcFor(seed: number) {
  if (seed === arcSeed) return
  arcSeed = seed
  const p = spinPlan(seed)
  peak.set(PEAK.x + p.peakX, PEAK.y + p.peakY, PEAK.z)
  A.subVectors(peak, START)
  B.subVectors(LAND, peak)
  spinRate = p.spinRate
}
const velocity = (t: number, out: THREE.Vector3) => out.copy(A).multiplyScalar(2 * (1 - t)).addScaledVector(B, 2 * t)
const bezier = (t: number, out: THREE.Vector3) => {
  const u = 1 - t
  return out
    .copy(START)
    .multiplyScalar(u * u)
    .addScaledVector(peak, 2 * u * t)
    .addScaledVector(LAND, t * t)
}

/** The drawn ball: out of the cage, over in an arc, into the dish, and it turns its face up. */
export function Ball({ tl, shared, dish }: { tl: RefObject<Timeline>; shared: SceneLook; dish: THREE.IUniform<number> }) {
  const root = useRef<THREE.Group>(null)
  const ss = useRef<THREE.Group>(null) // squash & stretch, aligned to the motion
  const spin = useRef<THREE.Group>(null)
  const shadow = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => new THREE.SphereGeometry(1, 48, 32), [])
  const mat = useMemo(
    () => ({ ball: surface(shared, { paint: BALL, uniforms: { uHeap: { value: 0 } } }), shadow: shadowMaterial(0, 0.9), flash: glowMaterial([1, 0.8, 0.45], 0) }),
    [shared],
  )
  const sparks = useBurst([1, 0.7, 0.25])
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), e: new THREE.Euler() }), [])
  // Continuity between states: nothing cuts, it eases from wherever it was.
  const live = useRef({ presence: 0, from: new THREE.Quaternion(), colour: '' })

  useFrame(() => {
    const t = tl.current
    const dt = t.dt
    const g = root.current
    if (!g || !ss.current || !spin.current || !shadow.current) return
    const secs = secondsIn(t)
    arcFor(t.seed)
    const L = live.current
    const k = Math.min(1, dt * 14) // settle rate when a state is cut short (skip, pause)
    const leaving = t.stage === 'shake' || !t.hasNumber
    let sparkT = -1

    // A new ball takes its colour once the old one has gone.
    if (!leaving || L.presence <= 0) {
      const colour = spinPlan(t.seed).colour
      if (colour !== L.colour) {
        L.colour = colour
        mat.ball.uniforms.uTint.value.set(colour)
      }
    }

    if (leaving) {
      // The previous ball bows out: gathers, hops out of its dish and shrinks away.
      L.presence = t.still ? 0 : Math.max(0, L.presence - dt / SLOW / EXIT)
      const x = 1 - L.presence
      if (L.presence <= 0) {
        g.scale.setScalar(0) // hidden by scale, not .visible, so its shader compiles up front
      } else {
        const gather = Math.sin(Math.PI * Math.min(x / 0.35, 1)) ** 2
        const go = THREE.MathUtils.smootherstep(x, 0.3, 1)
        g.position.set(LAND.x + go * 0.12, LAND.y + Math.sin(go * Math.PI) * 0.22, LAND.z)
        g.scale.setScalar(HERO_R * (1 + 0.06 * gather) * (1 - go * go))
        ss.current.quaternion.slerp(IDENTITY, k)
        ss.current.scale.set(1 + 0.12 * gather, 1 - 0.16 * gather, 1 + 0.12 * gather)
      }
    } else if (t.stage === 'pop' && !t.still) {
      L.presence = 1
      const u = Math.min(secs / FLIGHT, 1)
      bezier(u, g.position)
      // squeezes out of the cage rather than appearing outside it
      g.scale.setScalar(HERO_R * (0.7 + u * 0.3) * THREE.MathUtils.smoothstep(u, 0, 0.08))
      ss.current.quaternion.setFromUnitVectors(UP, velocity(u, tmp.v).normalize())
      const stretch = 1 + 0.3 * (1 - u) ** 2 + 0.18 * u ** 3
      ss.current.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch))
      spin.current.quaternion.setFromEuler(tmp.e.set(u * 8 * spinRate, u * 2.5, u * 4 * spinRate))
      L.from.copy(spin.current.quaternion)
    } else {
      const landing = t.stage === 'develop' && !t.still
      if (landing || t.still || L.presence <= 0) g.position.copy(LAND)
      else g.position.lerp(LAND, k) // skipped mid-air or mid-exit: glide to rest
      L.presence = 1
      const sc = landing || t.still ? HERO_R : g.scale.x + (HERO_R - g.scale.x) * k
      g.scale.setScalar(sc)
      ss.current.quaternion.slerp(IDENTITY, landing ? 1 : k)
      // a bounce in the dish, then it rolls round to show its face
      const landed = landing ? secs : 1
      if (STOP_MOTION) {
        if (landed < 0.07) ss.current.scale.set(1.25, 0.72, 1.25)
        else if (landed < 0.15) ss.current.scale.set(0.94, 1.1, 0.94)
        else ss.current.scale.set(1, 1, 1)
      } else {
        const sy = springHit(landed, 0.28)
        ss.current.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy))
      }
      g.position.y += landing ? Math.max(0, Math.sin(Math.min(secs / 0.22, 1) * Math.PI)) * 0.07 * (1 - Math.min(secs / 0.22, 1)) : 0
      if (landing) spin.current.quaternion.slerpQuaternions(L.from, REST, THREE.MathUtils.smootherstep(secs, 0, 0.4))
      else if (t.still) spin.current.quaternion.copy(REST)
      else spin.current.quaternion.slerp(REST, k)
      sparkT = landing ? secs : -1
    }

    sparks.material.uniforms.uT.value = sparkT / BURST / 1.15
    mat.flash.uniforms.uStrength.value = sparkT >= 0 ? 0.9 * Math.exp(-sparkT * 7) : 0

    // Its shadow, on the board or in the dish: small and dark up close, wide and faint high up.
    const size = g.scale.x
    const inDish = Math.hypot(g.position.x - LAND.x, g.position.z - LAND.z) < 0.3
    const high = Math.max(g.position.y - size, 0)
    shadow.current.position.set(g.position.x + high * 0.3, inDish ? 0.15 : 0.006, g.position.z - high * 0.2)
    shadow.current.scale.setScalar(Math.max(size * (2.6 + high * 1.6), 0.001))
    mat.shadow.uniforms.uStrength.value = inDish ? 0 : (0.6 * Math.min(size / HERO_R, 1)) / (1 + high * 1.8)
    dish.value = Math.max(0, 1 - high * 5) * Math.min(size / HERO_R, 1)
  })

  return (
    <>
      <group ref={root} scale={0}>
        <group ref={ss}>
          <group ref={spin}>
            <mesh geometry={geo} material={mat.ball} />
          </group>
        </group>
      </group>
      <Shadow ref={shadow} material={mat.shadow} order={2} />
      <Glow material={mat.flash} position={[LAND.x, LAND.y, LAND.z]} scale={[1.7, 1.7, 1]} order={6} />
      <mesh geometry={sparks.geometry} material={sparks.material} position={LAND} frustumCulled={false} renderOrder={7} />
    </>
  )
}
