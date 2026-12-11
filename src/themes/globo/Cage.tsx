import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { hash } from '../../stage/noise'
import { secondsIn, type Timeline } from '../../stage/timeline'
import { BALL_R, CAGE, LAND, makeDishGeometry, makeWireGeometry } from './geometry'
import { BALL_COLOURS, cageAngle, cageSpeed, spinPlan, type SpinPlan } from './plan'

const BALLS = 16
const BRASS = { color: '#c9a04c', metalness: 1, roughness: 0.3 } as const
const POST_X = CAGE.radius + 0.17

/**
 * Where each ball sits when the cage is still: a heap in the bottom of the cage, in world
 * space (the balls don't turn with the cage, they slide and tumble inside it).
 * angle: around the axle from straight down (+ is towards the audience); dist: from the axle.
 */
const REST = Array.from({ length: BALLS }, (_, i) => {
  const x = (hash(i, 1) - 0.5) * 1.1
  const room = Math.sqrt(CAGE.radius ** 2 - x * x) - BALL_R - 0.03
  const inner = i % 3 === 2 // a second layer on top makes it read as a heap
  return {
    x,
    angle: (hash(i, 2) - 0.5) * (inner ? 0.9 : 1.5),
    dist: inner ? room - BALL_R * 1.7 : room,
    room,
  }
})

/** The wire cage on its brass stand, the balls inside, the crank, and the dish the ball lands in. */
export function Cage({ tl }: { tl: RefObject<Timeline> }) {
  const turning = useRef<THREE.Group>(null)
  const balls = useRef<THREE.InstancedMesh>(null)
  const wires = useMemo(makeWireGeometry, [])
  const dish = useMemo(makeDishGeometry, [])
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(BALL_R, BALL_R, BALL_R) }), [])
  const plan = useRef<{ seed: number; p: SpinPlan } | null>(null)
  // last pose, so a spin cut short (skip, pause) settles instead of snapping back
  const pose = useRef({ angle: 0, rest: 0, ball: REST.map((b) => ({ angle: b.angle, dist: b.dist })) })

  useFrame((_, dt) => {
    const t = tl.current
    if (!plan.current || plan.current.seed !== t.seed) plan.current = { seed: t.seed, p: spinPlan(t.seed, BALLS) }
    const p = plan.current.p
    const P = pose.current
    const shaking = t.stage === 'shake' && !t.still
    const s = shaking ? secondsIn(t) : 0

    // The cage: wound round, then left where it stopped (every draw starts from there).
    if (shaking) P.angle = P.rest + cageAngle(s, p)
    else P.rest = P.angle
    // negative: the front of the cage goes up, so the balls are carried up where everyone sees them
    if (turning.current) turning.current.rotation.x = -P.angle

    const speed = shaking ? cageSpeed(s, p) : 0
    const settle = shaking ? 1 : Math.min(1, dt * 8)
    const m = balls.current
    if (!m) return
    REST.forEach((b, i) => {
      // carried up the front wall as the cage turns, then tumbling back through the middle
      const churn = Math.sin(p.phase[i] + s * 9)
      let angle = b.angle * (1 - 0.5 * speed) + speed * (1.05 + 0.55 * churn)
      let dist = b.dist - speed * p.lift[i] * 0.38 * Math.abs(Math.sin(p.phase[i] * 1.3 + s * 11))
      angle = P.ball[i].angle += (angle - P.ball[i].angle) * settle
      dist = P.ball[i].dist += (dist - P.ball[i].dist) * settle
      dist = Math.min(dist, b.room)
      tmp.v.set(CAGE.center.x + b.x, CAGE.center.y - dist * Math.cos(angle), CAGE.center.z + dist * Math.sin(angle))
      tmp.m.compose(tmp.v, tmp.q, tmp.s)
      m.setMatrixAt(i, tmp.m)
    })
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      {/* the wooden board everything stands on */}
      <mesh position={[0.55, -0.08, 0.15]}>
        <boxGeometry args={[4.1, 0.16, 1.5]} />
        <meshStandardMaterial color="#5a3220" roughness={0.75} />
      </mesh>
      <mesh position={[0.55, 0.002, 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.98, 1.4]} />
        <meshStandardMaterial color="#6e4128" roughness={0.6} />
      </mesh>

      {/* the stand: a post each side with a bearing on top, on a round foot */}
      {[-POST_X, POST_X].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.2, 0.24, 0.06, 32]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
          <mesh position={[0, CAGE.center.y / 2, 0]}>
            <cylinderGeometry args={[0.045, 0.06, CAGE.center.y, 16]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
          <mesh position={[0, CAGE.center.y, 0]}>
            <sphereGeometry args={[0.085, 20, 14]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
        </group>
      ))}

      {/* everything that turns: cage, hubs, axle and crank */}
      <group ref={turning} position={CAGE.center}>
        <mesh geometry={wires}>
          <meshStandardMaterial {...BRASS} />
        </mesh>
        {[-CAGE.radius, CAGE.radius].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.15, 0.15, 0.05, 28]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
        ))}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, POST_X * 2 + 0.3, 12]} />
          <meshStandardMaterial {...BRASS} />
        </mesh>
        {/* crank: an arm out from the axle and a wooden knob */}
        <group position={[POST_X + 0.13, 0, 0]}>
          <mesh position={[0, -0.17, 0]}>
            <boxGeometry args={[0.05, 0.4, 0.07]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
          <mesh position={[0.11, -0.34, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.055, 0.2, 18]} />
            <meshStandardMaterial color="#7a2e1c" roughness={0.45} />
          </mesh>
        </group>
      </group>

      {/* the balls, in world space */}
      <instancedMesh
        ref={(m) => {
          balls.current = m
          if (!m) return
          const c = new THREE.Color()
          for (let i = 0; i < BALLS; i++) m.setColorAt(i, c.set(BALL_COLOURS[i % BALL_COLOURS.length]))
          m.instanceColor!.needsUpdate = true
        }}
        args={[undefined, undefined, BALLS]}
      >
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial roughness={0.28} />
      </instancedMesh>

      {/* the dish the drawn ball lands in */}
      <mesh geometry={dish} position={[LAND.x, 0.003, LAND.z]}>
        <meshStandardMaterial {...BRASS} roughness={0.38} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
