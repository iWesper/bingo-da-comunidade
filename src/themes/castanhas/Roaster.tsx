import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { makeChestnutGeometry, makePotGeometry } from './geometry'
import { CLAY, NUT, type Paintings } from './look'
import { hash, springHit } from '../../stage/noise'
import { surface, type SceneLook } from '../../stage/surface'
import { bump, tossCurve, tossPlan, type TossPlan } from './toss'
import { secondsIn, STOP_MOTION, type Timeline } from '../../stage/timeline'

/** The heap: a proud dome above the rim, so it reads as chestnuts from across the hall, on a layer that fills the gaps. */
const PILE = (() => {
  const out: { pos: THREE.Vector3; rot: THREE.Euler; s: number; depth: number }[] = []
  const rings: [radius: number, count: number, height: number, depth: number][] = [
    [0.05, 1, 1.1, 1],
    [0.36, 6, 1.02, 1],
    [0.7, 11, 0.92, 0.9],
    [0.53, 7, 0.82, 0.2],
    [0.73, 9, 0.76, 0.12],
  ]
  let i = 0
  for (const [r, n, y, depth] of rings) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + r * 2 + (hash(i, 6) - 0.5) * 0.25
      // most lie on their flatter side with the cut showing; a few sit up, a few have rolled over
      const kind = hash(i, 2)
      const lie = kind < 0.14 ? -0.35 : kind < 0.26 ? -2.35 : -Math.PI / 2 + (hash(i, 7) - 0.5) * 1.1
      out.push({
        pos: new THREE.Vector3(Math.cos(a) * r, y + hash(i, 1) * 0.05, Math.sin(a) * r),
        rot: new THREE.Euler(lie, hash(i, 3) * Math.PI * 2, (hash(i, 4) - 0.5) * 0.9, 'YXZ'),
        s: 0.2 + hash(i, 5) * 0.04,
        depth,
      })
      i++
    }
  }
  return out
})()

/** The clay assador and its heap of chestnuts, tossed over the fire. */
export function Roaster({ tl, shared, art, steam }: { tl: RefObject<Timeline>; shared: SceneLook; art: Paintings; steam: THREE.IUniform<number> }) {
  const group = useRef<THREE.Group>(null)
  const pile = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => ({ pot: makePotGeometry(), nut: makeChestnutGeometry(7.3, [22, 15]), bed: new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2) }), [])
  const mat = useMemo(
    () => ({
      clay: surface(shared, { paint: CLAY, fire: true, uniforms: { uClay: { value: art.clay } } }),
      nut: surface(shared, { paint: NUT, uniforms: { uShell: { value: art.shell } } }),
      // what shows between the chestnuts: the dark, with a little of the heat below
      bed: new THREE.MeshBasicMaterial({ color: '#1a0803' }),
    }),
    [shared, art],
  )
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), v: new THREE.Vector3(), s: new THREE.Vector3() }), [])

  const plan = useRef<{ seed: number; p: TossPlan } | null>(null)
  // last pose, so a toss cut short (skip, pause) settles instead of snapping back
  const pose = useRef({ lift: 0, push: 0, tip: 0, squash: 0, hop: new Float32Array(PILE.length) })

  useFrame(() => {
    const t = tl.current
    if (t.resting) return
    const dt = t.dt
    if (!plan.current || plan.current.seed !== t.seed) plan.current = { seed: t.seed, p: tossPlan(t.seed, PILE.length) }
    const p = plan.current.p
    const moving = !t.still && (t.stage === 'shake' || t.stage === 'pop')
    const s = moving ? secondsIn(t) : 0

    // --- the pan: lift, tip, and the chestnuts' lift (per toss, before the per-nut lag)
    let lift = 0 // pan height offset
    let push = 0 // horizontal travel along p.dir
    let tip = 0 // tilt about the axis across the toss direction
    let squash = 0 // >0 squashed, <0 stretched
    if (t.stage === 'shake' && moving) {
      for (const k of p.tosses) {
        const u = (s - k.t) / k.dur
        lift += 0.13 * k.amp * tossCurve(u)
        push += 0.055 * k.amp * tossCurve(u + 0.08) // the pan leads a touch
        tip += p.tilt * k.amp * (tossCurve(u + 0.06) - tossCurve(u - 0.12)) // tips forward going up, back coming down
      }
      // anticipation at the start, and the gathering dip before the launch
      const a0 = bump(s, 0, 0.17)
      const a1 = bump(s, 0.97, 0.23)
      lift -= 0.035 * a0 + 0.05 * a1
      tip -= 0.04 * a0 + 0.06 * a1
      squash += 0.05 * a1
    } else if (t.stage === 'pop' && moving) {
      // the big kick that launches the chestnut, then a soft settle
      const k = tossCurve(s / 0.36)
      lift += 0.14 * p.kick * k
      tip += p.tilt * 0.8 * (tossCurve(s / 0.36 + 0.06) - tossCurve(s / 0.36 - 0.12))
      squash -= 0.07 * tossCurve(s / 0.3 + 0.1) // stretched upward as it kicks
      if (!STOP_MOTION) squash += (1 - springHit(s - 0.32, 0.04, 22, 12)) * -1 // tiny landing bob
    }

    const P = pose.current
    const settle = moving ? 1 : Math.min(1, dt * 12)
    lift = P.lift += (lift - P.lift) * settle
    push = P.push += (push - P.push) * settle
    tip = P.tip += (tip - P.tip) * settle
    squash = P.squash += (squash - P.squash) * settle

    if (group.current) {
      const g = group.current
      const dx = Math.cos(p.dir)
      const dz = Math.sin(p.dir)
      g.position.set(push * dx, 0.3 + lift, push * dz)
      // tip around the horizontal axis perpendicular to the toss direction
      g.rotation.set(tip * dz, 0, -tip * dx)
      const sy = 1 - squash
      g.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy))
    }

    const m = pile.current
    if (!m) return
    PILE.forEach((n, i) => {
      // Overlapping action: each chestnut follows the pan a beat late, flies, tumbles, lands back.
      let hop = 0
      if (moving && t.stage === 'shake') {
        for (const k of p.tosses) hop += 0.24 * k.amp * p.height[i] * tossCurve((s - k.t - p.lag[i]) / (k.dur * 0.95))
      } else if (moving && t.stage === 'pop') {
        hop += 0.24 * p.kick * p.height[i] * tossCurve((s - p.lag[i]) / 0.42)
      }
      hop *= 0.35 + 0.65 * n.depth // the ones underneath barely leave the pan
      hop = P.hop[i] += (hop - P.hop[i]) * settle
      tmp.e.set(n.rot.x + p.spin[i] * hop * 3, n.rot.y + p.spin[i] * hop, n.rot.z - p.spin[i] * hop * 2, 'YXZ')
      tmp.v.copy(n.pos)
      tmp.v.y += hop
      m.setMatrixAt(i, tmp.m.compose(tmp.v, tmp.q.setFromEuler(tmp.e), tmp.s.setScalar(n.s)))
    })
    m.instanceMatrix.needsUpdate = true
    steam.value = 0.16 + Math.min(Math.max(lift, 0) * 0.9, 0.14)
  })

  return (
      <group ref={group} position={[0, 0.3, 0]}>
        <mesh geometry={geo.pot} material={mat.clay} />
        <mesh geometry={geo.bed} material={mat.bed} position-y={0.7} scale={1.02} />
        <instancedMesh
          ref={(m) => {
            pile.current = m
            if (!m) return
            // each chestnut's own markings, and how deep in the heap it sits
            PILE.forEach((n, i) => m.setColorAt(i, new THREE.Color(hash(i, 8), n.depth, 0)))
            m.instanceColor!.needsUpdate = true
          }}
          args={[geo.nut, mat.nut, PILE.length]}
          renderOrder={-1} // before the pot, whose inside they mostly hide
          frustumCulled={false}
        />
      </group>
  )
}
