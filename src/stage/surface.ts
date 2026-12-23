import * as THREE from 'three'

/*
 * The one material every solid object is made of. The light is already gathered (see
 * bakeLight), so a pixel costs a lookup instead of a lamp-by-lamp calculation, and what's
 * left of the budget goes into what the thing is made of: each surface brings a bit of GLSL
 * that paints wood, clay, shell or plastic from the object's own coordinates.
 */

const vertex = /* glsl */ `
  uniform vec3 uTint;
  uniform vec4 uFire; // a fire's position, and how strong it burns
  varying vec3 vNormalV;
  varying vec3 vNormalW;
  varying vec3 vRight;
  varying vec3 vUp;
  varying float vFire;
  varying vec3 vLocal;
  varying vec3 vWorld;
  varying vec3 vTint;
  varying vec2 vUv;
  varying float vSeed;
  attribute float seed;
  void main() {
    vec4 p = vec4(position, 1.0);
    vec3 n = normal;
    vLocal = position;
    vUv = uv;
    vSeed = seed;
    vTint = uTint;
    #ifdef USE_COLOR
      vTint *= color;
    #endif
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
      n = mat3(instanceMatrix) * n;
    #endif
    #ifdef USE_INSTANCING_COLOR
      vTint *= instanceColor;
    #endif
    vec4 w = modelMatrix * p;
    vWorld = w.xyz;
    vNormalW = mat3(modelMatrix) * n;
    vNormalV = normalMatrix * n;
    vec4 mv = viewMatrix * w;
    // the screen's right and up, as seen along the line of sight to this point
    vec3 v = normalize(-mv.xyz);
    vRight = normalize(vec3(v.z, 0.0, -v.x));
    vUp = cross(v, vRight);
    #ifdef FIRE
      vec3 to = uFire.xyz - vWorld;
      float d2 = dot(to, to);
      vFire = uFire.w * max(dot(normalize(vNormalW), to / sqrt(d2)) * 0.75 + 0.25, 0.0) / (0.35 + d2);
    #endif
    gl_Position = projectionMatrix * mv;
  }
`

/*
 * From light to screen colour, gamma included, without a matrix or a power per pixel.
 * `FILM` rolls off like old film stock, warm and contrasty; `TRUE` leaves colours as they are
 * and only holds back what would burn out.
 */
const FILM = /* glsl */ `
  vec3 display(vec3 c) {
    c = max(c * 0.80 - 0.009, 0.0);
    return c * (6.2 * c + 0.5) / (c * (6.2 * c + 1.7) + 0.06);
  }
`
const TRUE = /* glsl */ `
  vec3 display(vec3 c) {
    float peak = max(c.r, max(c.g, c.b));
    if (peak > 0.76) {
      float held = 1.0 - 0.0576 / (peak - 0.52);
      c = mix(c * held / peak, vec3(held), 1.0 - 1.0 / (0.15 * (peak - held) + 1.0));
    }
    vec3 a = sqrt(c), b = sqrt(a);
    return max(0.585122 * a + 0.783140 * b - 0.368263 * sqrt(b), 0.0);
  }
`

const fragment = (paint: string, film: boolean) => /* glsl */ `
  uniform sampler2D uSoft;
  uniform sampler2D uMetal;
  uniform sampler2D uNoise;
  uniform float uTime;
  uniform vec4 uFire;
  varying vec3 vNormalV;
  varying vec3 vNormalW;
  varying vec3 vRight;
  varying vec3 vUp;
  varying float vFire;
  varying vec3 vLocal;
  varying vec3 vWorld;
  varying vec3 vTint;
  varying vec2 vUv;
  varying float vSeed;

  struct Surface {
    vec3 colour;
    float gloss;   // a clear coat's shine
    float shade;   // light kept out by whatever is around it
    float heat;    // how much of the fire's light reaches it
    vec3 glow;     // light of its own
  };

  ${film ? FILM : TRUE}
  ${paint}

  void main() {
    Surface s = Surface(vTint, 0.0, 1.0, 1.0, vec3(0.0));
    paint(s);

    vec3 n = normalize(vNormalV) * (gl_FrontFacing ? 1.0 : -1.0);
    // which way it faces, as seen from the camera
    vec2 at = vec2(dot(vRight, n), dot(vUp, n)) * 0.49 + 0.5;

    vec4 soft = texture2D(uSoft, at);
    vec3 col = s.colour * soft.rgb + vec3(1.0, 0.88, 0.72) * (soft.a * s.gloss); // the lamps are warm
    #ifdef METAL
      col = texture2D(uMetal, at).rgb * s.colour;
    #endif
    col *= s.shade;

    #ifdef FIRE
      col += (s.colour + 0.02) * vec3(1.0, 0.36, 0.08) * (vFire * s.heat);
    #endif
    gl_FragColor = vec4(display(col + s.glow), 1.0);
  }
`

/** Values shared by every surface in a scene, updated in one place each frame. */
interface SceneUniforms {
  uSoft: THREE.IUniform<THREE.Texture>
  uMetal: THREE.IUniform<THREE.Texture>
  uNoise: THREE.IUniform<THREE.Texture | null>
  uTime: THREE.IUniform<number>
  uFire: THREE.IUniform<THREE.Vector4>
}
/** What every surface in a scene has in common. */
export type SceneLook = SceneUniforms & { film: boolean }

export function sceneLook(light: { soft: THREE.Texture; metal: THREE.Texture }, { noise = null, film = false }: { noise?: THREE.Texture | null; film?: boolean } = {}): SceneLook {
  return {
    film,
    uSoft: { value: light.soft },
    uMetal: { value: light.metal },
    uNoise: { value: noise },
    uTime: { value: 0 },
    uFire: { value: new THREE.Vector4(0, 0, 0, 0) },
  }
}

interface SurfaceOptions {
  /** GLSL for `void paint(inout Surface s)`. Has vLocal, vWorld, vUv, vTint, vSeed, uNoise and uTime. */
  paint: string
  tint?: THREE.ColorRepresentation
  /** multiply in the geometry's vertex colours */
  vertexColors?: boolean
  side?: THREE.Side
  /** polished brass, tinted by its colour */
  metal?: boolean
  /** lit by the scene's fire (`uFire`) */
  fire?: boolean
  uniforms?: Record<string, THREE.IUniform>
}

export function surface({ film, ...shared }: SceneLook, { paint, tint = '#fff', vertexColors = false, side = THREE.FrontSide, metal = false, fire = false, uniforms = {} }: SurfaceOptions) {
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment(paint, film),
    // the same objects, not copies: changing the scene's value changes it for every surface
    uniforms: { ...shared, uTint: { value: new THREE.Color(tint) }, ...uniforms },
    defines: { ...(metal && { METAL: '' }), ...(fire && { FIRE: '' }) },
    vertexColors,
    side,
  })
}

/** For something flat and still, painted with its light and shadows already in it, ready for the screen. Vertex colours shade it. */
export function paintedMaterial(map: THREE.Texture) {
  return new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; varying float vShade; void main() { vUv = uv; vShade = color.r; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D uMap; varying vec2 vUv; varying float vShade; void main() { gl_FragColor = vec4(texture2D(uMap, vUv).rgb * vShade, 1.0); }',
    uniforms: { uMap: { value: map } },
    vertexColors: true,
  })
}
