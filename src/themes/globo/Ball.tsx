import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SLOW, TIMELINE } from '../../game/useReveal'
import { springHit } from '../../stage/noise'
import { secondsIn, STOP_MOTION, type Timeline } from '../../stage/timeline'
import { CAGE, HERO_R, LAND, paintBallTexture } from './geometry'
import { BALL_COLOURS, spinPlan } from './plan'

/** Out through the bottom of the cage, on the audience's side. */
const START = new THREE.Vector3(CAGE.center.x + 0.5, CAGE.center.y - 0.55, CAGE.center.z + 0.35)
const PEAK = new THREE.Vector3(1.35, 2.15, 0.6)
const FLIGHT = (TIMELINE.develop - TIMELINE.pop) / 1000
const SPARKS = 18
/** Seconds the previous ball takes to bow out when a new number is drawn. */
const EXIT = 0.42
/** Settled with its blank face turned up towards the audience (see paintBallTexture). */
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
export function Ball({ tl }: { tl: RefObject<Timeline> }) {
  const root = useRef<THREE.Group>(null)
  const ss = useRef<THREE.Group>(null) // squash & stretch, aligned to the motion
  const spin = useRef<THREE.Group>(null)
  const mat = useRef<THREE.MeshStandardMaterial>(null)
  const sparks = useRef<THREE.InstancedMesh>(null)
  const skins = useMemo(() => Object.fromEntries(BALL_COLOURS.map((c) => [c, paintBallTexture(c)])), [])
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), e: new THREE.Euler() }), [])
  // Continuity between states: nothing cuts, it eases from wherever it was.
  const live = useRef({ presence: 0, from: new THREE.Quaternion(), colour: '' })

  useFrame((_, dt) => {
    const t = tl.current
    const g = root.current
    if (!g || !ss.current || !spin.current || !sparks.current || !mat.current) return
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
        mat.current.map = skins[colour]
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

    const m = sparks.current
    const life = 0.6
    for (let i = 0; i < SPARKS; i++) {
      const kk = sparkT >= 0 && sparkT < life ? sparkT / life : -1
      if (kk < 0) {
        tmp.m.makeScale(0, 0, 0)
      } else {
        const ang = (i / SPARKS) * Math.PI * 2
        const sp = 0.8 + (i % 4) * 0.3
        tmp.v.set(Math.cos(ang) * sp * kk, 0.3 + Math.abs(Math.sin(ang * 3)) * 1.2 * kk - kk * kk * 0.7, Math.sin(ang) * sp * kk)
        tmp.s.setScalar((1 - kk) * 0.028 + 0.007)
        tmp.m.compose(tmp.v.add(LAND), tmp.q.identity(), tmp.s)
      }
      m.setMatrixAt(i, tmp.m)
    }
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <>
      <group ref={root} scale={0}>
        <group ref={ss}>
          <group ref={spin}>
            <mesh>
              <sphereGeometry args={[1, 40, 28]} />
              <meshStandardMaterial ref={mat} map={skins[BALL_COLOURS[0]]} roughness={0.22} />
            </mesh>
          </group>
        </group>
      </group>
      <instancedMesh ref={sparks} args={[undefined, undefined, SPARKS]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={[2.4, 1.6, 0.4]} toneMapped={false} />
      </instancedMesh>
    </>
  )
}
