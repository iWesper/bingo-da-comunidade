import { useEffect, useRef, type CSSProperties, type RefObject } from 'react'
import type { RevealStage } from '../game/useReveal'
import type { HeroPoint } from '../ui/heroPoint'
import { STOP_MOTION } from './timeline'
import { tossPlan } from './toss'
import './fallback.css'

/*
 * 2D roaster for "Modo leve" (weak laptops, no WebGL, or the 3D crashing).
 * Same scene and choreography as the 3D version, drawn as flat cut paper:
 * pot over the fire, holes glowing low down, the chestnut jumps out, lands and cracks.
 * Pure SVG + CSS (see fallback.css), no canvas, no filters. Kept free of three.js so it
 * stays in the small main bundle.
 */

/** Deterministic 0..1 so the "hand-cut" randomness is the same on every load. */
const rand = (i: number, salt: number) => {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return s - Math.floor(s)
}

const CX = 180 // pot centre
const GROUND = 228
const LAND = { x: 366, y: 230, s: 1.7 } // where the hero chestnut lands

// ---------- flames ----------
/** Teardrop with a round belly and a tip that leans: one cut-paper flame layer. */
function teardrop(w: number, h: number, lean: number) {
  const r = w / 2
  return [
    `M ${-r} 0`,
    `C ${-r} ${-h * 0.42}, ${lean * 0.45 - w * 0.12} ${-h * 0.72}, ${lean} ${-h}`,
    `C ${lean * 0.45 + w * 0.12} ${-h * 0.72}, ${r} ${-h * 0.42}, ${r} 0`,
    `C ${r} ${r * 0.75}, ${-r} ${r * 0.75}, ${-r} 0 Z`,
  ].join(' ')
}

interface FlameSpec {
  x: number
  w: number
  h: number
  seed: number
}

function Flame({ x, w, h, seed }: FlameSpec) {
  // Three hand-cut frames, cycled at 12fps by CSS.
  const frames = [0, 1, 2].map((f) => {
    const lean = (rand(seed, f + 1) - 0.5) * w * 0.9
    const hh = h * (0.82 + rand(seed, f + 7) * 0.3)
    return { lean, hh }
  })
  const delay = `${-rand(seed, 13) * 0.25}s`
  return (
    <g transform={`translate(${x} ${GROUND})`}>
      <g className="fb-flame">
        <g className="fb-sway" style={{ animationDelay: `${-rand(seed, 14) * 0.9}s` }}>
        {frames.map(({ lean, hh }, f) => (
          <g key={f} className="fb-frame" style={{ animationDelay: `calc(${delay} - ${f * 0.0833}s)` }}>
            <path d={teardrop(w, hh, lean)} fill="#b3301a" />
            <path d={teardrop(w * 0.68, hh * 0.72, lean * 0.7)} fill="#ef7a26" />
            <path d={teardrop(w * 0.36, hh * 0.44, lean * 0.4)} fill="#ffd166" />
          </g>
        ))}
        </g>
      </g>
    </g>
  )
}

const BACK_FLAMES: FlameSpec[] = [98, 126, 152, 178, 205, 232, 260].map((x, i) => ({
  x,
  w: 34 + rand(i, 2) * 12,
  h: 78 + rand(i, 3) * 26,
  seed: i,
}))
const FRONT_FLAMES: FlameSpec[] = [128, 168, 204, 238].map((x, i) => ({
  x,
  w: 22 + rand(i, 4) * 8,
  h: 30 + rand(i, 5) * 14,
  seed: i + 20,
}))

// ---------- pot ----------
// Clay chestnut roaster: holes in the bottom over the fire, side handle, and a wide open
// mouth so the heap of chestnuts inside reads from the back of the hall.
const RIM = { rx: 100, ry: 22, y: 100 }
const BODY = [
  `M ${CX - RIM.rx} ${RIM.y}`,
  `A ${RIM.rx} ${RIM.ry} 0 0 0 ${CX + RIM.rx} ${RIM.y}`,
  `C ${CX + 120} 128, ${CX + 116} 172, ${CX + 66} 200`,
  `Q ${CX} 224 ${CX - 66} 200`,
  `C ${CX - 116} 172, ${CX - 120} 128, ${CX - RIM.rx} ${RIM.y} Z`,
].join(' ')

/** Holes only round the base, over the embers: two foreshortened rows. */
const HOLES = [
  { y: 186, hw: 92, n: 9 },
  { y: 198, hw: 74, n: 7 },
].flatMap(({ y, hw, n }, row) =>
  Array.from({ length: n }, (_, k) => {
    const u = -0.84 + ((k + (row % 2) * 0.5) / (n - 0.5)) * 1.68
    const fore = Math.sqrt(Math.max(0, 1 - u * u))
    return { x: CX + u * hw, y: y + (1 - fore) * -4, rx: 0.8 + 3.4 * fore, ry: 2.6, i: row * 10 + k }
  }),
)

// ---------- chestnuts ----------
const NUT = 'M -17 -6 C -18 -20, -9 -29, -1 -30 L 0 -35 L 1 -30 C 9 -29, 18 -20, 17 -6 Q 0 2 -17 -6 Z'
const NUT_BASE = 'M -17 -6 Q 0 2 17 -6 Q 15 -0.5 0 1.5 Q -15 -0.5 -17 -6 Z'
const HALF_L = 'M 0 -2 Q -8.5 -2 -17 -6 C -18 -20, -9 -29, 0 -30 Z'
const HALF_R = 'M 0 -2 Q 8.5 -2 17 -6 C 18 -20, 9 -29, 0 -30 Z'
const BASE_L = 'M 0 -2 Q -8.5 -2 -17 -6 Q -15 -0.5 0 1.5 Z'
const BASE_R = 'M 0 -2 Q 8.5 -2 17 -6 Q 15 -0.5 0 1.5 Z'

function Nut() {
  return (
    <>
      <path d={NUT} fill="url(#fb-shell)" />
      <path d={NUT_BASE} fill="#d4ad78" />
      <ellipse cx={-7} cy={-21} rx={4} ry={7} fill="#fff" opacity={0.32} transform="rotate(25 -7 -21)" />
    </>
  )
}

/** A heap above the rim: back row higher, front row tucked behind the lip. */
const PILE = [
  { x: CX - 30, y: 80, r: -14, s: 1.05 },
  { x: CX + 4, y: 76, r: 6, s: 1.1 },
  { x: CX + 36, y: 81, r: 18, s: 1.05 },
  { x: CX - 62, y: 92, r: -22, s: 1 },
  { x: CX - 22, y: 95, r: 8, s: 1.1 },
  { x: CX + 16, y: 94, r: -6, s: 1.1 },
  { x: CX + 56, y: 93, r: 20, s: 1 },
  { x: CX - 80, y: 104, r: 14, s: 0.95 },
  { x: CX + 78, y: 104, r: -12, s: 0.95 },
]

const EMBERS = Array.from({ length: 36 }, (_, i) => ({
  x: CX - 140 + rand(i, 30) * 280,
  y: GROUND - 4 + rand(i, 31) * 12,
  r: 1.4 + rand(i, 32) * 2.2,
  fill: ['#ff9a3a', '#e0561c', '#ffc35a', '#9e2a10'][i % 4],
  delay: `${-rand(i, 33) * 1.5}s`,
}))

const SPARKS = Array.from({ length: 12 }, (_, i) => ({
  x: CX - 80 + rand(i, 40) * 160,
  y: 196 + rand(i, 41) * 20,
  dx: `${(rand(i, 42) - 0.5) * 60}px`,
  delay: `${-rand(i, 43) * 2.4}s`,
}))

const BURST = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2
  return { bx: `${Math.cos(a) * 34}px`, by: `${Math.sin(a) * 24 - 14}px` }
})

export function FallbackStage({
  stage,
  hasNumber,
  seed = 0,
  covered = false,
  heroPoint,
}: {
  stage: RevealStage
  hasNumber: boolean
  /** roll number: same per-roll variation as the 3D toss */
  seed?: number
  /** something covers the stage: pause the idle loops (the reveal itself keeps going) */
  covered?: boolean
  heroPoint?: RefObject<HeroPoint | null>
}) {
  const plan = tossPlan(seed, PILE.length)
  const amp = plan.tosses.reduce((a, k) => a + k.amp, 0) / plan.tosses.length
  const svg = useRef<SVGSVGElement>(null)
  // Tell the number tag where the opened chestnut is on screen.
  useEffect(() => {
    if (!heroPoint) return
    heroPoint.current = () => {
      const el = svg.current
      const m = el?.getScreenCTM()
      if (!el || !m) return null
      const pt = el.createSVGPoint()
      pt.x = LAND.x
      pt.y = LAND.y - 16 * LAND.s
      const out = pt.matrixTransform(m)
      return { x: out.x, y: out.y }
    }
    return () => {
      heroPoint.current = null
    }
  }, [heroPoint])
  return (
    <div
      className="fb absolute inset-0"
      data-stage={stage}
      data-covered={covered || undefined}
      data-motion={STOP_MOTION ? 'stop' : 'smooth'}
      data-toss={plan.tosses.length}
      data-had={seed > 1 ? 1 : 0}
      style={
        {
          '--tx': `${(Math.cos(plan.dir) * 7 * amp).toFixed(2)}px`,
          '--lift': `${(9 * amp).toFixed(2)}px`,
          '--tilt': `${((plan.tilt * 180) / Math.PI / 2.2).toFixed(2)}deg`,
          '--apex': (1 + plan.peakY * 0.8).toFixed(3),
          '--spin': plan.spinRate.toFixed(3),
        } as CSSProperties
      }
      aria-hidden
    >
      <svg ref={svg} viewBox="-12 44 440 206" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <linearGradient id="fb-clay" x1="0" x2="1">
            <stop offset="0" stopColor="#7c3518" />
            <stop offset="0.35" stopColor="#c0663a" />
            <stop offset="0.6" stopColor="#b35a30" />
            <stop offset="1" stopColor="#6a2b12" />
          </linearGradient>
          <linearGradient id="fb-soot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.45" stopColor="#2a1009" stopOpacity="0" />
            <stop offset="1" stopColor="#2a1009" stopOpacity="0.85" />
          </linearGradient>
          <radialGradient id="fb-mouth" cx="0.5" cy="0.6" r="0.6">
            {/* the shaded heap under the chestnuts on top: full of chestnuts, not a glowing hole */}
            <stop offset="0" stopColor="#5a2511" />
            <stop offset="0.6" stopColor="#3b170b" />
            <stop offset="1" stopColor="#210c05" />
          </radialGradient>
          <radialGradient id="fb-shell" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#9a4a22" />
            <stop offset="0.6" stopColor="#5e2612" />
            <stop offset="1" stopColor="#3b160a" />
          </radialGradient>
          <radialGradient id="fb-flesh" cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#ffd88a" />
            <stop offset="1" stopColor="#d99a3c" />
          </radialGradient>
          <radialGradient id="fb-hole-glow">
            <stop offset="0" stopColor="#ffd27a" />
            <stop offset="0.5" stopColor="#ff7a26" stopOpacity="0.8" />
            <stop offset="1" stopColor="#ff7a26" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="fb-ground">
            <stop offset="0" stopColor="#ff7a26" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ff7a26" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* firelight on the ground */}
        <ellipse cx={CX} cy={GROUND} rx={175} ry={30} fill="url(#fb-ground)" />

        {/* flames behind the pot */}
        {BACK_FLAMES.map((f) => (
          <Flame key={f.seed} {...f} />
        ))}

        <g className="fb-pot">
          {/* hollow clay handle */}
          <path d={`M ${CX - 104} 118 L ${CX - 166} 92 Q ${CX - 175} 96 ${CX - 171} 106 L ${CX - 108} 138 Z`} fill="#8e4122" />
          <path d={`M ${CX - 108} 132 L ${CX - 171} 104 Q ${CX - 171} 106 ${CX - 108} 138 Z`} fill="#5c2410" />
          <ellipse cx={CX - 169} cy={99} rx={4.5} ry={7.5} transform={`rotate(24 ${CX - 169} 99)`} fill="#2a0f07" />

          {/* paper-cut drop shadow, then the pot */}
          <path d={BODY} fill="#000" opacity={0.3} transform="translate(4 5)" />
          <ellipse cx={CX} cy={RIM.y} rx={RIM.rx} ry={RIM.ry} fill="#cf7646" />
          <ellipse cx={CX} cy={RIM.y + 1} rx={RIM.rx - 11} ry={RIM.ry - 6} fill="url(#fb-mouth)" />

          {PILE.map((n, i) => (
            <g key={i} transform={`translate(${n.x} ${n.y + 6}) rotate(${n.r}) scale(${n.s})`}>
              <g
                className="fb-pile-nut"
                style={
                  {
                    '--lag': `${plan.lag[i].toFixed(3)}s`,
                    '--h': plan.height[i].toFixed(2),
                    '--r': `${(plan.spin[i] * 14).toFixed(1)}deg`,
                  } as CSSProperties
                }
              >
                <Nut />
              </g>
            </g>
          ))}

          <path d={BODY} fill="url(#fb-clay)" />
          <path d={BODY} fill="url(#fb-soot)" />
          {/* lip highlight along the front edge */}
          <path
            d={`M ${CX - RIM.rx + 2} ${RIM.y + 1} A ${RIM.rx - 2} ${RIM.ry - 1} 0 0 0 ${CX + RIM.rx - 2} ${RIM.y + 1}`}
            fill="none"
            stroke="#e8955f"
            strokeWidth={2.4}
            opacity={0.85}
          />
          {/* light catching the belly */}
          <ellipse cx={CX - 52} cy={150} rx={20} ry={30} fill="#fff" opacity={0.07} transform={`rotate(18 ${CX - 52} 150)`} />

          {/* holes in the bottom, the fire showing through */}
          {HOLES.map((h) => (
            <g key={h.i}>
              <ellipse cx={h.x} cy={h.y} rx={h.rx} ry={h.ry} fill="#160603" />
              <ellipse
                className="fb-hole-glow"
                style={{ animationDelay: `${-rand(h.i, 60) * 0.75}s` }}
                cx={h.x}
                cy={h.y + 0.3}
                rx={h.rx * 0.8}
                ry={h.ry * 0.8}
                fill="url(#fb-hole-glow)"
              />
            </g>
          ))}
        </g>

        {/* small flames licking the front of the pot */}
        {FRONT_FLAMES.map((f) => (
          <Flame key={f.seed} {...f} />
        ))}

        {/* embers */}
        {EMBERS.map((e, i) => (
          <circle key={i} className="fb-ember" style={{ animationDelay: e.delay }} cx={e.x} cy={e.y} r={e.r} fill={e.fill} />
        ))}

        {/* sparks rising */}
        {SPARKS.map((s, i) => (
          <circle
            key={i}
            className="fb-spark"
            style={{ '--dx': s.dx, animationDelay: s.delay } as CSSProperties}
            cx={s.x}
            cy={s.y}
            r={1.6}
            fill="#ffcf6a"
          />
        ))}

        {/* the chestnut that jumps out, lands on the right and cracks open */}
        <g transform={`translate(${LAND.x} ${LAND.y}) scale(${LAND.s})`}>
          {/* three layers so each principle stays clean: travel → squash/stretch → spin */}
          <g className={`fb-hero ${hasNumber ? 'has-number' : ''}`}>
          <g className="fb-hero-ss">
          <g className="fb-hero-spin">
            {stage !== 'pop' && <ellipse cx={0} cy={1} rx={20} ry={3.5} fill="#000" opacity={0.35} />}
            {/* roasted flesh, revealed when the shell opens */}
            <path d="M -12 -2 C -14 -15, -7 -27, 0 -27 C 7 -27, 14 -15, 12 -2 Q 0 2 -12 -2 Z" fill="url(#fb-flesh)" />
            <path d="M -5 -22 Q -1 -14 -4 -5 M 4 -20 Q 7 -12 3 -4" stroke="#b07a2c" strokeWidth={0.9} fill="none" opacity={0.7} />
            <g className="fb-half-l">
              <path d={HALF_L} fill="url(#fb-shell)" />
              <path d={BASE_L} fill="#d4ad78" />
              <ellipse cx={-8} cy={-21} rx={3.5} ry={6.5} fill="#fff" opacity={0.2} transform="rotate(25 -8 -21)" />
            </g>
            <g className="fb-half-r">
              <path d={HALF_R} fill="url(#fb-shell)" />
              <path d={BASE_R} fill="#d4ad78" />
            </g>
            {/* the little tip only exists on the whole nut; it breaks off when the shell splits */}
            <path className="fb-tip" d="M -2 -29.4 L 0 -35 L 2 -29.4 Z" fill="#5e2612" />
            {BURST.map((b, i) => (
              <circle
                key={i}
                className="fb-burst"
                style={{ '--bx': b.bx, '--by': b.by } as CSSProperties}
                cx={0}
                cy={-16}
                r={1.6}
                fill="#ffd166"
              />
            ))}
          </g>
          </g>
          </g>
        </g>
      </svg>
    </div>
  )
}
