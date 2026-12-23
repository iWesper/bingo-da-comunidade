import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { HeroPoint } from '../ui/heroPoint'
import type { Stage3DProps } from '../themes/types'
import { SLOW } from '../game/useReveal'
import { frameJudge, frameStep, nextFrameIn } from './pace'
import { stats } from './stats'
import { FPS, STOP_MOTION, type Timeline } from './timeline'

/** What a theme's 3D scene hands to the shared canvas. */
export interface SceneSpec {
  /** World position the number tag starts from (the opened chestnut, the ball in its dish…). */
  heroCenter: THREE.Vector3
  /** The scene itself, driven by the shared reveal timeline. */
  children: (tl: RefObject<Timeline>) => ReactNode
  /**
   * Frames per second while nothing is happening. 0 (the default) for a scene that comes to
   * rest: it then costs nothing between draws. A fire that never stops needs a slow idle.
   */
  idleFps?: number
}

/** Projects the theme's hero point to page pixels for the number tag. */
function HeroAnchor({ heroPoint, center }: { heroPoint: RefObject<HeroPoint | null>; center: THREE.Vector3 }) {
  const { camera, gl } = useThree()
  useEffect(() => {
    const v = new THREE.Vector3()
    heroPoint.current = () => {
      v.copy(center).project(camera)
      const r = gl.domElement.getBoundingClientRect()
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height }
    }
    return () => {
      heroPoint.current = null
    }
  }, [camera, gl, heroPoint, center])
  return null
}

/**
 * Compile every shader before the show instead of on first use: otherwise the hero's
 * and the sparks' materials compile at the exact moment it pops out (a visible hitch).
 */
function Precompile() {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    const id = requestAnimationFrame(() => gl.compile(scene, camera))
    return () => cancelAnimationFrame(id)
  }, [gl, scene, camera])
  return null
}

/**
 * The canvas is bigger than the stage box, and see-through, so whatever jumps out, glows or
 * casts a shadow never gets cut off at an edge. The camera frames the scene for the stage box
 * only and a view offset extends the view into the margins, so the scene sits exactly where
 * the layout puts it. The side margins are the page's own padding.
 * Every theme is built for this same frame: its main object around the origin, about two
 * units wide, and the hero landing near x = 2.
 */
const MARGINS = 'absolute -top-[45%] -bottom-[14%] -inset-x-[4vh] portrait:-inset-x-[4vw]'

/** Frames the scene whatever the stage's aspect ratio (16:9 vs 4:3 projectors). */
function Rig({ frame }: { frame: RefObject<HTMLDivElement | null> }) {
  const { camera, size } = useThree()
  useLayoutEffect(() => {
    const el = frame.current
    const box = el?.parentElement
    if (!el || !box) return
    const cam = camera as THREE.PerspectiveCamera & { manual?: boolean }
    cam.manual = true // we own the aspect/projection (R3F would reset it on resize)
    const w = Math.max(box.clientWidth, 1)
    const h = Math.max(box.clientHeight, 1)
    const dist = THREE.MathUtils.clamp(7.4 / Math.min(w / h, 1.8), 4.4, 7.2)
    cam.position.set(0.55, dist * 0.74, dist)
    cam.lookAt(0.55, 0.62, 0.2)
    cam.setViewOffset(w, h, el.offsetLeft, el.offsetTop, size.width, size.height)
    cam.updateProjectionMatrix()
  }, [camera, size, frame])
  return null
}

/** Render resolution steps tried before giving up on 3D. Capped: a projector is ~1x anyway. */
const DPR_STEPS = [Math.min(window.devicePixelRatio || 1, 1.25), 1, 0.75].filter((v, i, a) => a.indexOf(v) === i && v <= a[0])

/**
 * Runs the clock: draws while something moves, slows down or stops when nothing does, and
 * watches the frame rate of the moving parts. If the computer can't keep up it first lowers
 * the resolution, and only then hands over to the theme's 2D scene.
 */
function Pace({ tl, covered, idleFps, onTooSlow, judge }: { tl: RefObject<Timeline>; covered: boolean; idleFps: number; onTooSlow: () => void; judge: ReturnType<typeof frameJudge> }) {
  const { gl, invalidate, setDpr } = useThree()
  const { stage, hasNumber, seed, still } = tl.current
  const clock = useRef({ last: 0, settled: 0, timer: 0, moving: false, idling: false })

  useFrame(() => {
    const t = tl.current
    const c = clock.current
    const now = performance.now()
    const ms = now - c.last
    c.last = now
    t.dt = frameStep(ms, !c.moving && !c.idling)
    c.settled += t.dt * 1000
    if (!t.still) t.time += t.dt
    stats.frames++

    // Only frames asked for back to back say how fast this computer is.
    if (c.moving && !STOP_MOTION) {
      const verdict = judge.sample(ms)
      // Resizing the canvas clears it, but this frame is about to be drawn: no blank in between.
      if (verdict === 'lower') setDpr((stats.dpr = DPR_STEPS[judge.step]))
      else if (verdict === 'give-up') onTooSlow()
    }

    const wait = nextFrameIn({ revealing: t.stage !== 'done', sinceChange: c.settled / SLOW, still: t.still, covered, idleFps })
    c.moving = wait === 0
    t.resting = c.idling = wait !== null && wait > 0
    clearTimeout(c.timer)
    if (wait === null) return
    if (wait === 0 && !STOP_MOTION) invalidate()
    else c.timer = window.setTimeout(invalidate, Math.max(wait, STOP_MOTION ? 1000 / FPS : 0))
  }, -1) // before the scene moves

  useEffect(() => {
    const c = clock.current
    c.settled = 0
    c.moving = c.idling = false
    invalidate()
    return () => clearTimeout(c.timer)
  }, [invalidate, stage, hasNumber, seed, still, covered, idleFps])

  useEffect(() => {
    stats.dpr = gl.getPixelRatio()
    return () => {
      stats.dpr = null
    }
  }, [gl])
  return null
}

/**
 * The 3D canvas every theme shares: camera, pacing, frame-rate guard and the reveal timeline.
 * A theme brings its scene and hero point (see src/themes/).
 */
export function Canvas3D({ stage, hasNumber, still, covered, seed, onTooSlow, heroPoint, heroCenter, children, idleFps = 0 }: Stage3DProps & SceneSpec) {
  const tl = useRef<Timeline>({ stage, since: performance.now(), hasNumber, still, seed, time: 0, dt: 0, resting: false })
  if (tl.current.stage !== stage) {
    tl.current.stage = stage
    tl.current.since = performance.now()
  }
  tl.current.hasNumber = hasNumber
  tl.current.still = still
  tl.current.seed = seed

  const frame = useRef<HTMLDivElement>(null)
  // kept here, so pausing the game doesn't forget what was learnt about this computer
  const judge = useMemo(() => frameJudge(DPR_STEPS.length), [])
  const [ready, setReady] = useState(false) // fade the scene in once it has something to show
  // Some laptops drop the graphics memory when they sleep, baked textures included: start afresh.
  const [life, setLife] = useState(0)

  return (
    <div
      ref={frame}
      className={`pointer-events-none ${MARGINS} transition-opacity duration-700 ease-out motion-reduce:duration-200 ${ready ? 'opacity-100' : 'opacity-0'}`}
    >
      <Canvas
        key={life}
        frameloop="demand"
        flat // surfaces turn light into colour themselves (see surface.ts)
        dpr={DPR_STEPS[judge.step]}
        gl={{ antialias: true, alpha: true, stencil: false, powerPreference: 'high-performance' }}
        camera={{ fov: 30, near: 0.1, far: 40 }}
        onCreated={({ gl }) => {
          gl.setClearColor('#000000', 0) // transparent: the scene sits on the page
          gl.domElement.addEventListener('webglcontextrestored', () => setLife((n) => n + 1))
          // two frames: one to compile the shaders (Precompile), one to draw
          requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))
        }}
        aria-hidden
      >
        <Pace tl={tl} covered={covered} idleFps={idleFps} onTooSlow={onTooSlow} judge={judge} />
        <Precompile />
        <HeroAnchor heroPoint={heroPoint} center={heroCenter} />
        <Rig frame={frame} />
        {children(tl)}
      </Canvas>
    </div>
  )
}
