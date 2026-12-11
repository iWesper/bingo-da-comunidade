import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { makeChestnutGeometry, makeHeapBedGeometry, makeHoleTransforms, makePotGeometry, paintHeapBed } from './geometry'
import { hash, springHit, wobble } from '../../stage/noise'
import { bump, tossCurve, tossPlan, type TossPlan } from './toss'
import { secondsIn, STOP_MOTION, type Timeline } from '../../stage/timeline'

const PILE = (() => {
  const out: { pos: [number, number, number]; rot: [number, number, number]; s: number; g: number }[] = []
  // inside the pot: the top ones sit just under the narrow mouth and peek out when it's shaken
  // A proud heap above the rim, so it reads as chestnuts from across the hall.
  const rings: [number, number, number][] = [
    [0, 1, 1.04],
    [0.36, 6, 0.98],
    [0.7, 9, 0.88],
  ]
  let i = 0
  for (const [r, n, y] of rings) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + r * 2
      out.push({
        pos: [Math.cos(a) * r, y + hash(i, 1) * 0.06, Math.sin(a) * r],
        rot: [Math.PI / 2 + (hash(i, 2) - 0.5) * 1.4, hash(i, 3) * Math.PI * 2, (hash(i, 4) - 0.5) * 1.4],
        s: 0.21 + hash(i, 5) * 0.03,
        g: i % 3,
      })
      i++
    }
  }
  return out
})()

/** Height of the painted heap under the loose chestnuts (pot space). */
const BED_Y = 0.73

/** The clay assador: pot, punched holes glowing with the fire, handle, and the pile of chestnuts. */
export function Roaster({ tl }: { tl: RefObject<Timeline> }) {
  const group = useRef<THREE.Group>(null)
  const pile = useRef<THREE.Group>(null)
  const bed = useRef<THREE.Mesh>(null)
  const holes = useRef<THREE.InstancedMesh>(null) // fire glow seen through each hole

  const pot = useMemo(makePotGeometry, [])
  const holeData = useMemo(makeHoleTransforms, [])
  const holeGeo = useMemo(() => new THREE.CircleGeometry(0.045, 14), [])
  // The glow sits a hair in front of the dark opening and is smaller, so every hole keeps a dark rim.
  const glowOffset = useMemo(() => new THREE.Matrix4().compose(new THREE.Vector3(0, 0, 0.003), new THREE.Quaternion(), new THREE.Vector3(0.9, 0.9, 1)), [])
  // Soft radial falloff so the fire looks like light seen *through* the hole, not a painted disc.
  const glowMap = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(32, 36, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.45, 'rgba(255,255,255,0.55)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(c)
  }, [])
  const bedGeo = useMemo(() => makeHeapBedGeometry(0.99, 0.17), [])
  const bedMaps = useMemo(() => {
    const { colour, height } = paintHeapBed()
    const map = new THREE.CanvasTexture(colour)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 4
    return { map, bump: new THREE.CanvasTexture(height) }
  }, [])
  const nutGeos = useMemo(() => [0, 1, 2].map((s) => makeChestnutGeometry(s * 7.3)), [])
  const colour = useMemo(() => new THREE.Color(), [])

  const plan = useRef<{ seed: number; p: TossPlan } | null>(null)
  // last pose, so a toss cut short (skip, pause) settles instead of snapping back
  const pose = useRef({ lift: 0, push: 0, tip: 0, squash: 0, hop: new Float32Array(PILE.length) })

  useFrame(({ clock }, dt) => {
    const t = tl.current
    const time = clock.elapsedTime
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

    let heave = 0 // the whole heap lifts a little with the toss, under the loose chestnuts on top
    if (pile.current) {
      pile.current.children.forEach((c, i) => {
        const base = PILE[i]
        // Overlapping action: each chestnut follows the pan a beat late, flies, tumbles, lands back.
        let hop = 0
        if (moving && t.stage === 'shake') {
          for (const k of p.tosses) hop += 0.24 * k.amp * p.height[i] * tossCurve((s - k.t - p.lag[i]) / (k.dur * 0.95))
        } else if (moving && t.stage === 'pop') {
          hop += 0.24 * p.kick * p.height[i] * tossCurve((s - p.lag[i]) / 0.42)
        }
        hop = P.hop[i] += (hop - P.hop[i]) * settle
        heave += hop / PILE.length
        c.position.set(base.pos[0], base.pos[1] + hop, base.pos[2])
        c.rotation.set(base.rot[0] + p.spin[i] * hop * 3, base.rot[1] + p.spin[i] * hop, base.rot[2] - p.spin[i] * hop * 2)
      })
    }

    if (bed.current) bed.current.position.y = BED_Y + heave * 0.3

    if (holes.current) {
      holeData.forEach((h, i) => {
        // Lower holes glow brighter — that's where the fire is.
        const heat = THREE.MathUtils.smoothstep(0.62 - h.height, 0, 0.5)
        const flicker = t.still ? 0.5 : wobble(i + 200, time, 5)
        // High holes are near-dark (just a faint ember), low ones blaze with the fire behind them.
        colour.setRGB(1, 0.36 + flicker * 0.2 * heat, 0.08).multiplyScalar(0.04 + heat * heat * (1.5 + flicker * 1.2))
        holes.current!.setColorAt(i, colour)
      })
      holes.current.instanceColor!.needsUpdate = true
    }
  })

  return (
    <group ref={group} position={[0, 0.3, 0]}>
      <mesh geometry={pot}>
        <meshStandardMaterial vertexColors roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      {/* the dark opening punched through the clay */}
      <instancedMesh
        ref={(m) => {
          if (!m) return
          holeData.forEach((h, i) => m.setMatrixAt(i, h.matrix))
          m.instanceMatrix.needsUpdate = true
        }}
        args={[holeGeo, undefined, holeData.length]}
      >
        <meshBasicMaterial color="#120603" />
      </instancedMesh>
      {/* fire glow behind it */}
      <instancedMesh
        ref={(m) => {
          holes.current = m
          if (!m) return
          const tmp = new THREE.Matrix4()
          holeData.forEach((h, i) => m.setMatrixAt(i, tmp.multiplyMatrices(h.matrix, glowOffset)))
          m.instanceMatrix.needsUpdate = true
        }}
        args={[holeGeo, undefined, holeData.length]}
      >
        <meshBasicMaterial map={glowMap} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </instancedMesh>
      {/* hollow clay handle */}
      <mesh position={[-1.45, 0.62, 0]} rotation={[0, 0, Math.PI / 2 - 0.4]}>
        <cylinderGeometry args={[0.09, 0.13, 0.75, 18, 1, true]} />
        <meshStandardMaterial color="#9a4b28" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* the rest of the heap, painted: fills the pot under the 3D chestnuts */}
      <mesh ref={bed} geometry={bedGeo} position={[0, BED_Y, 0]}>
        <meshStandardMaterial map={bedMaps.map} bumpMap={bedMaps.bump} bumpScale={6} roughness={0.45} emissive="#3a1408" emissiveIntensity={0.5} emissiveMap={bedMaps.map} />
      </mesh>
      <group ref={pile}>
        {PILE.map((n, i) => (
          <mesh key={i} geometry={nutGeos[n.g]} position={n.pos} rotation={n.rot} scale={n.s}>
            <meshStandardMaterial vertexColors roughness={0.32} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
