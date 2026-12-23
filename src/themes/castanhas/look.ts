import type * as THREE from 'three'
import { bake, bakeNoise } from '../../stage/bake'
import { DITHER } from '../../stage/effects'
import { LIP } from './geometry'

/** Outdoors at night, by the fire: one warm lamp up on the left, firelight from below, the dark all round. */
export const ROOM = /* glsl */ `
  float lamp(vec3 d, vec3 to, float size, float soft) { return smoothstep(size + soft, size, acos(clamp(dot(d, normalize(to)), -1.0, 1.0))); }
  vec3 room(vec3 d) {
    vec3 c = mix(vec3(0.42, 0.15, 0.045), vec3(0.17, 0.125, 0.10), smoothstep(-0.5, 0.15, d.y));
    c = mix(c, vec3(0.36, 0.29, 0.23), smoothstep(0.1, 0.9, d.y));
    c += vec3(6.8, 5.3, 3.7) * lamp(d, vec3(-0.55, 0.62, 0.56), 0.32, 0.12);
    c += vec3(2.6, 1.15, 0.42) * lamp(d, vec3(0.95, 0.2, -0.25), 0.3, 0.3);
    c += vec3(1.6, 1.3, 1.0) * lamp(d, vec3(0.1, 0.8, -0.6), 0.3, 0.25);
    return c;
  }
`

const f = (n: number) => n.toFixed(4)

/** How the fire breathes, for anything lit through a gap: 0.7 to 1.3, different for each `id`. */
const FLICKER = /* glsl */ `
  float breathe(float id) { return 1.0 + 0.3 * sin(uTime * 5.1 + id * 40.0) * sin(uTime * 3.3 + id * 17.0); }
`

/**
 * The outside of the pot, unrolled: across is once round it, up is its height (0 to 1). Red
 * clay thrown on a wheel, with faint rings, specks of grit, soot climbing from the fire, and a
 * band of honey glaze run over the lip and dripping down. The alpha says what the material does
 * there: up to 0.42 is how glossy it is, above a half it's a hole with the fire behind it.
 */
const paintClay = (gl: THREE.WebGLRenderer, noise: THREE.Texture) =>
  bake(
    gl,
    /* glsl */ `
    void paint(vec2 uv, inout vec4 o) {
      float u = uv.x, y = uv.y;
      vec4 n1 = texture2D(uNoise, vec2(u * 3.0, y * 0.7));
      vec4 n2 = texture2D(uNoise, vec2(u * 11.0, y * 3.1 + 0.3));
      float grit = texture2D(uNoise, vec2(u * 40.0, y * 11.0)).b;

      vec3 clay = mix(vec3(0.37, 0.130, 0.060), vec3(0.56, 0.235, 0.120), n1.r * 1.25 - 0.15);
      clay *= 0.80 + 0.40 * n2.g;
      clay *= 1.0 + 0.055 * sin(y * 118.0 + n1.g * 9.0);
      clay = mix(clay, vec3(0.75, 0.52, 0.34), smoothstep(0.055, 0.02, grit) * 0.35);

      // soot, thickest where the flames lick
      float soot = smoothstep(0.66, 0.0, y + (n1.g - 0.5) * 0.55);
      clay = mix(clay, vec3(0.030, 0.017, 0.012), soot * 0.88);

      // glaze over the lip, run down a little further here and there
      float runs = texture2D(uNoise, vec2(u * 5.0, 0.13)).r;
      float edge = 0.80 - 0.30 * pow(max(runs - 0.38, 0.0) * 2.2, 1.6);
      float glaze = smoothstep(edge - 0.008, edge + 0.008, y);
      vec3 honey = mix(vec3(0.16, 0.042, 0.012), vec3(0.36, 0.125, 0.030), n2.r);
      vec3 col = mix(clay, honey, glaze * 0.88);
      // its own thickness at the bottom edge of a drip
      col *= 1.0 - 0.35 * smoothstep(0.03, 0.0, abs(y - edge));
      float gloss = glaze * 0.95 + (1.0 - soot) * 0.05;

      // two rows of holes low on the belly, over the embers
      float fire = 0.0;
      for (int row = 0; row < 2; row++) {
        float count = 22.0, h = row == 0 ? 0.30 : 0.155;
        float k = u * count + float(row) * 0.5;
        float id = mod(floor(k), count) + float(row) * 31.0;
        vec2 d = vec2((fract(k) - 0.5) / count * 6.2832 * (row == 0 ? 1.1 : 1.01), (y - h) * 1.12);
        float r = length(d) / (0.047 + 0.006 * sin(id * 5.0));
        float hole = smoothstep(1.06, 0.94, r);
        col = mix(col * mix(0.35, 1.0, smoothstep(1.0, 1.35, r)), vec3(0.02, 0.006, 0.003), hole);
        gloss *= 1.0 - smoothstep(1.4, 1.1, r);
        // the wall's thickness, lit on the lower side; past it, the fire
        fire = max(fire, hole * (0.25 + 0.75 * smoothstep(0.92, 0.55, length(d + vec2(0.0, 0.011)) / 0.047)));
      }
      o = vec4(col, fire > 0.0 ? 0.5 + 0.5 * fire : gloss * 0.42);
    }`,
    { width: 2048, height: 512, repeat: true, noise, anisotropy: 2 },
  )

/**
 * A chestnut's shell, unrolled: across is round it (twice: whole, then with the cut made
 * before roasting, so it doesn't burst), up is from its pale base to its tip. Polished
 * mahogany, streaked from tip to base, scorched on one side. The alpha is how glossy it is.
 */
const paintShell = (gl: THREE.WebGLRenderer, noise: THREE.Texture) =>
  bake(
    gl,
    /* glsl */ `
    void paint(vec2 uv, inout vec4 o) {
      float u = fract(uv.x * 2.0), y = uv.y * 1.7 - 0.6;
      bool cut = uv.x > 0.5;
      vec4 n = texture2D(uNoise, vec2(u * 2.0, y * 0.22 + 0.42));
      float streak = texture2D(uNoise, vec2(u * 12.0, y * 0.10)).g;
      vec3 c = mix(vec3(0.095, 0.022, 0.009), vec3(0.32, 0.098, 0.030), smoothstep(0.25, 0.75, streak) * 0.75 + (n.r - 0.5) * 0.5);
      c = mix(c, vec3(0.035, 0.012, 0.007), smoothstep(0.62, 0.95, y) * 0.7);
      c *= 1.0 - 0.55 * smoothstep(0.52, 0.72, n.g);
      float base = smoothstep(-0.345, -0.375, y + (n.r - 0.5) * 0.05);
      c = mix(c, vec3(0.40, 0.27, 0.155) * (0.72 + 0.5 * n.g), base);
      float gloss = mix(1.0, 0.05, base) * (0.75 + 0.35 * n.g);
      if (cut && u < 0.5) {
        // across the round side: the shell curls back from the flesh
        float x = -cos(u * 6.2832) * sqrt(max(1.0 - y * y, 0.0)) * 1.1;
        float w = 0.085 * (1.0 - pow(abs(x) / 0.62, 2.0));
        float d = abs(y - 0.16 - 0.10 * x + 0.12 * x * x);
        float open = smoothstep(w, w * 0.72, d) * step(abs(x), 0.62);
        float lip = smoothstep(w * 1.9, w, d) * step(abs(x), 0.70);
        c = mix(c, vec3(0.30, 0.13, 0.05), lip * 0.6 * (1.0 - open));
        c = mix(c, mix(vec3(0.62, 0.35, 0.10), vec3(0.85, 0.60, 0.25), 1.0 - d / max(w, 0.001)), open);
        gloss *= 1.0 - open * 0.8;
      }
      o = vec4(c, clamp(gloss, 0.0, 1.0));
    }`,
    { width: 1024, height: 256, repeat: true, noise },
  )

/**
 * The ember bed from above, as four separate things: r is the ash and char, g how hot each bit
 * gets at most, b each coal's own beat, a where there are coals at all. The heat is put
 * together live, so every coal glows and fades at its own pace.
 */
const paintEmbers = (gl: THREE.WebGLRenderer, noise: THREE.Texture) =>
  bake(
    gl,
    /* glsl */ `
    void paint(vec2 uv, inout vec4 o) {
      vec2 p = (uv - 0.5) * 2.0;
      vec4 big = texture2D(uNoise, p * 0.42 + 0.17);
      vec4 n = texture2D(uNoise, p * 2.6 + (big.rg - 0.5) * 0.7);
      vec4 fine = texture2D(uNoise, p * 4.7 + n.a);
      // thick under the pot, a few strays further out
      float reach = 1.0 - smoothstep(0.38, 0.82, length(p) + (big.r - 0.5) * 0.5 + (n.a - 0.5) * 0.18);
      float body = smoothstep(0.02, 0.55, n.b + (fine.r - 0.5) * 0.35); // round, with dark gaps
      o = vec4(body * fine.g * reach, reach * (0.35 + 0.95 * n.a) * (body * (0.35 + 0.95 * fine.r) + (1.0 - body) * 0.32) * 0.7, n.a, reach);
    }`,
    { width: 1024, colour: false, noise },
  )

/** How many tongues of flame stand round the pot. */
const TONGUES = 17

/** The tongues, standing still: how deep inside the flame each point is. The live fire bends and stretches them. */
const paintTongues = (gl: THREE.WebGLRenderer) =>
  bake(
    gl,
    /* glsl */ `
    float pick(float n) { return hash(vec2(n * 1.31 + 0.7, 9.1)); }
    void paint(vec2 uv, inout vec4 o) {
      float x = uv.x * ${TONGUES.toFixed(1)}, h = uv.y, i = 0.0;
      for (float k = -1.0; k <= 1.0; k++) {
        float cell = floor(x) + k, id = mod(cell, ${TONGUES.toFixed(1)});
        float y = h / (0.46 + 0.52 * pick(id));
        if (y >= 1.0) continue;
        float wide = (0.62 + 0.42 * pick(id + 27.0)) * pow(1.0 - y, 0.75) * (0.62 + 0.38 * smoothstep(0.0, 0.3, y));
        float off = x - cell - 0.5 - (pick(id + 55.0) - 0.5) * 0.5;
        i += max(1.0 - abs(off) / wide, 0.0) * (1.0 - 0.35 * y);
      }
      o = vec4(vec3(i * 0.5), 1.0);
    }`,
    { width: 1024, height: 256, repeat: true, colour: false },
  )

/** Everything painted once, while the scene loads. */
export function paintAll(gl: THREE.WebGLRenderer) {
  const noise = bakeNoise(gl)
  return { noise, clay: paintClay(gl, noise), shell: paintShell(gl, noise), embers: paintEmbers(gl, noise), tongues: paintTongues(gl) }
}
export type Paintings = ReturnType<typeof paintAll>

/** The pot and its handle. */
export const CLAY = /* glsl */ `
  uniform sampler2D uClay;
  ${FLICKER}
  void paint(inout Surface s) {
    float y = vLocal.y;
    vec2 at = vec2(vUv.x, y);
    s.heat = 1.25;
    if (vUv.x < -0.5) { // the handle: a plain bit of the same clay (not < 0: at the seam, antialiasing can land a hair below it)
      at = vec2(vUv.x * 0.2, 0.50 + 0.16 * vUv.y);
      s.heat = 0.35;
    } else if (vUv.y > ${f(LIP)}) { // inside: glazed all over, dark further down
      at.y = 0.97;
      s.shade = smoothstep(0.55, 0.93, y) * 0.85 + 0.08;
      s.heat = 0.0;
    }
    vec4 c = texture2D(uClay, at);
    float fire = max(c.a - 0.5, 0.0) * 2.0;
    s.colour = c.rgb;
    s.gloss = fire > 0.0 ? 0.0 : c.a / 0.42;
    if (fire > 0.0) s.glow = fire * mix(vec3(0.42, 0.07, 0.01), vec3(1.4, 0.34, 0.04), fire) * breathe(floor(vUv.x * 22.0) * 0.13) * (0.45 + uFire.w * 0.25);
  }
`

/** A chestnut in the heap: darker the deeper it sits, warm from the pot below. */
export const NUT = /* glsl */ `
  uniform sampler2D uShell;
  void paint(inout Surface s) {
    float id = vTint.r;
    vec4 c = texture2D(uShell, vec2((vUv.x + step(0.3, fract(id * 13.7))) * 0.5, (vLocal.y + 0.6) / 1.7));
    s.colour = c.rgb * mix(0.62, 1.18, fract(id * 7.31));
    s.gloss = c.a * 1.1;
    float up = normalize(vNormalW).y;
    s.shade = mix(0.30, 1.0, smoothstep(-0.55, 0.55, up)) * mix(0.35, 1.0, vTint.g);
    s.glow = s.colour * vec3(1.3, 0.40, 0.10) * smoothstep(0.1, -0.9, up) * (0.5 + 0.12 * uFire.w);
  }
`

/** The one that jumps out: the same shell, with a papery lining on the inside. */
export const HERO_SHELL = /* glsl */ `
  uniform sampler2D uShell;
  void paint(inout Surface s) {
    if (gl_FrontFacing) {
      vec4 c = texture2D(uShell, vec2(vUv.x * 0.25, (vLocal.y + 0.6) / 1.7));
      s.colour = c.rgb * 1.05;
      s.gloss = c.a * 1.1;
      s.heat = 0.5;
    } else {
      vec4 n = texture2D(uNoise, vLocal.xy * 0.9);
      s.colour = mix(vec3(0.42, 0.21, 0.085), vec3(0.66, 0.42, 0.21), n.r) * (0.8 + 0.3 * texture2D(uNoise, vec2(vLocal.x * 4.0, vLocal.y * 0.6)).g);
      s.shade = mix(0.42, 1.0, smoothstep(-0.4, 0.7, vLocal.y));
      s.heat = 0.35;
    }
  }
`

export const FLESH = /* glsl */ `
  void paint(inout Surface s) {
    float n = texture2D(uNoise, vLocal.xy * 1.3 + vLocal.z).r;
    // paler on the ridges, toasted in the folds
    float ridge = smoothstep(0.52, 0.66, length(vLocal * vec3(1.0, 1.136, 1.515)));
    s.colour = mix(vec3(0.40, 0.17, 0.035), vec3(0.68, 0.43, 0.15), ridge * 0.8 + (n - 0.5) * 0.7);
    s.colour = mix(s.colour, vec3(0.30, 0.12, 0.03), smoothstep(0.60, 0.72, texture2D(uNoise, vLocal.zy * 0.9 + 0.4).g) * 0.6);
    s.gloss = 0.35;
    s.shade = mix(0.55, 1.1, smoothstep(-0.5, 0.4, vLocal.y));
    s.glow = s.colour * vec3(0.16, 0.07, 0.02);
    s.heat = 0.4;
  }
`

/** Charcoal: grey ash where it has burnt out, black where it hasn't, and the heat in its cracks. */
export const COAL = /* glsl */ `
  ${FLICKER}
  void paint(inout Surface s) {
    float id = vTint.r, hot = vTint.g;
    vec3 p = vLocal * 0.23 + id;
    vec4 n = texture2D(uNoise, p.xy + p.z * 0.6);
    float up = normalize(vNormalW).y;
    // ash settles on top, in patches
    s.colour = mix(vec3(0.016, 0.012, 0.011), vec3(0.17, 0.135, 0.115), smoothstep(0.15, 0.95, up) * smoothstep(0.42, 0.68, n.r));
    // glowing from below and from inside
    float ember = smoothstep(0.75, -0.55, up + (n.g - 0.5) * 1.5) * hot + smoothstep(0.10, 0.0, n.b) * hot * 0.8;
    s.glow = mix(vec3(0.42, 0.035, 0.004), vec3(1.9, 0.52, 0.06), ember * n.g * 1.5) * ember * breathe(id + n.a);
    s.shade = mix(0.4, 1.0, smoothstep(0.0, 0.08, vWorld.y));
    s.heat = 0.35;
  }
`

/** Firewood: bark at the outer end, charred and glowing where it reaches the fire. uv.y runs along it. */
export const LOG = /* glsl */ `
  ${FLICKER}
  void paint(inout Surface s) {
    float id = vTint.r;
    bool sawn = abs(vLocal.y) > 0.499;
    float in_ = smoothstep(1.42, 0.98, length(vWorld.xz));
    vec4 n = texture2D(uNoise, vec2(vUv.x * 3.0 + id, vUv.y * 0.55 + id));
    float ridge = texture2D(uNoise, vec2(vUv.x * 4.0 + id, vUv.y * 0.45)).g;
    s.colour = mix(vec3(0.050, 0.026, 0.014), vec3(0.27, 0.155, 0.085), smoothstep(0.35, 0.7, ridge) * (0.4 + 0.6 * n.r));
    if (sawn) {
      float r = length(vLocal.xz);
      s.colour = mix(vec3(0.34, 0.19, 0.085), vec3(0.50, 0.31, 0.15), 0.5 + 0.5 * sin(r * 46.0 + n.r * 4.0)) * smoothstep(1.03, 0.82, r);
    }
    s.colour = mix(s.colour, vec3(0.016, 0.011, 0.010), in_ * 0.95);
    s.shade = mix(0.35, 1.0, smoothstep(0.0, 0.16, vWorld.y));
    s.heat = 1.0 - in_ * 0.6;
    float crack = smoothstep(0.09, 0.0, n.b);
    s.glow = vec3(1.5, 0.28, 0.025) * (crack + smoothstep(0.55, 0.8, n.g) * 0.6) * in_ * breathe(id + n.a);
  }
`

/* What follows is light rather than things: written straight to the screen, brighter than the page behind it. */

export const EFFECT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`

/** The ember bed, and the light it throws on the ground around it. */
export const EMBERS = /* glsl */ `
  uniform sampler2D uEmbers;
  uniform float uTime;
  uniform float uRoar;
  varying vec2 vUv;
  ${DITHER}
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = dot(p, p);
    if (d > 1.0) discard;
    vec4 e = texture2D(uEmbers, vUv);
    // each coal's own beat, and a slow draught wandering across them all
    float beat = 0.85 + 0.3 * sin(uTime * 1.9 + e.b * 40.0) + 0.35 * sin(p.x * 5.0 + uTime * 0.9) * sin(p.y * 6.0 - uTime * 0.7);
    float heat = e.g * 1.43 * beat * (1.0 + 0.4 * uRoar);
    vec3 col = mix(vec3(0.020, 0.012, 0.010), vec3(0.13, 0.085, 0.070), e.r) * e.a;
    col += vec3(0.66, 0.095, 0.015) * smoothstep(0.05, 0.55, heat);
    col += vec3(0.38, 0.33, 0.06) * smoothstep(0.5, 0.95, heat);
    float spill = (1.0 - d) * (1.0 - d);
    col += vec3(0.46, 0.125, 0.032) * spill * (0.9 + 0.35 * uRoar) * (1.0 - e.a * 0.8);
    gl_FragColor = vec4(col + dither(), e.a * 0.94);
  }
`

/**
 * One fire, all the way round the pot: a curtain of flame on a ring, low in front so the pot
 * shows, tall behind it. uv.x goes round; the height is worked out here so it can roar.
 */
export const FLAME_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uRoar;
  varying vec2 vUv;
  varying float vTall;
  void main() {
    vec3 p = position;
    // straight behind the pot only the tips show: don't draw what it hides
    float hidden = p.z < 0.0 ? 0.52 * smoothstep(1.05, 0.72, abs(p.x)) : 0.0;
    vUv = vec2(uv.x, mix(hidden, 1.0, uv.y));
    float a = uv.x * 6.2832;
    float front = 0.5 + 0.5 * normalize(p.xz).y; // 1 = nearest the audience
    vTall = mix(1.75, 0.92, smoothstep(0.15, 0.8, front)) * (1.0 + 0.28 * uRoar);
    vTall *= 1.0 + 0.16 * sin(a * 3.0 + uTime * 1.7) + 0.09 * sin(a * 7.0 - uTime * 2.3);
    // spreads over the coals at the foot, drawn in and up along the pot
    p.xz *= 1.10 - 0.13 * smoothstep(0.0, 0.5, vUv.y) + 0.03 * sin(a * 5.0 + uTime * 3.1 + vUv.y * 4.0) * vUv.y;
    p.y = vUv.y * vTall;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
export const FLAME = /* glsl */ `
  uniform sampler2D uNoise;
  uniform sampler2D uTongues;
  uniform float uTime;
  varying vec2 vUv;
  varying float vTall;
  void main() {
    float h = vUv.y;
    // noise climbing through the flame bends the tongues, more towards the tips
    vec2 n = texture2D(uNoise, vec2(vUv.x * 4.0, h * vTall * 0.50 - uTime * 0.44)).rg - 0.5;
    float a_ = vUv.x * 6.2832;
    float x = vUv.x + (n.r * 3.4 + n.g * 1.2) * h / ${TONGUES.toFixed(1)};
    float beat = 0.96 + 0.10 * sin(uTime * 3.1 + a_ * 6.0) + 0.06 * sin(uTime * 4.7 - a_ * 11.0);
    float i = texture2D(uTongues, vec2(x, min(h / beat + 0.004, 0.99))).r;
    if (i < 0.01) discard;
    i = i * 2.3 + n.g * 1.5 * (0.12 + h * 0.7) + n.r * 0.3;
    // it lifts off the coals rather than starting at a line on the ground
    i -= (1.0 - smoothstep(0.0, 0.17, h + n.g * 0.14)) * 0.8;
    float a = smoothstep(0.06, 0.28, i);
    if (a < 0.01) discard;
    // from deep red at the edge to pale gold at the heart, in soft steps like cut paper
    vec3 c = mix(vec3(0.62, 0.075, 0.015), vec3(0.96, 0.32, 0.045), smoothstep(0.20, 0.38, i));
    c = mix(c, vec3(1.0, 0.70, 0.18), smoothstep(0.46, 0.62, i));
    c = mix(c, vec3(1.0, 0.92, 0.60), smoothstep(0.85, 1.2, i) * 0.85);
    float thin = a * mix(0.5, 0.94, smoothstep(0.2, 0.6, i)) * smoothstep(1.0, 0.7, h);
    gl_FragColor = vec4(c * thin, thin * 0.7);
  }
`

/** Sparks carried up by the heat: small streaks that swirl, cool from gold to red, and go out. */
export const RISING_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uRoar;
  attribute vec4 seed;
  varying vec2 vUv;
  varying float vHeat;
  void main() {
    vUv = uv * 2.0 - 1.0;
    float life = fract(uTime * (0.16 + seed.y * 0.20) + seed.z);
    float a = seed.x * 6.2832 + sin(life * 6.0 + seed.w * 20.0) * 0.12;
    float r = 1.22 + seed.w * 0.30 + life * 0.25; // outside the pot's belly, never through it
    vec3 p = vec3(cos(a) * r + sin(life * 9.0 + seed.x * 30.0) * 0.09, 0.15 + pow(life, 0.85) * 3.1, sin(a) * r);
    vHeat = (1.0 - life) * smoothstep(0.0, 0.08, life) * (0.75 + 0.5 * uRoar);
    vec4 at = viewMatrix * vec4(p, 1.0);
    float size = 0.010 + 0.016 * seed.y;
    at.xy += position.xy * 2.0 * size * vec2(1.0, 1.9) * (0.5 + 0.5 * vHeat);
    gl_Position = projectionMatrix * at;
  }
`
export const RISING = /* glsl */ `
  varying vec2 vUv;
  varying float vHeat;
  void main() {
    float d = 1.0 - min(length(vUv), 1.0);
    float core = smoothstep(0.3, 0.75, d);
    vec3 c = mix(vec3(0.9, 0.16, 0.03), vec3(1.0, 0.74, 0.32), vHeat);
    gl_FragColor = vec4(c * (d * d * 0.7 + core) * min(vHeat * 1.6, 1.0), core * vHeat * 0.5);
  }
`

/** Steam off hot chestnuts: a wisp that climbs, curls and thins out. */
export const STEAM = /* glsl */ `
  uniform sampler2D uNoise;
  uniform float uTime;
  uniform float uStrength;
  varying vec2 vUv;
  ${DITHER}
  void main() {
    float h = vUv.y;
    float bend = 0.22 * h * sin(h * 5.0 - uTime * 0.9);
    float x = (vUv.x - 0.5) * 2.0 + bend;
    vec2 m = texture2D(uNoise, vec2(x * 0.42 + 0.5, h * 0.7 - uTime * 0.10)).rg;
    float n = m.r * m.g;
    float shape = smoothstep(0.85, 0.0, abs(x)) * smoothstep(0.0, 0.18, h) * smoothstep(1.0, 0.35, h);
    float a = smoothstep(0.14, 0.42, n) * shape * uStrength;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vec3(0.95, 0.86, 0.76) * a + dither(), a);
  }
`
