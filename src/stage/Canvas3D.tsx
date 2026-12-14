import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, BrightnessContrast, EffectComposer, Sepia, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode, type BrightnessContrastEffect } from 'postprocessing'
import * as THREE from 'three'
import type { RevealStage } from '../game/useReveal'
import type { HeroPoint } from '../ui/heroPoint'
import type { Stage3DProps } from '../themes/types'
import { wobble } from './noise'
import { FPS, STOP_MOTION, type Timeline } from './timeline'

/** What a theme's 3D scene hands to the shared canvas. */
export interface SceneSpec {
  /** World position the number tag starts from (the opened chestnut, the ball in its dish…). */
  heroCenter: THREE.Vector3
  /** The scene's lights. */
  lights: ReactNode
  /** The scene itself, driven by the shared reveal timeline. */
  children: (tl: RefObject<Timeline>) => ReactNode
  /** Glow strength (bright things bloom) and the warm old-photo tint. */
  bloom?: number
  sepia?: number
  /** Called once with the renderer and scene, e.g. to give metal something to reflect. */
  onCreated?: (gl: THREE.WebGLRenderer, scene: THREE.Scene) => void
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
    if (import.meta.env.PROD) gl.debug.checkShaderErrors = false // the check forces a GPU sync per shader
    const id = requestAnimationFrame(() => gl.compile(scene, camera))
    return () => cancelAnimationFrame(id)
  }, [gl, scene, camera])
  return null
}

/** Renders only FPS times a second: it's the stop-motion look *and* it keeps weak GPUs cool. */
function Ticker({ still, stage }: { still: boolean; stage: RevealStage }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    invalidate()
    if (still) return
    const id = window.setInterval(() => invalidate(), 1000 / FPS)
    return () => clearInterval(id)
  }, [invalidate, still, stage])
  return null
}

/**
 * The canvas is taller than the stage (HEADROOM above it, transparent) so whatever jumps out
 * never gets cut off. The camera frames the scene for the stage box only and a view offset
 * extends the frustum up into the headroom, so the scene sits exactly where the layout puts it.
 * Every theme is built for this same frame: its main object around the origin, about two
 * units wide, and the hero landing near x = 2.
 */
export const HEADROOM = 0.45

/** Frames the scene whatever the stage's aspect ratio (16:9 vs 4:3 projectors). */
function Rig() {
  const { camera, size } = useThree()
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera & { manual?: boolean }
    cam.manual = true // we own the aspect/projection (R3F would reset it on resize)
    const innerH = size.height / (1 + HEADROOM)
    const aspect = size.width / Math.max(innerH, 1)
    const dist = THREE.MathUtils.clamp(7.4 / Math.min(aspect, 1.8), 4.4, 7.2)
    cam.position.set(0.55, dist * 0.74, dist)
    cam.lookAt(0.55, 0.62, 0.2)
    cam.setViewOffset(size.width, innerH, 0, -(size.height - innerH), size.width, size.height)
    cam.updateProjectionMatrix()
  }, [camera, size])
  return null
}

/** Old-film flicker on brightness (stepped with ?stopmotion, a soft breathing otherwise). */
function Flicker({ still, effect }: { still: boolean; effect: React.RefObject<BrightnessContrastEffect | null> }) {
  useFrame(({ clock }) => {
    const e = effect.current
    if (!e) return
    e.brightness = still ? 0 : (wobble(7, clock.elapsedTime, 9) - 0.5) * (STOP_MOTION ? 0.05 : 0.035)
  })
  return null
}

/** Render resolution steps tried before giving up on 3D. Capped: a projector is ~1x anyway. */
const DPR_STEPS = [Math.min(window.devicePixelRatio || 1, 1.25), 1, 0.75].filter((v, i, a) => a.indexOf(v) === i && v <= a[0])

/**
 * Watches the real frame rate and degrades gracefully: first lower the render resolution
 * (one step at a time), and only if it's still struggling hand over to the 2D roaster.
 * Thresholds sit well under 60 so a 50Hz projector doesn't trip it.
 */
function PerfGuard({ onTooSlow }: { onTooSlow: () => void }) {
  const setDpr = useThree((s) => s.setDpr)
  const invalidate = useThree((s) => s.invalidate)
  // Resizing the canvas clears it. The frame rate is watched outside the render loop, which
  // runs first in each frame, so a resize there would show the cleared canvas for a frame:
  // the new resolution is applied here instead, just before the next frame is drawn.
  const pending = useRef<number | null>(null)
  useFrame(() => {
    if (pending.current === null) return
    setDpr(pending.current)
    ;(window as unknown as { __dpr?: number }).__dpr = pending.current
    pending.current = null
  })
  useEffect(() => {
    let raf = 0
    let step = 0
    let last = performance.now()
    let frames = 0
    let bad = 0
    // warm-up: shader compilation on first load stalls a frame or two, don't count it
    let windowStart = last + 3000
    const target = STOP_MOTION ? 20 : 42
    const giveUp = 20
    const loop = (now: number) => {
      const dt = now - last
      last = now
      if (now >= windowStart) {
        if (dt < 1000) frames++ // ignore hidden-tab gaps
        if (now - windowStart > 2000) {
          const fps = (frames * 1000) / (now - windowStart)
          frames = 0
          windowStart = now
          bad = fps < target ? bad + 1 : 0
          if (bad >= 2) {
            bad = 0
            if (step < DPR_STEPS.length - 1) {
              step++
              pending.current = DPR_STEPS[step]
              invalidate() // on demand (stop-motion), make sure there's a next frame
              windowStart = now + 1500 // let it settle at the new resolution
            } else if (fps < giveUp) {
              return onTooSlow()
            }
          }
        }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [onTooSlow, invalidate])
  return null
}

/**
 * The 3D canvas every theme shares: camera, frame-rate guard, old-film look and the reveal
 * timeline. A theme brings its scene, lights and hero point (see src/themes/).
 */
export function Canvas3D({ stage, hasNumber, still, covered, seed, onTooSlow, heroPoint, heroCenter, lights, children, bloom = 1.1, sepia = 0.12, onCreated }: Stage3DProps & SceneSpec) {
  // Covered: draw the current frame and stop. The overlays blur what's behind them, and
  // re-blurring a scene that changes every frame is what made weak laptops struggle.
  const idle = still || covered
  const tl = useRef<Timeline>({ stage, since: performance.now(), hasNumber, still, seed })
  if (tl.current.stage !== stage) {
    tl.current.stage = stage
    tl.current.since = performance.now()
  }
  tl.current.hasNumber = hasNumber
  tl.current.still = still
  tl.current.seed = seed

  const bc = useRef<BrightnessContrastEffect>(null)
  const [ready, setReady] = useState(false) // fade the scene in once it has something to show

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 bottom-0 transition-opacity duration-700 ease-out motion-reduce:duration-200 ${ready ? 'opacity-100' : 'opacity-0'}`}
      style={{ height: `${(1 + HEADROOM) * 100}%` }}
    >
    <Canvas
      frameloop={STOP_MOTION || idle ? 'demand' : 'always'}
      dpr={DPR_STEPS[0]}
      gl={{ antialias: false, alpha: true, stencil: false, powerPreference: 'high-performance' }}
      camera={{ fov: 30, near: 0.1, far: 40 }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor('#000000', 0) // transparent: the scene sits on the page
        onCreated?.(gl, scene)
        // two frames: one to compile the shaders (Precompile), one to draw
        requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))
      }}
      aria-hidden
    >
      {(STOP_MOTION || idle) && <Ticker still={idle} stage={stage} />}
      {/* only judge the frame rate while the scene is actually playing (remounting restarts its warm-up) */}
      {!covered && <PerfGuard onTooSlow={onTooSlow} />}
      <Precompile />
      <HeroAnchor heroPoint={heroPoint} center={heroCenter} />
      <Rig />
      {lights}
      {children(tl)}
      <Flicker still={still} effect={bc} />
      <EffectComposer multisampling={0}>
        {/* half-resolution, fewer mip levels: the glow is soft anyway, this is most of the post cost */}
        <Bloom mipmapBlur levels={5} resolutionScale={0.5} intensity={bloom} luminanceThreshold={0.9} luminanceSmoothing={0.25} />
        {/* Tone-map HDR highlights *before* the film effects, or soft-light grain blows them out. */}
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Sepia intensity={sepia} />
        <BrightnessContrast ref={bc} contrast={0.06} />
        {/* no Noise pass: it writes alpha and would show the canvas as a dark box; the page's grain covers the scene */}
        <Vignette offset={0.3} darkness={0.65} />
      </EffectComposer>
    </Canvas>
    </div>
  )
}
