import { useEffect, useRef, type CSSProperties } from 'react'
import { STOP_MOTION } from '../../stage/timeline'
import type { Stage2DProps } from '../types'
import { BALL_COLOURS, spinPlan } from './plan'
import './stage2d.css'

/*
 * Globo in 2D: the same cage and the same choreography as the 3D scene, drawn as flat
 * shapes. The cage turns (its rings flatten and open again), the balls churn, one drops
 * out, flies over and lands in the dish. Pure SVG + CSS (see stage2d.css): only transforms
 * and opacity change, so it stays light on the slow computers it exists for, and no
 * three.js, so it stays in the small main bundle.
 */

const CX = 175
const CY = 136
const R = 80
const GROUND = 226
const POST = R + 16
const LAND = { x: 366, y: 222 } // the ball's centre, resting in the dish
const BALL = 16

/** Deterministic 0..1 so the layout is the same on every load. */
const rand = (i: number, salt: number) => {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** Rings through the axle: each is drawn face-on and squashed by the cage's turn. */
const MERIDIANS = Array.from({ length: 6 }, (_, k) => (k * 180) / 6)
/** Rings round the axle, seen nearly edge-on. */
const PARALLELS = [-0.95, -0.5, 0, 0.5, 0.95].map((lat) => ({ x: CX + R * Math.sin(lat), ry: R * Math.cos(lat) }))

/** The heap in the bottom of the cage. */
const HEAP = Array.from({ length: 13 }, (_, i) => {
  const row = i < 7 ? 0 : 1
  const n = row ? 6 : 7
  const k = row ? i - 7 : i
  const x = CX + (k - (n - 1) / 2) * 20 + (rand(i, 1) - 0.5) * 6
  const floor = CY + Math.sqrt(Math.max(0, (R - 11) ** 2 - (x - CX) ** 2))
  return {
    x,
    y: floor - 11 - row * 17 + (rand(i, 2) - 0.5) * 4,
    fill: BALL_COLOURS[(i * 3) % BALL_COLOURS.length],
    lag: `${(rand(i, 3) * 0.12).toFixed(3)}s`,
    h: (0.6 + rand(i, 4) * 0.7).toFixed(2),
    sx: ((rand(i, 5) - 0.5) * 30).toFixed(1),
  }
})

const BURST = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2
  return { bx: `${Math.cos(a) * 34}px`, by: `${Math.sin(a) * 24 - 10}px` }
})

/** A bingo ball: its colour, a highlight, and the white disc where the number goes. */
function Ball({ r, fill, face = true }: { r: number; fill: string; face?: boolean }) {
  return (
    <>
      <circle r={r} fill={fill} />
      <circle r={r} fill="url(#gb-ball-shade)" />
      {face && <circle cx={-r * 0.12} cy={-r * 0.12} r={r * 0.46} fill="#f7f1e3" />}
      <ellipse cx={-r * 0.42} cy={-r * 0.48} rx={r * 0.22} ry={r * 0.14} fill="#fff" opacity={0.55} transform={`rotate(-35 ${-r * 0.42} ${-r * 0.48})`} />
    </>
  )
}

export default function GloboStage2D({ stage, hasNumber, seed, covered, heroPoint }: Stage2DProps) {
  // While the previous ball bows out it keeps its own colour; the new one takes over after.
  const plan = spinPlan(stage === 'shake' ? Math.max(0, seed - 1) : seed)
  const next = spinPlan(seed)
  const svg = useRef<SVGSVGElement>(null)
  // Tell the number tag where the ball is on screen.
  useEffect(() => {
    if (!heroPoint) return
    heroPoint.current = () => {
      const el = svg.current
      const m = el?.getScreenCTM()
      if (!el || !m) return null
      const pt = el.createSVGPoint()
      pt.x = LAND.x
      pt.y = LAND.y
      const out = pt.matrixTransform(m)
      return { x: out.x, y: out.y }
    }
    return () => {
      heroPoint.current = null
    }
  }, [heroPoint])

  return (
    <div
      className="gb absolute inset-0"
      data-stage={stage}
      data-covered={covered || undefined}
      data-motion={STOP_MOTION ? 'stop' : 'smooth'}
      data-had={seed > 1 ? 1 : 0}
      style={
        {
          '--apex': (1 + next.peakY * 0.8).toFixed(3),
          '--spin': next.spinRate.toFixed(3),
        } as CSSProperties
      }
      aria-hidden
    >
      <svg ref={svg} viewBox="-12 44 440 206" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <radialGradient id="gb-lamp" cx="0.45" cy="0.35" r="0.6">
            <stop offset="0" stopColor="#ffe3a8" stopOpacity="0.32" />
            <stop offset="1" stopColor="#ffe3a8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gb-brass" x1="0" x2="1">
            <stop offset="0" stopColor="#8a6424" />
            <stop offset="0.45" stopColor="#e6c36e" />
            <stop offset="1" stopColor="#7a561c" />
          </linearGradient>
          <linearGradient id="gb-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7a4a2c" />
            <stop offset="1" stopColor="#4a2816" />
          </linearGradient>
          <radialGradient id="gb-ball-shade" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
            <stop offset="0.6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.35" />
          </radialGradient>
          <radialGradient id="gb-inside" cx="0.5" cy="0.45" r="0.55">
            <stop offset="0" stopColor="#fff2d0" stopOpacity="0.08" />
            <stop offset="1" stopColor="#1a0f08" stopOpacity="0.3" />
          </radialGradient>
          <clipPath id="gb-cage-clip">
            <circle cx={CX} cy={CY} r={R - 2} />
          </clipPath>
        </defs>

        {/* lamplight on the wall behind */}
        <ellipse cx={CX + 40} cy={CY} rx={230} ry={120} fill="url(#gb-lamp)" />

        {/* the board, and its shadow */}
        <ellipse cx={230} cy={GROUND + 18} rx={215} ry={9} fill="#000" opacity={0.3} />
        <rect x={40} y={GROUND} width={380} height={16} rx={3} fill="url(#gb-wood)" />
        <rect x={40} y={GROUND} width={380} height={3} rx={1.5} fill="#9a6440" />

        {/* posts, behind the cage */}
        {[CX - POST, CX + POST].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={GROUND} rx={17} ry={4} fill="url(#gb-brass)" />
            <rect x={x - 4} y={CY} width={8} height={GROUND - CY} fill="url(#gb-brass)" />
            <circle cx={x} cy={CY} r={7} fill="url(#gb-brass)" />
          </g>
        ))}
        {/* axle */}
        <rect x={CX - POST - 8} y={CY - 2.5} width={POST * 2 + 16} height={5} fill="url(#gb-brass)" />

        {/* inside the cage: the shaded back and the heap of balls */}
        <circle cx={CX} cy={CY} r={R} fill="url(#gb-inside)" />
        <g clipPath="url(#gb-cage-clip)">
          {HEAP.map((b, i) => (
            <g key={i} transform={`translate(${b.x} ${b.y})`}>
              <g className="gb-heap-ball" style={{ '--lag': b.lag, '--h': b.h, '--sx': b.sx } as CSSProperties}>
                <Ball r={11} fill={b.fill} face={false} />
              </g>
            </g>
          ))}
        </g>

        {/* the wires */}
        <g className="gb-cage" fill="none" stroke="#d8b35e" strokeWidth={2}>
          {MERIDIANS.map((o) => (
            <ellipse key={o} className="gb-ring" cx={CX} cy={CY} rx={R} ry={R} style={{ '--o': `${o}deg` } as CSSProperties} />
          ))}
          {PARALLELS.map((p) => (
            <ellipse key={p.x} cx={p.x} cy={CY} rx={p.ry * 0.2} ry={p.ry} stroke="#b8923f" opacity={0.85} />
          ))}
          <circle cx={CX} cy={CY} r={R} stroke="url(#gb-brass)" strokeWidth={3.5} />
          {/* hubs */}
          <circle cx={CX - R} cy={CY} r={9} fill="url(#gb-brass)" stroke="none" />
          <circle cx={CX + R} cy={CY} r={9} fill="url(#gb-brass)" stroke="none" />
        </g>

        {/* the crank, outside the right post */}
        <g className="gb-crank" style={{ transformOrigin: `${CX + POST + 12}px ${CY}px` }}>
          <rect x={CX + POST + 9} y={CY - 2} width={6} height={36} rx={2} fill="url(#gb-brass)" />
          <rect x={CX + POST + 9} y={CY + 28} width={20} height={9} rx={4.5} fill="#7a2e1c" />
        </g>
        <circle cx={CX + POST + 12} cy={CY} r={5} fill="url(#gb-brass)" />

        {/* the dish */}
        <ellipse cx={LAND.x} cy={GROUND + 1} rx={34} ry={8} fill="#000" opacity={0.3} />
        <ellipse cx={LAND.x} cy={GROUND - 2} rx={32} ry={8} fill="url(#gb-brass)" />
        <ellipse cx={LAND.x} cy={GROUND - 3.5} rx={25} ry={5} fill="#7a561c" />

        {/* the ball that drops out, flies over and lands in the dish */}
        <g transform={`translate(${LAND.x} ${LAND.y})`}>
          <g className={`gb-hero ${hasNumber ? 'has-number' : ''}`}>
            <g className="gb-hero-ss">
              <g className="gb-hero-spin">
                <Ball r={BALL} fill={plan.colour} />
              </g>
            </g>
          </g>
          {BURST.map((b, i) => (
            <circle key={i} className="gb-burst" style={{ '--bx': b.bx, '--by': b.by } as CSSProperties} cx={0} cy={-4} r={1.8} fill="#ffd77a" />
          ))}
        </g>
      </svg>
    </div>
  )
}
