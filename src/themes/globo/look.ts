import type * as THREE from 'three'
import { bake } from '../../stage/bake'
import { BOARD, CAGE, LAND, MERIDIANS, PARALLELS, POST_X } from './geometry'

/** A parish hall in the evening: a big lamp over the left shoulder, a window on the right, warm wood below. */
export const ROOM = /* glsl */ `
  float lamp(vec3 d, vec3 to, float size, float soft) { return smoothstep(size + soft, size, acos(clamp(dot(d, normalize(to)), -1.0, 1.0))); }
  vec3 room(vec3 d) {
    vec3 c = mix(vec3(0.16, 0.075, 0.035), vec3(0.20, 0.21, 0.17), smoothstep(-0.35, 0.1, d.y));
    c = mix(c, vec3(0.55, 0.5, 0.42), smoothstep(0.1, 0.9, d.y));
    c += vec3(6.6, 5.6, 4.3) * lamp(d, vec3(-0.5, 0.62, 0.62), 0.34, 0.1);
    c += vec3(1.5, 1.9, 2.2) * lamp(d, vec3(0.95, 0.35, 0.1), 0.2, 0.14);
    c += vec3(3.6, 2.8, 1.9) * lamp(d, vec3(0.15, 0.75, -0.65), 0.3, 0.2);
    c += vec3(0.9, 0.42, 0.17) * lamp(d, vec3(0.1, -0.8, 0.5), 0.55, 0.4);
    return c;
  }
`

const f = (n: number) => n.toFixed(4)

/**
 * The board, painted once with everything the lamp does to it: planks, grain and varnish, the
 * pool of light, and the shadows of what stands on it. The cage's is worked out properly, by
 * following the light back up from each point and seeing which wires are in the way.
 */
export function paintBoard(gl: THREE.WebGLRenderer) {
  const { x0, x1, z0, z1 } = BOARD
  return bake(
    gl,
    /* glsl */ `
    const vec3 TO_LAMP = vec3(-0.40, 1.0, 0.34);

    // how close the point (on a ball of radius 1) is to a wire: 1 on it
    float wires(vec3 p, float soft) {
      float turn = atan(p.y, p.z) / 3.14159265 * ${f(MERIDIANS)};
      float d = abs(fract(turn) - 0.5) / ${f(MERIDIANS)} * 3.14159265 * length(p.yz);
      d = (0.5 / ${f(MERIDIANS)} * 3.14159265 * length(p.yz)) - d;
      float near = d;
      ${PARALLELS.map((lat) => `near = min(near, abs(p.x - ${f(Math.sin(lat))}));`).join('\n      ')}
      // where they all meet, at the axle, they blur into one
      return smoothstep(soft, soft * 0.15, near) * smoothstep(0.12, 0.5, length(p.yz));
    }
    float blob(vec2 p, vec2 at, float inner, float outer) { return smoothstep(outer, inner, length(p - at)); }

    void paint(vec2 uv, inout vec4 o) {
      vec2 p = mix(vec2(${f(x0)}, ${f(z0)}), vec2(${f(x1)}, ${f(z1)}), uv);

      // three planks, each with its own heart
      float row = (p.y - (${f(z0)})) / ${f((z1 - z0) / 3)};
      float plank = floor(row), across = fract(row);
      vec2 q = vec2(p.x * 0.55 + plank * 7.3, p.y * 2.1 + plank * 3.7);
      float bend = fbm(q * vec2(1.0, 1.6)) * 2.0;
      float heart = length(vec2((p.x - 0.3 + plank * 0.9) * 0.16, across - 0.35 - 0.3 * hash(vec2(plank, 3.0))));
      float rings = sin((heart * 15.0 + bend * 2.6) * 6.2832) * 0.5 + 0.5;
      float fibre = noise(vec2(p.x * 9.0 + plank * 31.0, p.y * 260.0));
      float pores = smoothstep(0.72, 0.95, noise(vec2(p.x * 16.0, p.y * 330.0 + bend * 8.0)));
      vec3 wood = mix(vec3(0.115, 0.036, 0.013), vec3(0.36, 0.145, 0.052), pow(rings, 0.8) * 0.75 + 0.2 * bend * 0.5);
      wood = mix(wood, vec3(0.50, 0.225, 0.085), 0.30 * fbm(q * 2.3 + 9.0));
      wood *= 0.80 + 0.32 * fibre;
      wood *= 1.0 - 0.45 * pores;
      wood *= 0.86 + 0.28 * hash(vec2(plank, 11.0));
      float seam = min(across, 1.0 - across) * ${f((z1 - z0) / 3)};
      if (plank > 0.5 && across < 0.5 || plank < 1.5 && across > 0.5) wood *= mix(0.25, 1.0, smoothstep(0.001, 0.007, seam));

      // a thin line of brass let into the edge
      vec2 half_ = vec2(${f((x1 - x0) / 2)}, ${f((z1 - z0) / 2)});
      vec2 e = abs(p - vec2(${f((x0 + x1) / 2)}, ${f((z0 + z1) / 2)})) - (half_ - 0.085 - 0.06);
      float inset = abs(length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - 0.06);
      float line = smoothstep(0.0095, 0.006, inset);
      wood *= mix(0.45, 1.0, smoothstep(0.008, 0.02, inset));

      // the lamp: brightest near the cage, falling away towards the corners
      float pool = exp(-dot((p - vec2(0.35, 0.3)) * vec2(0.42, 0.7), (p - vec2(0.35, 0.3)) * vec2(0.42, 0.7)) * 1.5);
      vec3 light = vec3(1.0, 0.86, 0.68) * (0.35 + 1.75 * pool);

      // the cage's shadow
      vec3 up = normalize(TO_LAMP);
      vec3 from = vec3(p.x, 0.0, p.y) - vec3(${f(CAGE.center.x)}, ${f(CAGE.center.y)}, ${f(CAGE.center.z)});
      float b = dot(from, up), c = dot(from, from) - ${f(CAGE.radius ** 2)}, disc = b * b - c;
      float dark = 0.0;
      if (disc > 0.0) {
        float s = sqrt(disc), edge = smoothstep(0.0, 0.35, s);
        dark += wires((from + up * (-b - s)) / ${f(CAGE.radius)}, 0.06) * 0.40 * edge;
        dark += wires((from + up * (-b + s)) / ${f(CAGE.radius)}, 0.10) * 0.20 * edge;
        dark += 0.12 * edge;
      }
      // the balls heaped in the bottom of it
      vec3 heap = from + vec3(0.0, 0.62, 0.0);
      float miss = length(heap - up * dot(heap, up));
      dark = max(dark, smoothstep(0.62, 0.22, miss) * 0.72);
      // the posts, thinner and softer the higher up they are
      for (int i = 0; i < 2; i++) {
        vec2 foot = vec2(i == 0 ? ${f(-POST_X)} : ${f(POST_X)}, 0.0);
        vec2 dir = -up.xz / up.y;
        float h = clamp(dot(p - foot, dir) / dot(dir, dir), 0.0, 1.16);
        dark = max(dark, smoothstep(0.085 + 0.05 * h, 0.02, length(p - foot - dir * h)) * 0.6);
        dark = max(dark, blob(p, foot + dir * 0.05, 0.2, 0.34) * 0.72);
      }
      // the dish
      dark = max(dark, blob(p, vec2(${f(LAND.x)}, ${f(LAND.z)}) - up.xz / up.y * 0.1, 0.27, 0.47) * 0.74);
      light *= 1.0 - dark;

      // varnish: the lamp mirrored in it, broken up by the grain
      float shine = exp(-dot((p - vec2(-0.75, 0.62)) * vec2(0.9, 2.2), (p - vec2(-0.75, 0.62)) * vec2(0.9, 2.2)) * 2.2);
      shine += 0.55 * exp(-dot((p - vec2(1.35, 0.72)) * vec2(1.1, 2.8), (p - vec2(1.35, 0.72)) * vec2(1.1, 2.8)) * 2.4);
      vec3 col = wood * light + vec3(1.0, 0.82, 0.6) * shine * (0.05 + 0.05 * fibre) * (1.0 - dark);
      col = mix(col, vec3(0.80, 0.50, 0.17) * (0.25 + 0.75 * pool) * (1.0 - dark * 0.8), line);
      // ready for the screen: nothing left to work out when it's drawn
      o = vec4(pow(clamp(col, 0.0, 1.0), vec3(0.4545)), 1.0);
    }`,
    { width: 2048, height: 1024, colour: false, anisotropy: 4 },
  )
}

/** Polished brass. The far side of the cage falls into shadow, so the near wires stand out. */
export const BRASS = /* glsl */ `
  void paint(inout Surface s) {
    s.shade = mix(0.34, 1.0, smoothstep(-0.95, 0.35, vWorld.z)) * mix(0.55, 1.0, smoothstep(0.0, 0.16, vWorld.y));
  }
`

/** The dish and the posts: the same brass, darker where they meet the board and where the ball sits. */
export const STAND = /* glsl */ `
  uniform float uBall;
  void paint(inout Surface s) {
    s.shade = mix(0.5, 1.0, smoothstep(0.0, 0.1, vWorld.y));
    vec2 at = vWorld.xz - vec2(${f(LAND.x)}, ${f(LAND.z)});
    float in_ = length(at);
    if (in_ < 0.5) {
      // hollow: dark at the bottom and under the lip nearest the lamp, bright on the far wall
      float wall = smoothstep(0.17, 0.35, in_);
      float bowl = mix(0.3, mix(0.34, 0.95, smoothstep(-0.3, 0.3, at.x - at.y * 0.6)), wall);
      s.shade = mix(bowl, 1.05, smoothstep(0.362, 0.38, in_));
      // hammered by hand
      s.shade *= 0.95 + 0.05 * sin(in_ * 170.0);
      vec2 under = at - vec2(0.05, -0.02);
      s.shade *= 1.0 - uBall * 0.8 * smoothstep(0.24, 0.05, length(under));
    }
  }
`

/** Glossy plastic, with a white disc on each side where the number is printed. Blank: the number arrives on the big ball. */
export const BALL = /* glsl */ `
  uniform float uHeap;
  void paint(inout Surface s) {
    float face = abs(vLocal.z);
    float aa = fwidth(face) + 0.002;
    float disc = smoothstep(0.735 - aa, 0.735 + aa, face);
    float ring = smoothstep(0.80 - aa, 0.80 + aa, face) - smoothstep(0.83 - aa, 0.83 + aa, face);
    s.colour = mix(s.colour, vec3(0.86, 0.82, 0.73), disc);
    s.colour = mix(s.colour, vTint * 0.8, ring * 0.75);
    s.gloss = 1.0;
    // deep in the heap, less light gets in
    s.shade = mix(1.0, mix(0.42, 1.05, smoothstep(0.24, 0.86, vWorld.y)), uHeap);
  }
`

/** Dark red lacquer over turned wood. */
export const KNOB = /* glsl */ `
  void paint(inout Surface s) {
    s.colour *= 0.85 + 0.25 * sin(vLocal.x * 260.0);
    s.gloss = 0.8;
  }
`
