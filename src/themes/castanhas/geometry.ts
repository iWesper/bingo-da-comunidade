import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { mulberry32, simplex } from '../../stage/noise'

const v = (x: number, y: number) => new THREE.Vector2(x, y)

/**
 * Clay chestnut roaster (assador de castanhas). Real ones narrow to a small mouth; this one
 * keeps the traditional holes low down, over the embers, and the side handle, but opens wide,
 * so from the back of the hall you can see the heap of chestnuts inside. Outer wall, base to
 * lip (radius, height), then back down the inside.
 */
const OUTER = [v(0.001, 0), v(0.6, 0), v(0.78, 0.02), v(0.9, 0.07), v(1.0, 0.14), v(1.07, 0.23), v(1.12, 0.34), v(1.14, 0.45), v(1.125, 0.57), v(1.09, 0.68), v(1.045, 0.77), v(1.02, 0.82), v(1.04, 0.855), v(1.085, 0.88), v(1.1, 0.905), v(1.085, 0.93)]
const INNER = [v(1.04, 0.935), v(0.99, 0.9), v(0.97, 0.85), v(0.99, 0.76), v(1.05, 0.62), v(1.07, 0.45), v(1.0, 0.25), v(0.84, 0.12), v(0.001, 0.1)]
/** Where the lip turns over, as a share of the way along the wall (the pot's uv.y). */
export const LIP = (OUTER.length - 0.5) / (OUTER.length + INNER.length - 1)

/** Handmade wobble: nothing thrown by hand is quite round. */
const potWobble = (angle: number, y: number) => 1 + simplex.noise3d(Math.cos(angle) * 1.3, y * 2.2, Math.sin(angle) * 1.3) * 0.018

/**
 * Where a round shape closes, both ends of the seam have vertices of their own: share their
 * normals so it doesn't show. A lathe stores its points column by column; a ball, row by row,
 * `across` of them in each.
 */
function closeSeam(geo: THREE.BufferGeometry, rows: number, across?: number) {
  const n = geo.attributes.normal
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  for (let i = 0; i < rows; i++) {
    const first = across ? i * across : i
    const last = across ? first + across - 1 : n.count - rows + i
    a.fromBufferAttribute(n, first).add(b.fromBufferAttribute(n, last)).normalize()
    n.setXYZ(first, a.x, a.y, a.z)
    n.setXYZ(last, a.x, a.y, a.z)
  }
}

/** The pot and its hollow handle. uv.x goes once round the pot, uv.y up the outside and down the inside; the handle's uv.x is negative. */
export function makePotGeometry() {
  const profile = [...OUTER, ...INNER]
  const pot = new THREE.LatheGeometry(profile, 80)
  const pos = pot.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const w = potWobble(Math.atan2(z, x), y)
    pos.setXYZ(i, x * w, y + simplex.noise(x * 1.4 + 5, z * 1.4) * 0.012, z * w)
  }
  pot.computeVertexNormals()
  closeSeam(pot, profile.length)

  // flared where it joins the pot, a rolled lip at the open end
  const tube = [v(0.17, -0.02), v(0.135, 0.05), v(0.112, 0.14), v(0.103, 0.3), v(0.108, 0.46), v(0.118, 0.56), v(0.138, 0.6), v(0.14, 0.625), v(0.12, 0.64), v(0.095, 0.62), v(0.088, 0.5), v(0.085, 0.2)]
  const handle = new THREE.LatheGeometry(tube, 28)
  const huv = handle.attributes.uv
  for (let i = 0; i < huv.count; i++) huv.setXY(i, -1 - huv.getX(i), huv.getY(i))
  // out to the left and a little towards the back, tipped up
  handle.rotateZ(Math.PI / 2 - 0.3).translate(-1.07, 0.55, 0).rotateY(-0.42)
  const merged = mergeGeometries([pot, handle])!
  pot.dispose()
  handle.dispose()
  return merged
}

/**
 * Chestnut: a rounded body, fuller on one side, drawn up to a small point, sitting on its
 * broad pale base. The shell's colours are painted by the material from the same coordinates.
 * phiStart/phiLength let us build the two halves of the cracking one.
 */
export function makeChestnutGeometry(seed: number, [across, up]: [number, number] = [24, 18], phiStart = 0, phiLength = Math.PI * 2) {
  const geo = new THREE.SphereGeometry(1, across, up, phiStart, phiLength)
  const pos = geo.attributes.position
  const normal = geo.attributes.normal
  /** Where a point of the unit ball ends up on the chestnut. */
  const shape = (p: THREE.Vector3, out: THREE.Vector3) => {
    const h = p.y
    // shoulders pulled in towards the tip in a soft curve, then a short point
    const taper = 1 - 0.1 * THREE.MathUtils.smoothstep(h, 0.2, 1)
    const tip = Math.max(0, h - 0.93) / 0.07
    let y = h * 0.94 + tip * tip * 0.15
    if (h < -0.42) y = -0.42 + (h + 0.42) * 0.16 // the broad base
    const n = 1 + simplex.noise3d(p.x * 1.1 + seed, h * 1.1, p.z * 1.1) * 0.045
    const belly = p.z > 0 ? 0.78 : 0.62 // one face flatter than the other
    return out.set(p.x * taper * 1.1 * n, y * 0.92, p.z * taper * belly * n)
  }
  const p = new THREE.Vector3()
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const t1 = new THREE.Vector3()
  const t2 = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).normalize()
    shape(p, a)
    pos.setXYZ(i, a.x, a.y, a.z)
    // the slope from two neighbouring points, so there's no seam and no pinch at the poles
    t1.set(p.y, -p.x, 0)
    if (t1.lengthSq() < 1e-3) t1.set(0, p.z, -p.y)
    t1.normalize()
    t2.crossVectors(p, t1)
    shape(b.copy(p).addScaledVector(t1, 0.02).normalize(), b)
    shape(c.copy(p).addScaledVector(t2, 0.02).normalize(), c)
    b.sub(a)
    c.sub(a)
    b.cross(c).normalize()
    if (b.dot(p) < 0) b.negate()
    normal.setXYZ(i, b.x, b.y, b.z)
  }
  return geo
}

/** The roasted chestnut inside the shell: creamy, folded like a walnut but softer. */
export function makeFleshGeometry() {
  const g = new THREE.SphereGeometry(0.66, 36, 26)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    const fold = Math.abs(simplex.noise3d(x * 2.1, y * 1.2, z * 2.1))
    const w = 0.95 + Math.min(fold, 0.35) * 0.26 + simplex.noise3d(x * 5, y * 5, z * 5) * 0.012
    p.setXYZ(i, x * w, y * w * 0.88, z * w * 0.66)
  }
  g.computeVertexNormals()
  closeSeam(g, 27, 37)
  return g
}

/** Corners shared between the faces that meet there, so the light runs over them smoothly. */
function roundOff(geo: THREE.BufferGeometry) {
  geo.deleteAttribute('normal')
  geo.deleteAttribute('uv')
  return mergeVertices(geo, 1e-3)
}

/** A lump of charcoal. */
export function makeCoalGeometry() {
  const g = roundOff(new THREE.IcosahedronGeometry(1, 2))
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const z = p.getZ(i)
    const w = 0.9 + simplex.noise3d(x * 1.1, y * 1.1, z * 1.1) * 0.3 + simplex.noise3d(x * 3, y * 3, z * 3) * 0.05
    p.setXYZ(i, x * w, y * w * 0.72, z * w)
  }
  g.computeVertexNormals()
  return g
}

/** Where things lie around the fire: angle, distance and size, scattered but the same every time. */
export function scatter(count: number, seed: number, near: number, far: number) {
  const r = mulberry32(seed)
  return Array.from({ length: count }, (_, i) => {
    const a = ((i + r() * 0.8) / count) * Math.PI * 2 * 2.618
    const d = near + Math.sqrt(r()) * (far - near)
    return { x: Math.cos(a) * d, z: Math.sin(a) * d, d, size: r(), turn: r() * Math.PI * 2, seed: r() }
  })
}
