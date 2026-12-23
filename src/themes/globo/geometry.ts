import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** The cage: a wire ball turning on a horizontal axle. Scene units, matching the shared camera. */
export const CAGE = { center: new THREE.Vector3(0, 1.12, 0), radius: 0.92 } as const
export const BALL_R = 0.12
/** The ball that comes out is drawn a little bigger: it's the one everyone is looking at. */
export const HERO_R = 0.17
/** Where the drawn ball comes to rest: in its dish, on the right. */
export const LAND = new THREE.Vector3(2.05, 0.045 + HERO_R, 0.45)
/** Where the number tag starts from: the middle of the ball in its dish. */
export const HERO_CENTER = LAND.clone()
/** The posts that hold the axle, either side of the cage. */
export const POST_X = CAGE.radius + 0.17
/** The wooden board everything stands on: its top is the ground (y = 0). */
export const BOARD = { x0: -1.5, x1: 2.6, z0: -0.62, z1: 0.92, thick: 0.17 } as const
/** Wires: full circles through the axle, and how far along it each ring around it sits (radians). */
export const MERIDIANS = 8
export const PARALLELS = [-0.95, -0.5, 0, 0.5, 0.95]

type Profile = [radius: number, height: number][]

/** Strips what the brass doesn't use, so pieces from different makers can be merged into one. */
function brass(geo: THREE.BufferGeometry) {
  geo.deleteAttribute('uv')
  return geo
}

/** Turned on a lathe: radius by height, with a crisp or soft edge wherever the points are close or far. */
function lathe(profile: Profile, segments = 40) {
  return new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), segments)
}

function merge(parts: THREE.BufferGeometry[]) {
  const merged = mergeGeometries(parts)!
  parts.forEach((p) => p.dispose())
  return merged
}

/**
 * Everything brass that turns, as one geometry: rings through the axle (meridians) and around
 * it (parallels) with a bead of solder where they cross, a domed cap at each end, the axle and
 * the crank's arm.
 */
export function makeTurningGeometry() {
  const R = CAGE.radius
  const parts: THREE.BufferGeometry[] = []
  for (let k = 0; k < MERIDIANS; k++) {
    // a torus lies in the XY plane, so it already contains the axle (the X axis)
    parts.push(brass(new THREE.TorusGeometry(R, 0.0125, 6, 72).rotateX((k / MERIDIANS) * Math.PI)))
  }
  for (const lat of PARALLELS) {
    const r = R * Math.cos(lat)
    parts.push(brass(new THREE.TorusGeometry(r, lat === 0 ? 0.019 : 0.0125, 6, 64).rotateY(Math.PI / 2).translate(R * Math.sin(lat), 0, 0)))
    for (let k = 0; k < MERIDIANS * 2; k++) {
      const a = (k / MERIDIANS) * Math.PI
      parts.push(brass(new THREE.SphereGeometry(0.024, 7, 5).translate(R * Math.sin(lat), r * Math.cos(a), r * Math.sin(a))))
    }
  }
  const cap: Profile = [[0.21, -0.035], [0.225, -0.02], [0.225, 0.005], [0.205, 0.02], [0.19, 0.022], [0.17, 0.045], [0.12, 0.07], [0.075, 0.08], [0.07, 0.115], [0.045, 0.125], [0.03, 0.125]]
  for (const side of [-1, 1]) {
    parts.push(brass(lathe(cap, 36).rotateZ(-side * (Math.PI / 2)).translate(side * (R - 0.045), 0, 0)))
  }
  const reach = POST_X + 0.17
  parts.push(brass(new THREE.CylinderGeometry(0.028, 0.028, reach * 2, 16, 1).rotateZ(Math.PI / 2)))
  parts.push(brass(new THREE.SphereGeometry(0.045, 16, 12).translate(-reach, 0, 0)))
  // the crank: a boss on the axle, an arm that narrows, and the pin the knob turns on
  const x = POST_X + 0.15
  parts.push(brass(new THREE.CylinderGeometry(0.066, 0.066, 0.075, 24).rotateZ(Math.PI / 2).translate(x, 0, 0)))
  parts.push(brass(new THREE.CapsuleGeometry(0.033, 0.33, 6, 14).scale(0.7, 1, 1.15).translate(x, -0.18, 0)))
  parts.push(brass(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 12).rotateZ(Math.PI / 2).translate(x + 0.13, -0.35, 0)))
  return merge(parts)
}

/** The wooden knob on the crank, turned like a file handle. */
export function makeKnobGeometry() {
  const knob: Profile = [[0.001, -0.105], [0.035, -0.105], [0.043, -0.095], [0.043, -0.08], [0.036, -0.07], [0.047, -0.03], [0.055, 0.03], [0.052, 0.075], [0.036, 0.1], [0.001, 0.108]]
  return lathe(knob, 28).rotateZ(-Math.PI / 2).translate(POST_X + 0.15 + 0.16, -0.35, 0)
}

/** Everything brass that stands still, as one geometry: two turned posts and the dish the ball lands in. */
export function makeStandGeometry() {
  const parts: THREE.BufferGeometry[] = []
  const top = CAGE.center.y
  const post: Profile = [
    [0.235, 0], [0.24, 0.012], [0.235, 0.03], [0.2, 0.042], [0.192, 0.055], [0.15, 0.07], [0.1, 0.1], [0.068, 0.15],
    [0.062, 0.17], [0.08, 0.185], [0.08, 0.2], [0.058, 0.215], [0.05, 0.27], [0.056, 0.45], [0.05, 0.66], [0.04, 0.8],
    [0.038, 0.86], [0.062, 0.875], [0.062, 0.893], [0.04, 0.91], [0.04, 0.96], [0.058, 1.0], [0.05, 1.06],
  ]
  for (const x of [-POST_X, POST_X]) {
    parts.push(brass(lathe(post).translate(x, 0, 0)))
    // the bearing: a ball with a collar each side, and a finial on top
    parts.push(brass(new THREE.SphereGeometry(0.092, 28, 18).translate(x, top, 0)))
    parts.push(brass(new THREE.CylinderGeometry(0.056, 0.056, 0.2, 24).rotateZ(Math.PI / 2).translate(x, top, 0)))
    parts.push(brass(lathe([[0.03, 0.08], [0.022, 0.1], [0.034, 0.125], [0.028, 0.15], [0.001, 0.17]], 18).translate(x, top, 0)))
  }
  const dish: Profile = [
    [0.12, 0], [0.2, 0.002], [0.215, 0.012], [0.2, 0.02], [0.27, 0.032], [0.335, 0.062], [0.375, 0.108], [0.392, 0.118],
    [0.4, 0.13], [0.392, 0.141], [0.376, 0.138], [0.36, 0.118], [0.325, 0.08], [0.265, 0.053], [0.18, 0.042], [0.001, 0.038],
  ]
  parts.push(brass(lathe(dish, 56).translate(LAND.x, 0, LAND.z)))
  return merge(parts)
}

/**
 * The board: a slab with rounded corners and a soft edge. The painting (see look.ts) is laid
 * on top and folds over the sides, so the grain carries on round the edge; the vertex colour
 * darkens the sides and catches the light along the edge.
 */
export function makeBoardGeometry() {
  const { x0, x1, z0, z1, thick } = BOARD
  const r = 0.1
  const b = 0.022
  const shape = new THREE.Shape()
  const [l, t, w, h] = [x0 + b, z0 + b, x1 - x0 - 2 * b, z1 - z0 - 2 * b]
  shape.moveTo(l + r, t).lineTo(l + w - r, t).quadraticCurveTo(l + w, t, l + w, t + r).lineTo(l + w, t + h - r)
  shape.quadraticCurveTo(l + w, t + h, l + w - r, t + h).lineTo(l + r, t + h).quadraticCurveTo(l, t + h, l, t + h - r)
  shape.lineTo(l, t + r).quadraticCurveTo(l, t, l + r, t)
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 8 })
  geo.translate(0, 0, b).rotateX(Math.PI / 2) // the shape's y is the scene's z; the slab hangs below y = 0
  const pos = geo.attributes.position
  const normal = geo.attributes.normal
  const uv = new Float32Array(pos.count * 2)
  const colour = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const up = normal.getY(i)
    const front = normal.getZ(i)
    // the sides show the strip of the painting between the edge and the line of brass
    const fold = up > 0.5 ? 0 : -pos.getY(i) * 0.4
    uv[i * 2] = (pos.getX(i) - x0) / (x1 - x0)
    uv[i * 2 + 1] = (pos.getZ(i) - Math.sign(front) * fold - z0) / (z1 - z0)
    const edge = up > 0.15 && up < 0.98 ? 0.9 : 0
    const c = Math.max(up, 0) + Math.max(front, 0) * 0.42 * (1 + pos.getY(i) * 2.4) + 0.06 + edge
    colour.fill(Math.pow(Math.min(c, 1.9), 0.4545), i * 3, i * 3 + 3)
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  geo.setAttribute('color', new THREE.BufferAttribute(colour, 3))
  return geo
}
