import { useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { seeded } from '../../game/seeded'
import { glowMaterial, shadowMaterial } from '../../stage/effects'
import { Glow, Shadow } from '../../stage/Sprites'
import { paintedMaterial, surface, type SceneLook } from '../../stage/surface'
import { secondsIn, type Timeline } from '../../stage/timeline'
import { BALL_R, BOARD, CAGE, makeBoardGeometry, makeKnobGeometry, makeStandGeometry, makeTurningGeometry, POST_X } from './geometry'
import { restHeap, stepHeap } from './heap'
import { BALL, BRASS, KNOB, paintBoard } from './look'
import { BALL_COLOURS, cageAngle, cageSpeed, spinPlan, type SpinPlan } from './plan'

const BALLS = 24

/** Where the balls sit when the cage is still. They don't turn with it: they slide and tumble inside. */
const REST = restHeap(BALLS)
/** Which way each one faces to begin with: any way at all, like balls poured in. */
const FACING = (() => {
  const r = seeded(90)
  return REST.map(() => new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 2.4 - 0.5, (r() - 0.5) * 2.4, r() * 6)))
})()

/** The wire cage on its brass stand, the balls inside, the crank, and the board it all stands on. */
export function Cage({ tl, shared, stand }: { tl: RefObject<Timeline>; shared: SceneLook; stand: THREE.Material }) {
  const gl = useThree((s) => s.gl)
  const turning = useRef<THREE.Group>(null)
  const balls = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => ({ turning: makeTurningGeometry(), stand: makeStandGeometry(), knob: makeKnobGeometry(), board: makeBoardGeometry(), ball: new THREE.SphereGeometry(1, 22, 15) }), [])
  const mat = useMemo(
    () => ({
      board: paintedMaterial(paintBoard(gl)),
      brass: surface(shared, { paint: BRASS, metal: true }),
      ball: surface(shared, { paint: BALL, uniforms: { uHeap: { value: 1 } } }),
      knob: surface(shared, { paint: KNOB, tint: '#7a1f14' }),
      under: shadowMaterial(0.62, 0.7),
      glint: glowMaterial([1, 0.72, 0.36], 0.22),
    }),
    [gl, shared],
  )
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), axis: new THREE.Vector3(), s: new THREE.Vector3(BALL_R, BALL_R, BALL_R) }), [])
  const plan = useRef<{ seed: number; p: SpinPlan } | null>(null)
  // last pose, so a spin cut short (skip, pause) settles instead of snapping back
  const pose = useRef({ angle: 0, rest: 0, ball: REST.map((b) => ({ ...b })), facing: FACING.map((q) => q.clone()) })

  useFrame(() => {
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
    mat.glint.uniforms.uStrength.value = 0.22 + (shaking ? cageSpeed(s, p) : 0) * 0.3

    const m = balls.current
    if (!m) return
    const before = P.ball.map((b) => ({ ...b }))
    stepHeap(P.ball, REST, p, shaking ? s : null, t.dt)
    P.ball.forEach((b, i) => {
      // They roll as they go: around the line between the way they move and the way out of the cage.
      const from = before[i]
      tmp.v.set(b.x - from.x, b.y - from.y, b.z - from.z)
      const moved = tmp.v.length()
      if (moved > 1e-5) {
        tmp.axis.set(-b.x, -b.y, -b.z).cross(tmp.v)
        if (tmp.axis.lengthSq() > 1e-12) P.facing[i].premultiply(tmp.q.setFromAxisAngle(tmp.axis.normalize(), (moved / BALL_R) * 0.6))
      }
      tmp.v.set(CAGE.center.x + b.x, CAGE.center.y + b.y, CAGE.center.z + b.z)
      m.setMatrixAt(i, tmp.m.compose(tmp.v, P.facing[i], tmp.s))
    })
    m.instanceMatrix.needsUpdate = true
  })

  const width = BOARD.x1 - BOARD.x0
  const depth = BOARD.z1 - BOARD.z0
  return (
    <group>
      <mesh geometry={geo.board} material={mat.board} />
      {/* the board's own shadow, on the table it stands on */}
      <Shadow material={mat.under} position={[(BOARD.x0 + BOARD.x1) / 2 + 0.05, -BOARD.thick, (BOARD.z0 + BOARD.z1) / 2 + 0.12]} scale={[width * 1.22, depth * 1.75, 1]} />
      <mesh geometry={geo.stand} material={stand} />

      {/* everything that turns: cage, axle and crank */}
      <group ref={turning} position={CAGE.center}>
        <mesh geometry={geo.turning} material={mat.brass} frustumCulled={false} />
        <mesh geometry={geo.knob} material={mat.knob} />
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
        args={[geo.ball, mat.ball, BALLS]}
        frustumCulled={false}
      />

      {/* the lamp catching the brass */}
      <Glow material={mat.glint} position={[-POST_X - 0.03, CAGE.center.y + 0.05, 0.12]} scale={[0.55, 0.55, 1]} />
      <Glow material={mat.glint} position={[POST_X - 0.03, CAGE.center.y + 0.05, 0.12]} scale={[0.55, 0.55, 1]} />
      <Glow material={mat.glint} position={[-0.52, CAGE.center.y + 0.62, 0.45]} scale={[0.75, 0.75, 1]} />
    </group>
  )
}
