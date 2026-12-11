import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { hash } from '../../stage/noise'
import { FPS, STOP_MOTION, type Timeline } from '../../stage/timeline'

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * Cut-paper flame: a noisy teardrop split into three hard colour bands.
 * Hard edges (not soft glow) so it sits with the scrapbook look; only the core is bright enough to bloom.
 */
const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uHeat;
  varying vec2 vUv;

  float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2(1, 0)), u.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 3; i++) { v += a * vnoise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    float h = vUv.y;
    float x = vUv.x - 0.5;
    float t = uTime;

    // Noise rises through the flame and bends it more towards the tip.
    float n = fbm(vec2(x * 3.0 + uSeed, h * 2.6 - t * 2.2));
    float sway = (fbm(vec2(uSeed * 1.7, h * 1.5 - t * 1.3)) - 0.5) * 0.55 * h;
    x += sway;

    // Teardrop: round belly low down, long tongue on top.
    float width = 0.42 * sin(3.14159 * pow(clamp(h, 0.0, 1.0), 0.42)) * pow(1.0 - h, 0.75);
    float d = (width - abs(x)) / max(width, 1e-3);        // 1 at the centre line, 0 at the edge
    float i = d * (1.05 - h * 0.35) + (n - 0.5) * 0.55;  // ragged, cooler towards the top
    i *= uHeat;

    float aa = fwidth(i) * 1.2;
    float outer = smoothstep(0.02, 0.02 + aa, i);
    float mid = smoothstep(0.36, 0.36 + aa, i);
    float core = smoothstep(0.66, 0.66 + aa, i);
    if (outer < 0.01) discard;

    vec3 red = vec3(0.55, 0.07, 0.015);
    vec3 orange = vec3(0.95, 0.27, 0.025);
    vec3 yellow = vec3(1.15, 0.66, 0.1);
    vec3 col = mix(mix(red, orange, mid), yellow, core);
    gl_FragColor = vec4(col, outer * 0.95);
  }
`

/**
 * Where the flames stand. Nothing may pass through the pot, so there are two kinds:
 * - under the pot: short enough (even when roaring) to end inside the clay, below the chestnuts
 * - around the pot: outside its widest point, free to lick up the sides; low ones in front so
 *   they don't hide the pot
 */
const UNDER = 7
const AROUND = 9
const MAX_GROW = 1.3
const SPECS = [
  ...Array.from({ length: UNDER }, (_, i) => {
    const a = (i / UNDER) * Math.PI * 2 + hash(i, 31) * 0.5
    const r = 0.4 + hash(i, 32) * 0.5
    // pot floor is at 0.3, the painted heap at ~1.0: stay under that at full roar
    return { a, r, w: 0.55 + hash(i, 34) * 0.2, h: Math.min(0.5 + hash(i, 35) * 0.25, 0.92 / MAX_GROW) }
  }),
  ...Array.from({ length: AROUND }, (_, i) => {
    const a = (i / AROUND) * Math.PI * 2 + hash(i, 36) * 0.35 + 0.2
    const front = Math.max(0, Math.sin(a)) // 1 = straight at the camera
    return {
      a,
      r: 1.24 + hash(i, 37) * 0.14,
      w: 0.5 + hash(i, 38) * 0.2,
      h: THREE.MathUtils.lerp(0.8 + hash(i, 39) * 0.3, 0.42 + hash(i, 39) * 0.12, front),
    }
  }),
]

export function Flames({ tl }: { tl: RefObject<Timeline> }) {
  const group = useRef<THREE.Group>(null)

  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), [])
  const flames = useMemo(
    () =>
      SPECS.map((f, i) => {
        const material = new THREE.ShaderMaterial({
          vertexShader: vertex,
          fragmentShader: fragment,
          uniforms: { uTime: { value: 0 }, uSeed: { value: hash(i, 33) * 40 }, uHeat: { value: 1 } },
          transparent: true,
          depthWrite: false,
          toneMapped: false,
        })
        return { x: Math.cos(f.a) * f.r, z: Math.sin(f.a) * f.r, w: f.w, h: f.h, material }
      }),
    [],
  )

  const roar = useRef(0)
  useFrame(({ clock, camera }, dt) => {
    const t = tl.current
    // swell while the pan is being tossed, settle after — eased, not switched
    const target = (t.stage === 'shake' || t.stage === 'pop') && !t.still ? 1 : 0
    roar.current += (target - roar.current) * Math.min(1, dt * (target ? 5 : 2.5))
    const r = roar.current
    const time = t.still ? 0 : STOP_MOTION ? Math.floor(clock.elapsedTime * FPS) / FPS : clock.elapsedTime
    group.current?.children.forEach((m, i) => {
      const f = flames[i]
      // cylindrical billboard: always face the camera, stay upright
      m.rotation.y = Math.atan2(camera.position.x - f.x, camera.position.z - f.z)
      const grow = 1 + (MAX_GROW - 1) * r
      m.scale.set(f.w * grow, f.h * grow, 1)
      f.material.uniforms.uTime.value = time
      f.material.uniforms.uHeat.value = 1 + 0.15 * r
    })
  })

  return (
    <group ref={group}>
      {flames.map((f, i) => (
        <mesh key={i} geometry={geo} material={f.material} position={[f.x, 0, f.z]} renderOrder={1} />
      ))}
    </group>
  )
}
