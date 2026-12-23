import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { LAYER } from './effects'
import type { Timeline } from './timeline'

/** The layer used to photograph the children on their own. */
const PHOTO = 1
/** Where the picture goes in the drawing order: over what's behind the children, under what's in front. */
const PICTURE_ORDER = 1.5

const box = new THREE.Box3()
const corner = new THREE.Vector3()

/** The part of the screen (-1 to 1, left bottom right top) the children take up: no need to go over the rest. */
function screenBox(object: THREE.Object3D, camera: THREE.Camera, out: THREE.Vector4) {
  box.setFromObject(object)
  out.set(1, 1, -1, -1)
  for (let i = 0; i < 8; i++) {
    corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera)
    out.set(Math.min(out.x, corner.x), Math.min(out.y, corner.y), Math.max(out.z, corner.x), Math.max(out.w, corner.y))
  }
  return out.set(Math.max(out.x, -1), Math.max(out.y, -1), Math.min(out.z, 1), Math.min(out.w, 1))
}

/**
 * Solid things that only move during a reveal. While the scene rests, with only a fire or some
 * steam still going, they're photographed once and the picture is shown in their place: exactly
 * the same pixels for a fraction of the work. Effects behind them need a `renderOrder` below
 * PICTURE_ORDER, and effects in front one above it.
 *
 * `light` is how bright the scene's flickering light is right now; the picture follows it, more
 * towards the bottom, where the fire is.
 */
export function Rest({ tl, light, children }: { tl: RefObject<Timeline>; light: THREE.IUniform<number>; children: ReactNode }) {
  const { gl, scene, camera } = useThree()
  const solid = useRef<THREE.Group>(null)
  const picture = useRef<THREE.Mesh>(null)
  const photo = useRef<{ texture: THREE.FramebufferTexture; light: number } | null>(null)
  const geometry = useMemo(() => new THREE.PlaneGeometry(2, 2), [])
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        ...LAYER,
        depthTest: false,
        vertexShader: 'uniform vec4 uBox; void main() { gl_Position = vec4(mix(uBox.xy, uBox.zw, uv), 0.0, 1.0); }',
        // pixel for pixel: no filtering, so nothing softens when the picture takes over
        fragmentShader: /* glsl */ `
          uniform sampler2D uPhoto;
          uniform float uLight;
          uniform float uHeight;
          void main() {
            vec4 c = texelFetch(uPhoto, ivec2(gl_FragCoord.xy), 0);
            if (c.a == 0.0) discard;
            c.rgb *= mix(uLight, 1.0, smoothstep(0.1, 0.6, gl_FragCoord.y / uHeight));
            gl_FragColor = c;
          }`,
        uniforms: { uPhoto: { value: null }, uLight: { value: 1 }, uHeight: { value: 1 }, uBox: { value: new THREE.Vector4(-1, -1, 1, 1) } },
      }),
    [],
  )
  useEffect(
    () => () => {
      photo.current?.texture.dispose()
      photo.current = null
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame(() => {
    const s = solid.current
    const p = picture.current
    if (!s || !p) return
    const resting = tl.current.resting
    const { drawingBufferWidth: w, drawingBufferHeight: h } = gl.getContext()
    const old = photo.current
    if (resting && (!old || old.texture.image.width !== w || old.texture.image.height !== h)) {
      old?.texture.dispose()
      s.visible = true
      s.traverse((o) => o.layers.enable(PHOTO))
      const texture = new THREE.FramebufferTexture(w, h)
      camera.layers.set(PHOTO)
      gl.render(scene, camera) // painted over by the real frame, right after this
      camera.layers.set(0)
      gl.copyFramebufferToTexture(texture)
      photo.current = { texture, light: light.value }
      material.uniforms.uPhoto.value = texture
      material.uniforms.uHeight.value = h
      screenBox(s, camera, material.uniforms.uBox.value)
    } else if (!resting && old) {
      old.texture.dispose()
      photo.current = null
    }
    s.visible = !photo.current
    p.visible = !!photo.current
    if (photo.current) material.uniforms.uLight.value = 1 + (light.value / photo.current.light - 1) * 0.6
  }, -0.1) // after everything has moved

  return (
    <>
      <group ref={solid}>{children}</group>
      <mesh ref={picture} geometry={geometry} material={material} renderOrder={PICTURE_ORDER} frustumCulled={false} visible={false} />
    </>
  )
}
