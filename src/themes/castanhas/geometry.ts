import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { mulberry32, simplex } from '../../stage/noise'

const v = (x: number, y: number) => new THREE.Vector2(x, y)

/**
 * Clay chestnut roaster (assador de castanhas). Real ones narrow to a small mouth; this one
 * keeps the traditional holes-in-the-bottom and side handle but opens wide, so from the back
 * of the hall you can see the heap of chestnuts inside. Outer wall, base to lip (radius, height).
 */
export const OUTER = [
  v(0.001, 0),
  v(0.6, 0),
  v(0.88, 0.06),
  v(1.06, 0.22),
  v(1.14, 0.42),
  v(1.12, 0.6),
  v(1.05, 0.74),
  v(1.01, 0.82),
  v(1.06, 0.87),
  v(1.1, 0.9),
]
const INNER = [
  v(1.03, 0.92),
  v(0.97, 0.86),
  v(1.01, 0.74),
  v(1.07, 0.6),
  v(1.08, 0.42),
  v(1.0, 0.24),
  v(0.84, 0.11),
  v(0.001, 0.09),
]

/** Radius of the outer wall at height y (linear between profile points). */
export function outerRadiusAt(y: number) {
  for (let i = 1; i < OUTER.length; i++) {
    const a = OUTER[i - 1]
    const b = OUTER[i]
    if (y <= b.y) {
      const t = (y - a.y) / (b.y - a.y || 1)
      return { r: a.x + (b.x - a.x) * t, slope: (b.x - a.x) / (b.y - a.y || 1) }
    }
  }
  return { r: OUTER.at(-1)!.x, slope: 0 }
}

/** Handmade wobble: same function for the pot and the holes so they stay on the surface. */
export function potWobble(angle: number, y: number) {
  return 1 + simplex.noise3d(Math.cos(angle) * 1.3, y * 2.2, Math.sin(angle) * 1.3) * 0.018
}

export function makePotGeometry() {
  const geo = new THREE.LatheGeometry([...OUTER, ...INNER], 72)
  const pos = geo.attributes.position
  const colors = new Float32Array(pos.count * 3)
  const soot = new THREE.Color('#3a1c10')
  const clay = new THREE.Color('#c0663a')
  const inside = new THREE.Color('#4a2314')
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const angle = Math.atan2(z, x)
    const w = potWobble(angle, y)
    pos.setXYZ(i, x * w, y, z * w)
    // Soot from the fire low down, plain clay higher up, darker inside.
    const r = Math.hypot(x, z)
    const isInner = i % (OUTER.length + INNER.length) >= OUTER.length
    const t = THREE.MathUtils.smoothstep(y, 0.05, 0.55)
    c.copy(soot).lerp(clay, t)
    if (isInner && r < 1.06) c.lerp(inside, 0.75)
    c.offsetHSL(0, 0, simplex.noise3d(x * 6, y * 6, z * 6) * 0.035)
    colors.set([c.r, c.g, c.b], i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return weld(geo)
}

/** Lathe/sphere seams have duplicated vertices; merge them so normals are smooth across the seam. */
function weld(geo: THREE.BufferGeometry) {
  geo.deleteAttribute('normal')
  geo.deleteAttribute('uv')
  const merged = mergeVertices(geo, 1e-4)
  merged.computeVertexNormals()
  return merged
}

/** Matrices for the holes punched in the wall, each oriented to the surface normal. */
export function makeHoleTransforms() {
  const out: { matrix: THREE.Matrix4; height: number }[] = []
  // Only round the bottom, where the embers are: the fire glows through them.
  const rows = [0.06, 0.15]
  const q = new THREE.Quaternion()
  const z = new THREE.Vector3(0, 0, 1)
  rows.forEach((y, row) => {
    const count = 20
    for (let k = 0; k < count; k++) {
      const angle = ((k + (row % 2) * 0.5) / count) * Math.PI * 2
      const { r, slope } = outerRadiusAt(y)
      const rr = r * potWobble(angle, y) + 0.009
      const p = new THREE.Vector3(Math.cos(angle) * rr, y, Math.sin(angle) * rr)
      const n = new THREE.Vector3(Math.cos(angle), -slope, Math.sin(angle)).normalize()
      q.setFromUnitVectors(z, n)
      out.push({ matrix: new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1)), height: y })
    }
  })
  return out
}

/**
 * Chestnut: squashed lumpy sphere with a pointed tip and the pale flat base (hilum).
 * phiStart/phiLength let us build the two halves of the cracking one.
 */
export function makeChestnutGeometry(seed: number, phiStart = 0, phiLength = Math.PI * 2) {
  const geo = new THREE.SphereGeometry(1, 36, 26, phiStart, phiLength)
  const pos = geo.attributes.position
  const colors = new Float32Array(pos.count * 3)
  const shell = new THREE.Color('#7a3417')
  const shellHi = new THREE.Color('#a35a2a')
  const base = new THREE.Color('#c8a274')
  const c = new THREE.Color()
  const p = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i)
    const n = simplex.noise3d(p.x * 1.8 + seed, p.y * 1.8, p.z * 1.8)
    const r = 1 + n * 0.06
    let { x, y, z } = p.clone().multiplyScalar(r)
    // tip
    if (y > 0.8) {
      const k = (y - 0.8) / 0.2
      y += k * k * 0.22
      x *= 1 - k * 0.6
      z *= 1 - k * 0.6
    }
    // wide flat base
    if (y < -0.5) y = -0.5 + (y + 0.5) * 0.2
    pos.setXYZ(i, x * 1.12, y * 0.82, z * 0.72)
    // colour: glossy brown with faint vertical streaks, beige base patch
    const streak = Math.sin(Math.atan2(z, x) * 14 + n * 4) * 0.5 + 0.5
    c.copy(shell).lerp(shellHi, streak * 0.45)
    const b = THREE.MathUtils.smoothstep(-y, 0.38, 0.5)
    c.lerp(base, b)
    colors.set([c.r, c.g, c.b], i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  if (phiLength < Math.PI * 2) {
    geo.computeVertexNormals()
    return geo
  }
  return weld(geo)
}


/**
 * The lower layers of the heap, faked: a shallow dome just under the 3D chestnuts, painted with
 * packed chestnuts. One draw call instead of dozens of meshes, and it stops the empty, fire-lit
 * inside of the pot showing through the gaps, so the pot reads as full.
 */
export function makeHeapBedGeometry(radius = 1.0, dome = 0.1) {
  // RingGeometry (unlike CircleGeometry) has inner rings to bend, and planar UVs for the painting.
  const geo = new THREE.RingGeometry(0.001, radius, 48, 6)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const r = Math.hypot(x, y) / radius
    pos.setZ(i, dome * (1 - r * r) + simplex.noise(x * 3, y * 3) * 0.015)
  }
  geo.rotateX(-Math.PI / 2)
  geo.computeVertexNormals()
  return geo
}

/** Top-down painting of packed chestnuts for the bed (colour + a matching height map for bump). */
export function paintHeapBed(size = 512) {
  const colour = document.createElement('canvas')
  const height = document.createElement('canvas')
  colour.width = colour.height = height.width = height.height = size
  const c = colour.getContext('2d')!
  const h = height.getContext('2d')!
  c.fillStyle = '#1c0b05' // deep gaps between the chestnuts
  c.fillRect(0, 0, size, size)
  h.fillStyle = '#000'
  h.fillRect(0, 0, size, size)

  const rand = mulberry32(97)
  const nuts: { x: number; y: number; r: number; a: number; tone: number; base: boolean }[] = []
  // jittered grid, a little denser than touching so they overlap like a real heap
  const cells = 7
  const step = size / cells
  for (let gy = 0; gy < cells; gy++) {
    for (let gx = 0; gx < cells; gx++) {
      nuts.push({
        x: (gx + 0.5 + (rand() - 0.5) * 0.7) * step,
        y: (gy + 0.5 + (rand() - 0.5) * 0.7) * step,
        r: step * (0.52 + rand() * 0.12),
        a: rand() * Math.PI,
        tone: rand(),
        base: rand() < 0.2,
      })
    }
  }
  // back to front (top of the image is the far side), so nearer ones overlap the farther ones
  nuts.sort((p, q) => p.y - q.y)
  const shell = new THREE.Color('#7a3417')
  const hi = new THREE.Color('#a35a2a')
  const tmp = new THREE.Color()
  for (const n of nuts) {
    c.save()
    c.translate(n.x, n.y)
    c.rotate(n.a)
    // contact shadow
    c.fillStyle = 'rgba(10,3,1,0.65)'
    c.beginPath()
    c.ellipse(0, n.r * 0.12, n.r * 1.08, n.r * 0.86, 0, 0, Math.PI * 2)
    c.fill()
    // the nut: a rounded body with a little pointed tip
    const body = new Path2D()
    body.ellipse(0, 0, n.r, n.r * 0.78, 0, Math.PI * 0.15, Math.PI * 1.85)
    body.quadraticCurveTo(n.r * 1.25, 0, n.r * Math.cos(Math.PI * 0.15), n.r * 0.78 * Math.sin(Math.PI * 0.15))
    const g = c.createRadialGradient(-n.r * 0.3, -n.r * 0.3, n.r * 0.05, 0, 0, n.r * 1.1)
    tmp.copy(shell).lerp(hi, n.tone * 0.6)
    g.addColorStop(0, `#${tmp.clone().offsetHSL(0, 0, 0.12).getHexString()}`)
    g.addColorStop(0.55, `#${tmp.getHexString()}`)
    g.addColorStop(1, '#3a160a')
    c.fillStyle = g
    c.fill(body)
    // the pale flat base on some of them
    if (n.base) {
      c.fillStyle = 'rgba(200,162,116,0.4)'
      c.beginPath()
      c.ellipse(-n.r * 0.55, 0, n.r * 0.32, n.r * 0.58, 0, 0, Math.PI * 2)
      c.fill()
    }
    // glossy streak
    c.strokeStyle = 'rgba(255,214,170,0.22)'
    c.lineWidth = n.r * 0.12
    c.lineCap = 'round'
    c.beginPath()
    c.arc(0, 0, n.r * 0.55, Math.PI * 1.1, Math.PI * 1.45)
    c.stroke()
    c.restore()

    // height: a soft dome per nut, so the bump map gives each one its own rounded shading
    h.save()
    h.translate(n.x, n.y)
    h.rotate(n.a)
    h.scale(1, 0.78)
    const hg = h.createRadialGradient(0, 0, 0, 0, 0, n.r)
    hg.addColorStop(0, '#fff')
    hg.addColorStop(0.7, '#999')
    hg.addColorStop(1, 'rgba(0,0,0,0)')
    h.fillStyle = hg
    h.beginPath()
    h.arc(0, 0, n.r, 0, Math.PI * 2)
    h.fill()
    h.restore()
  }
  // the edge of the heap, against the wall, sits in shadow
  const v = c.createRadialGradient(size / 2, size / 2, size * 0.36, size / 2, size / 2, size * 0.5)
  v.addColorStop(0, 'rgba(20,8,3,0)')
  v.addColorStop(1, 'rgba(20,8,3,0.5)')
  c.fillStyle = v
  c.fillRect(0, 0, size, size)
  return { colour, height }
}

