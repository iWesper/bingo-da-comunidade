import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SLOW, TIMELINE } from '../../game/useReveal'
import { makeChestnutGeometry } from './geometry'
import { simplex, springHit } from '../../stage/noise'
import { secondsIn, STOP_MOTION, type Timeline } from '../../stage/timeline'
import { bump, tossPlan } from './toss'

const START = new THREE.Vector3(0, 1.35, 0) // off the top of the heap
const PEAK = new THREE.Vector3(1.05, 2.75, 0.5)
// Chestnut base sits at local y = -0.41 (see makeChestnutGeometry), so this puts it right on the floor.
const BASE_Y = -0.41
const HALF_DEPTH = 0.7
const LAND = new THREE.Vector3(2.05, -BASE_Y * 0.36 + 0.005, 0.45)
const FLIGHT = (TIMELINE.develop - TIMELINE.pop) / 1000
/** World position of the opened chestnut's middle: where the number tag starts from. */
export const HERO_CENTER = new THREE.Vector3(LAND.x, LAND.y + 0.16, LAND.z)
const SCALE = 0.36
const SPARKS = 18
/** Seconds the previous chestnut takes to bow out when a new number is drawn. */
const EXIT = 0.42
const REST_YAW = Math.PI / 2 - 0.35
const IDENTITY = new THREE.Quaternion()

const UP = new THREE.Vector3(0, 1, 0)
// per-roll arc: the peak moves a little each time (written once per roll, no per-frame allocation)
const peak = PEAK.clone()
const A = new THREE.Vector3().subVectors(PEAK, START)
const B = new THREE.Vector3().subVectors(LAND, PEAK)
let arcSeed = -1
let spinRate = 1
function arcFor(seed: number) {
  if (seed === arcSeed) return
  arcSeed = seed
  const p = tossPlan(seed)
  peak.set(PEAK.x + p.peakX, PEAK.y + p.peakY, PEAK.z)
  A.subVectors(peak, START)
  B.subVectors(LAND, peak)
  spinRate = p.spinRate
}
/** Derivative of the flight curve: which way it's travelling (no allocation). */
const velocity = (t: number, out: THREE.Vector3) => out.copy(A).multiplyScalar(2 * (1 - t)).addScaledVector(B, 2 * t)

const bezier = (t: number, out: THREE.Vector3) => {
  const u = 1 - t
  return out
    .copy(START)
    .multiplyScalar(u * u)
    .addScaledVector(peak, 2 * u * t)
    .addScaledVector(LAND, t * t)
}

/** Glossy brown outside, pale papery inside (instead of a black back face). */
function ShellHalf({ geometry }: { geometry: THREE.BufferGeometry }) {
  return (
    <>
      <mesh geometry={geometry}>
        <meshStandardMaterial vertexColors roughness={0.4} side={THREE.FrontSide} />
      </mesh>
      <mesh geometry={geometry}>
        <meshStandardMaterial color="#b98552" roughness={0.9} side={THREE.BackSide} />
      </mesh>
    </>
  )
}

/** The chestnut that jumps out of the roaster and cracks open. */
export function Hero({ tl }: { tl: RefObject<Timeline> }) {
  const root = useRef<THREE.Group>(null)
  const ss = useRef<THREE.Group>(null) // squash & stretch, aligned to the motion
  const spin = useRef<THREE.Group>(null)
  const left = useRef<THREE.Group>(null)
  const right = useRef<THREE.Group>(null)
  const sparks = useRef<THREE.InstancedMesh>(null)

  const [geoL, geoR] = useMemo(
    () => [makeChestnutGeometry(3.1, 0, Math.PI), makeChestnutGeometry(3.1, Math.PI, Math.PI)],
    [],
  )
  const flesh = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(0.66, 6)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      const w = 1 + simplex.noise3d(x * 1.6, y * 1.6, z * 1.6) * 0.09 + simplex.noise3d(x * 7, y * 7, z * 7) * 0.012
      p.setXYZ(i, x * w, y * w * 0.85, z * w * 0.6)
    }
    g.computeVertexNormals()
    return g
  }, [])
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), e: new THREE.Euler() }), [])
  // Continuity between states: nothing cuts, it eases from wherever it was.
  const live = useRef({ presence: 0, open: 0 })

  useFrame((_, dt) => {
    const t = tl.current
    const g = root.current
    if (!g || !ss.current || !spin.current || !left.current || !right.current || !sparks.current) return
    const secs = secondsIn(t)
    arcFor(t.seed)
    let open = 0
    let sparkT = -1

    const L = live.current
    const k = Math.min(1, dt * 14) // settle rate when a state is cut short (skip, pause)
    const leaving = t.stage === 'shake' || !t.hasNumber

    if (leaving) {
      // The previous chestnut bows out instead of vanishing: the shell closes, it gathers
      // (anticipation), hops and shrinks away. ~0.4s, done before the first toss peaks.
      L.presence = t.still ? 0 : Math.max(0, L.presence - dt / SLOW / EXIT)
      const x = 1 - L.presence // 0 → 1 through the exit
      if (L.presence <= 0) {
        g.scale.setScalar(0) // hidden by scale, not .visible, so its shaders compile up front
      } else {
        const gather = bump(x, 0, 0.35)
        const go = THREE.MathUtils.smootherstep(x, 0.3, 1)
        g.position.set(LAND.x + go * 0.12, LAND.y + Math.sin(go * Math.PI) * 0.22, LAND.z)
        g.scale.setScalar(SCALE * (1 + 0.06 * gather) * (1 - go * go))
        ss.current.quaternion.slerp(IDENTITY, k)
        ss.current.scale.set(1 + 0.12 * gather, 1 - 0.16 * gather, 1 + 0.12 * gather)
        spin.current.rotation.y += dt * go * 9
      }
      open = L.open = Math.min(L.open, 1 - THREE.MathUtils.smoothstep(x, 0, 0.45))
    } else if (t.stage === 'pop' && !t.still) {
      L.presence = 1
      L.open = 0
      const u = Math.min(secs / FLIGHT, 1)
      bezier(u, g.position)
      // grows out of the heap rather than popping into existence above it
      g.scale.setScalar(SCALE * (0.75 + u * 0.25) * THREE.MathUtils.smoothstep(u, 0, 0.1))
      // Stretch along the direction of travel: hardest at launch, again as it falls, volume kept.
      ss.current.quaternion.setFromUnitVectors(UP, velocity(u, tmp.v).normalize())
      const stretch = 1 + 0.38 * (1 - u) ** 2 + 0.2 * u ** 3
      ss.current.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch))
      spin.current.rotation.set(u * 9 * spinRate, u * 3, u * 5 * spinRate)
    } else {
      const cracking = t.stage === 'develop' && !t.still
      if (cracking || t.still || L.presence <= 0) {
        // the normal landing (or nothing to ease from): exact
        g.position.copy(LAND)
        spin.current.rotation.set(0, REST_YAW, 0)
        ss.current.quaternion.identity()
      } else {
        // skipped mid-air or mid-exit: glide to rest instead of teleporting
        g.position.lerp(LAND, k)
        spin.current.quaternion.slerp(tmp.q.setFromEuler(tmp.e.set(0, REST_YAW, 0)), k)
        ss.current.quaternion.slerp(IDENTITY, k)
      }
      L.presence = 1
      // grows in if it was hidden or half-gone (skip, undo, first load)
      const sc = cracking || t.still ? SCALE : g.scale.x + (SCALE - g.scale.x) * k
      g.scale.setScalar(sc)
      // Squash on impact, a little rebound, settle.
      const landed = cracking ? secs : 1
      if (STOP_MOTION) {
        if (landed < 0.07) ss.current.scale.set(1.28, 0.66, 1.28)
        else if (landed < 0.15) ss.current.scale.set(0.93, 1.12, 0.93)
        else ss.current.scale.set(1, 1, 1)
      } else {
        const sy = springHit(landed, 0.34)
        ss.current.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy))
      }
      if (cracking) L.open = Math.min(secs / 0.35, 1)
      else L.open = t.still ? 1 : L.open + (1 - L.open) * k
      open = L.open
      sparkT = cracking ? secs : -1
    }

    // Halves hinge open from the base, revealing the roasted flesh.
    const a = 0.72 * (1 - Math.pow(1 - open, 3))
    left.current.rotation.x = a
    right.current.rotation.x = -a

    const m = sparks.current
    const life = 0.6
    for (let i = 0; i < SPARKS; i++) {
      const k = sparkT >= 0 && sparkT < life ? sparkT / life : -1
      if (k < 0) {
        tmp.m.makeScale(0, 0, 0)
      } else {
        const ang = (i / SPARKS) * Math.PI * 2
        const sp = 0.9 + (i % 4) * 0.35
        tmp.v.set(Math.cos(ang) * sp * k, 0.4 + Math.abs(Math.sin(ang * 3)) * 1.4 * k - k * k * 0.8, Math.sin(ang) * sp * k)
        tmp.s.setScalar((1 - k) * 0.03 + 0.008)
        tmp.m.compose(tmp.v.add(LAND), tmp.q, tmp.s)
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
        {/* Each half hinges on its own outer bottom edge and falls open like a petal,
            so nothing ever swings below the base (and through the floor). */}
        <group ref={left} position={[0, BASE_Y, HALF_DEPTH]}>
          <group position={[0, -BASE_Y, -HALF_DEPTH]}>
            <ShellHalf geometry={geoL} />
          </group>
        </group>
        <group ref={right} position={[0, BASE_Y, -HALF_DEPTH]}>
          <group position={[0, -BASE_Y, HALF_DEPTH]}>
            <ShellHalf geometry={geoR} />
          </group>
        </group>
        {/* roasted flesh, seated on the base and fully inside the shell */}
        <mesh geometry={flesh} position={[0, BASE_Y + 0.63, 0]}>
          <meshStandardMaterial color="#d9a03c" roughness={0.55} emissive="#6a3004" emissiveIntensity={0.35} />
        </mesh>
          </group>
        </group>
      </group>
      <instancedMesh ref={sparks} args={[undefined, undefined, SPARKS]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={[2.4, 0.8, 0.15]} toneMapped={false} />
      </instancedMesh>
    </>
  )
}
