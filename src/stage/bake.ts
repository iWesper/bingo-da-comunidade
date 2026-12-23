import * as THREE from 'three'

/*
 * Textures made by the graphics card itself, once, while the scene loads. Wood grain, clay,
 * studio reflections: anything too heavy to work out for every pixel of every frame is drawn
 * here a single time, and the scene just looks it up. No images to download.
 */

/** Noise for the bakes. The `t…` versions repeat every `per` units, so their textures tile. */
const NOISE = /* glsl */ `
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float tnoise(vec2 p, float per) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    vec2 a = mod(i, per), b = mod(i + 1.0, per);
    return mix(mix(hash(a), hash(vec2(b.x, a.y)), u.x), mix(hash(vec2(a.x, b.y)), hash(b), u.x), u.y);
  }
  float tfbm(vec2 p, float per) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * tnoise(p, per); p *= 2.0; per *= 2.0; a *= 0.5; }
    return v;
  }
  float noise(vec2 p) { return tnoise(p, 4096.0); }
  float fbm(vec2 p) { return tfbm(p, 4096.0); }
`

interface BakeOptions {
  width: number
  height?: number
  /** the texture tiles in both directions */
  repeat?: boolean
  /** colours are stored in sRGB; turn off for plain data such as noise */
  colour?: boolean
  /** values may go past 1, for light and reflections */
  hdr?: boolean
  /** a texture from bakeNoise, read as `uNoise` */
  noise?: THREE.Texture
  /** sharper when seen at a shallow angle, such as a table top */
  anisotropy?: number
}

const quad = new THREE.PlaneGeometry(2, 2)
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

/** Runs `main` (GLSL that sets `vec4 o` from `vec2 uv`, 0 to 1) over a texture, once. */
export function bake(gl: THREE.WebGLRenderer, main: string, { width, height = width, repeat = false, colour = true, hdr = false, noise, anisotropy = 1 }: BakeOptions) {
  const target = new THREE.WebGLRenderTarget(width, height, {
    depthBuffer: false,
    type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType,
    colorSpace: colour && !hdr ? THREE.SRGBColorSpace : THREE.NoColorSpace,
    wrapS: repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping,
    wrapT: repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping,
    generateMipmaps: !hdr,
    minFilter: hdr ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    anisotropy,
  })
  const material = new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 vUv;\nuniform sampler2D uNoise;\n${NOISE}\n${main}\nvoid main() { vec4 o = vec4(1.0); paint(vUv, o); gl_FragColor = o; }`,
    uniforms: { uNoise: { value: noise ?? null } },
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    blending: THREE.NoBlending,
  })
  const scene = new THREE.Scene()
  scene.add(new THREE.Mesh(quad, material))
  const before = gl.getRenderTarget()
  gl.setRenderTarget(target)
  gl.render(scene, camera)
  gl.setRenderTarget(before)
  material.dispose()
  return target.texture
}

/**
 * Tiling noise, looked up instead of computed: r and g are two cloudy fields, b is the
 * distance to the nearest of a scatter of cells (stones, coals) and a is each cell's own shade.
 */
export const bakeNoise = (gl: THREE.WebGLRenderer) =>
  bake(
    gl,
    /* glsl */ `
    void paint(vec2 uv, inout vec4 o) {
      const float N = 7.0;
      vec2 p = uv * N, cell = floor(p);
      float near = 9.0, next = 9.0, id = 0.0;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 c = cell + vec2(x, y), w = mod(c, N);
        vec2 at = c + 0.5 + (vec2(hash(w), hash(w + 37.0)) - 0.5) * 0.8;
        float d = length(p - at);
        if (d < near) { next = near; near = d; id = hash(w + 71.0); } else if (d < next) next = d;
      }
      o = vec4(tfbm(uv * 4.0, 4.0), tfbm(uv * 6.0 + 0.5, 6.0), clamp(next - near, 0.0, 1.0), id);
    }`,
    { width: 256, repeat: true, colour: false },
  )

/**
 * How a smooth object is lit, seen from every side at once. The camera and the lamps never
 * move, so the light on a surface depends only on which way it faces: `room` (the lamps and
 * walls around the scene) is gathered here for every direction, with soft shadows and blurry
 * reflections no old laptop could work out live.
 *
 * `room` is GLSL for `vec3 room(vec3 d)`: the light coming from direction d, seen from the
 * camera (x right, y up, z towards us).
 */
export function bakeLight(gl: THREE.WebGLRenderer, room: string) {
  const common = /* glsl */ `
    ${room}
    vec3 facing(vec2 uv) {
      vec2 p = (uv * 2.0 - 1.0) / 0.98;
      float r = min(length(p), 0.999);
      p = length(p) > 0.999 ? normalize(p) * 0.999 : p;
      return vec3(p, sqrt(1.0 - r * r));
    }
    // evenly spread directions on a half ball around n, tighter for a sharper reflection
    vec3 around(vec3 n, int i, float count, float spread) {
      float k = (float(i) + 0.5) / count;
      float a = float(i) * 2.39996;
      float r = sqrt(k) * spread;
      vec3 t = normalize(cross(n, abs(n.y) < 0.9 ? vec3(0, 1, 0) : vec3(1, 0, 0)));
      return normalize(n * sqrt(max(1.0 - r * r, 0.02)) + (t * cos(a) + cross(n, t) * sin(a)) * r);
    }`
  /** rgb: soft light falling on it. a: how much of the lamps a glossy coat mirrors. */
  const soft = bake(
    gl,
    /* glsl */ `${common}
    void paint(vec2 uv, inout vec4 o) {
      vec3 n = facing(uv);
      vec3 sum = vec3(0.0);
      for (int i = 0; i < 96; i++) sum += room(around(n, i, 96.0, 1.0));
      vec3 r = reflect(vec3(0, 0, -1), n);
      float shine = 0.0;
      for (int i = 0; i < 12; i++) shine += dot(room(around(r, i, 12.0, 0.07)), vec3(0.3, 0.59, 0.11));
      float fresnel = 0.04 + 0.96 * pow(1.0 - n.z, 5.0);
      o = vec4(sum / 96.0, shine / 12.0 * fresnel);
    }`,
    { width: 128, hdr: true },
  )
  /** polished brass */
  const metal = bake(
    gl,
    /* glsl */ `${common}
    void paint(vec2 uv, inout vec4 o) {
      vec3 n = facing(uv);
      vec3 r = reflect(vec3(0, 0, -1), n);
      vec3 sharp = vec3(0.0), blurry = vec3(0.0);
      for (int i = 0; i < 24; i++) sharp += room(around(r, i, 24.0, 0.13));
      for (int i = 0; i < 48; i++) blurry += room(around(r, i, 48.0, 0.5));
      vec3 f0 = vec3(0.89, 0.62, 0.24);
      vec3 f = f0 + (1.0 - f0) * pow(1.0 - n.z, 5.0);
      o = vec4((sharp / 24.0 * 0.6 + blurry / 48.0 * 0.4) * f, 1.0);
    }`,
    { width: 256, hdr: true },
  )
  return { soft, metal }
}
export type Light = ReturnType<typeof bakeLight>
