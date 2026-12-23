import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SLOW, TIMELINE } from '../../game/useReveal'
import { makeChestnutGeometry, makeFleshGeometry } from './geometry'
import { FLESH, HERO_SHELL, type Paintings } from './look'
import { BURST, glowMaterial, shadowMaterial, useBurst } from '../../stage/effects'
import { Glow, Shadow } from '../../stage/Sprites'
import { springHit } from '../../stage/noise'
import { surface, type SceneLook } from '../../stage/surface'
import { secondsIn, STOP_MOTION, type Timeline } from '../../stage/timeline'
import { bump, tossPlan } from './toss'

const START = new THREE.Vector3(0, 1.35, 0) // off the top of the heap
const PEAK = new THREE.Vector3(1.05, 2.75, 0.5)
// Chestnut base sits at local y = -0.47 (see makeChestnutGeometry), so this puts it right on the floor.
const BASE_Y = -0.47
const HALF_DEPTH = 0.7
const LAND = new THREE.Vector3(2.05, -BASE_Y * 0.36 + 0.005, 0.45)
const FLIGHT = (TIMELINE.develop - TIMELINE.pop) / 1000
/** World position of the opened chestnut's middle: where the number tag starts from. */
export const HERO_CENTER = new THREE.Vector3(LAND.x, LAND.y + 0.16, LAND.z)
const SCALE = 0.36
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

/** The chestnut that jumps out of the roaster and cracks open. */
export function Hero({ tl, shared, art, steam }: { tl: RefObject<Timeline>; shared: SceneLook; art: Paintings; steam: THREE.IUniform<number> }) {
  const root = useRef<THREE.Group>(null)
  const ss = useRef<THREE.Group>(null) // squash & stretch, aligned to the motion
  const spin = useRef<THREE.Group>(null)
  const left = useRef<THREE.Group>(null)
  const right = useRef<THREE.Group>(null)
  const shadow = useRef<THREE.Mesh>(null)

  const geo = useMemo(
    () => ({ left: makeChestnutGeometry(3.1, [28, 32], 0, Math.PI), right: makeChestnutGeometry(3.1, [28, 32], Math.PI, Math.PI), flesh: makeFleshGeometry() }),
    [],
  )
  const mat = useMemo(
    () => ({
      // glossy outside, papery inside
      shell: surface(shared, { paint: HERO_SHELL, side: THREE.DoubleSide, fire: true, uniforms: { uShell: { value: art.shell } } }),
      flesh: surface(shared, { paint: FLESH, fire: true }),
      shadow: shadowMaterial(0, 0.9),
      flash: glowMaterial([1, 0.6, 0.25], 0),
    }),
    [shared, art],
  )
  const sparks = useBurst([1, 0.5, 0.14])
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), e: new THREE.Euler() }), [])
  // Continuity between states: nothing cuts, it eases from wherever it was.
  const live = useRef({ presence: 0, open: 0 })

  useFrame(() => {
    const t = tl.current
    const dt = t.dt
    const g = root.current
    if (!g || !ss.current || !spin.current || !left.current || !right.current || !shadow.current) return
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

    sparks.material.uniforms.uT.value = sparkT / BURST / 1.15
    mat.flash.uniforms.uStrength.value = sparkT >= 0 ? Math.exp(-sparkT * 6) : 0
    // the steam escapes as it opens
    steam.value += (open * L.presence * 0.42 - steam.value) * (t.still ? 1 : Math.min(1, dt * 3))

    // Its shadow on the ground: small and dark up close, wide and faint high up.
    const size = Math.min(g.scale.x / SCALE, 1)
    const high = Math.max(g.position.y - LAND.y, 0)
    shadow.current.position.set(g.position.x + 0.03 + high * 0.25, 0.012, g.position.z + 0.02)
    shadow.current.scale.set(Math.max(size * (1.0 + open * 0.75 + high * 0.6), 0.001), Math.max(size * (0.85 + open * 0.2 + high * 0.5), 0.001), 1)
    mat.shadow.uniforms.uStrength.value = (0.8 * size) / (1 + high * 2)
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
            <mesh geometry={geo.left} material={mat.shell} />
          </group>
        </group>
        <group ref={right} position={[0, BASE_Y, -HALF_DEPTH]}>
          <group position={[0, -BASE_Y, HALF_DEPTH]}>
            <mesh geometry={geo.right} material={mat.shell} />
          </group>
        </group>
        {/* roasted flesh, seated on the base and fully inside the shell */}
        <mesh geometry={geo.flesh} material={mat.flesh} position={[0, BASE_Y + 0.63, 0]} />
          </group>
        </group>
      </group>
      <Shadow ref={shadow} material={mat.shadow} order={1} />
      <Glow material={mat.flash} position={[LAND.x, LAND.y + 0.15, LAND.z]} scale={[1.8, 1.8, 1]} order={6} />
      <mesh geometry={sparks.geometry} material={sparks.material} position={LAND} frustumCulled={false} renderOrder={8} />
    </>
  )
}
