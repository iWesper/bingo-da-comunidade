import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** The cage: a wire ball turning on a horizontal axle. Scene units, matching the shared camera. */
export const CAGE = { center: new THREE.Vector3(0, 1.12, 0), radius: 0.92 } as const
export const BALL_R = 0.12
/** The ball that comes out is drawn a little bigger: it's the one everyone is looking at. */
export const HERO_R = 0.17
/** Where the drawn ball comes to rest: in its dish, on the right. */
export const LAND = new THREE.Vector3(2.05, 0.03 + HERO_R, 0.45)
/** Where the number tag starts from: the middle of the ball in its dish. */
export const HERO_CENTER = LAND.clone()

/**
 * All the wires in one geometry (one draw call): rings through the axle (meridians) and
 * rings around it (parallels), like a real bingo cage.
 */
export function makeWireGeometry() {
  const R = CAGE.radius
  const tube = 0.012
  const parts: THREE.BufferGeometry[] = []
  const meridians = 8
  for (let k = 0; k < meridians; k++) {
    // a torus lies in the XY plane, so it already contains the axle (the X axis)
    const g = new THREE.TorusGeometry(R, tube, 6, 96)
    g.rotateX((k / meridians) * Math.PI)
    parts.push(g)
  }
  for (const lat of [-0.95, -0.5, 0, 0.5, 0.95]) {
    const g = new THREE.TorusGeometry(R * Math.cos(lat), tube, 6, 80)
    g.rotateY(Math.PI / 2)
    g.translate(R * Math.sin(lat), 0, 0)
    parts.push(g)
  }
  const merged = mergeGeometries(parts)!
  parts.forEach((p) => p.dispose())
  return merged
}

/** A shallow brass dish the ball lands in (lathe profile, radius by height). */
export function makeDishGeometry() {
  const pts = [
    [0.001, 0],
    [0.24, 0],
    [0.3, 0.02],
    [0.34, 0.06],
    [0.36, 0.1],
    [0.38, 0.11],
    [0.37, 0.12],
    [0.34, 0.09],
    [0.3, 0.05],
    [0.22, 0.03],
    [0.001, 0.03],
  ].map(([x, y]) => new THREE.Vector2(x, y))
  const g = new THREE.LatheGeometry(pts, 48)
  g.computeVertexNormals()
  return g
}

/**
 * Bingo-ball skin: the ball's colour with a white disc on each side, where the number would be
 * printed. Kept blank on purpose: the number arrives on the Polaroid.
 */
export function paintBallTexture(colour: string) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const ctx = c.getContext('2d')!
  ctx.fillStyle = colour
  ctx.fillRect(0, 0, 256, 128)
  // a soft sheen band, so the plastic reads as plastic
  const band = ctx.createLinearGradient(0, 0, 0, 128)
  band.addColorStop(0, 'rgba(0,0,0,0.18)')
  band.addColorStop(0.5, 'rgba(255,255,255,0.06)')
  band.addColorStop(1, 'rgba(0,0,0,0.22)')
  ctx.fillStyle = band
  ctx.fillRect(0, 0, 256, 128)
  // u = 0.25 faces +z on a SphereGeometry; u = 0.75 is the back. Ellipses undo the map's stretch.
  for (const u of [0.25, 0.75]) {
    ctx.fillStyle = '#f7f1e3'
    ctx.beginPath()
    ctx.ellipse(u * 256, 64, 30, 30, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
