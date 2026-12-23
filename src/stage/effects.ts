import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

/*
 * Light and shadow that sit on top of the scene. The canvas is see-through, so each of these
 * says how much light it adds (rgb) separately from how much of the page it hides (alpha):
 * a glow hides nothing, a shadow adds nothing. They stand in for a full-screen bloom pass,
 * which cost more than drawing the whole scene.
 */

/** Settings for a see-through layer whose colour is already multiplied by its alpha. */
export const LAYER = { transparent: true, depthWrite: false, toneMapped: false, premultipliedAlpha: true, blending: THREE.NormalBlending } as const

/** Breaks up the bands a smooth dark gradient shows on a projector. */
export const DITHER = /* glsl */ `
  float dither() { return (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 160.0; }
`

const flat = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`
/** Always turned to the camera, whatever it's attached to. */
const facing = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 at = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    at.xy += position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
    gl_Position = projectionMatrix * at;
  }
`

/** One quad for every glow and shadow. */
export const plane = new THREE.PlaneGeometry(1, 1)

export type EffectMaterial = THREE.ShaderMaterial & { uniforms: { uStrength: THREE.IUniform<number> } }

/** A soft round light. Change `uStrength` to make it breathe or flash. */
export function glowMaterial(colour: [number, number, number], strength = 1): EffectMaterial {
  return new THREE.ShaderMaterial({
    ...LAYER,
    vertexShader: facing,
    fragmentShader: /* glsl */ `
      uniform vec3 uColour;
      uniform float uStrength;
      varying vec2 vUv;
      ${DITHER}
      void main() {
        float d = 1.0 - min(length(vUv - 0.5) * 2.0, 1.0);
        float g = (d * d * 0.55 + pow(d, 6.0) * 0.6) * uStrength;
        if (g < 0.004) discard;
        gl_FragColor = vec4(uColour * g + dither(), 0.0);
      }`,
    // written straight to the screen: these are the colour's red, green and blue as seen
    uniforms: { uColour: { value: new THREE.Color(...colour) }, uStrength: { value: strength } },
  }) as unknown as EffectMaterial
}

/** A soft round shadow lying on the ground. */
export function shadowMaterial(strength = 0.6, softness = 1): EffectMaterial {
  return new THREE.ShaderMaterial({
    ...LAYER,
    vertexShader: flat,
    fragmentShader: /* glsl */ `
      uniform float uStrength;
      uniform float uSoftness;
      varying vec2 vUv;
      ${DITHER}
      void main() {
        float d = 1.0 - min(length(vUv - 0.5) * 2.0, 1.0);
        float a = smoothstep(0.0, uSoftness, d) * uStrength;
        if (a < 0.004) discard;
        gl_FragColor = vec4(0.0, 0.0, 0.0, a + dither());
      }`,
    uniforms: { uStrength: { value: strength }, uSoftness: { value: softness } },
  }) as unknown as EffectMaterial
}

/** Seconds a landing's sparks last. */
export const BURST = 0.75
const SPARKS = 26

const burstVertex = /* glsl */ `
  uniform float uT;
  uniform vec2 uAspect;
  attribute vec4 seed;
  varying vec2 vUv;
  varying float vFade;
  vec3 at(float t) {
    float a = seed.x * 6.2832;
    float out_ = (0.7 + seed.y * 1.1) * (1.0 - exp(-t * 3.2)) / 1.6;
    return vec3(cos(a) * out_, (1.1 + seed.z * 1.9) * t - 3.4 * t * t, sin(a) * out_);
  }
  void main() {
    vUv = uv * 2.0 - 1.0;
    float t = uT * ${BURST.toFixed(2)} * (0.65 + seed.w * 0.35);
    vFade = uT < 0.0 || uT >= 1.0 ? 0.0 : pow(1.0 - uT, 1.3);
    // a short streak along the way it flies
    vec4 a = projectionMatrix * modelViewMatrix * vec4(at(t), 1.0);
    vec4 b = projectionMatrix * modelViewMatrix * vec4(at(max(t - 0.035, 0.0)), 1.0);
    vec2 dir = (a.xy / a.w - b.xy / b.w) * uAspect;
    float len = length(dir);
    dir = len > 1e-4 ? dir / len : vec2(0.0, 1.0);
    float size = (0.012 + seed.w * 0.014) * (0.4 + vFade);
    vec2 off = dir * position.y * 2.0 * (size + len * 0.9) + vec2(-dir.y, dir.x) * position.x * 2.0 * size;
    gl_Position = vFade > 0.0 ? a + vec4(off / uAspect * a.w, 0.0, 0.0) : vec4(2.0, 2.0, 2.0, 1.0);
  }
`

/**
 * Sparks thrown up by a landing. The graphics card works out every spark from one number:
 * `uT`, from 0 (it lands) to 1 (they're out). Anything outside that hides them.
 */
export function useBurst(colour: [number, number, number]) {
  const burst = useMemo(() => {
    const geometry = new THREE.InstancedBufferGeometry()
    geometry.index = plane.index
    geometry.setAttribute('position', plane.attributes.position)
    geometry.setAttribute('uv', plane.attributes.uv)
    const seeds = new Float32Array(SPARKS * 4)
    // spread evenly round the circle, then scattered; the same every time, turned per draw by the theme
    for (let i = 0; i < SPARKS; i++) seeds.set([(i + 0.5 * ((i * 7) % 3)) / SPARKS, (i * 0.618) % 1, (i * 0.381 + 0.2) % 1, (i * 0.754) % 1], i * 4)
    geometry.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds, 4))
    geometry.instanceCount = SPARKS
    const material = new THREE.ShaderMaterial({
      ...LAYER,
      vertexShader: burstVertex,
      fragmentShader: /* glsl */ `
        uniform vec3 uColour;
        varying vec2 vUv;
        varying float vFade;
        void main() {
          float d = 1.0 - min(length(vUv), 1.0);
          float core = smoothstep(0.35, 0.8, d);
          gl_FragColor = vec4((uColour * d * d * 0.9 + core) * vFade, core * vFade * 0.6);
        }`,
      uniforms: { uT: { value: -1 }, uColour: { value: new THREE.Color(...colour) }, uAspect: { value: new THREE.Vector2(1.6, 1) } },
    })
    return { geometry, material }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a theme's sparks keep their colour
  }, [])
  useEffect(() => () => {
    burst.geometry.dispose()
    burst.material.dispose()
  }, [burst])
  return burst
}
