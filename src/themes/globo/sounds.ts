import { blip, burst, noise, rnd, tagOut } from '../../sound/sfx'
import type { ThemeSounds } from '../types'

/** A rolling rumble: low filtered noise that wobbles, like a ball running along a rail. */
function roll(ctx: BaseAudioContext, out: AudioNode, t: number, dur: number, gain: number) {
  const src = ctx.createBufferSource()
  src.buffer = noise(ctx)
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = 3
  f.frequency.setValueAtTime(rnd(380, 480), t)
  f.frequency.linearRampToValueAtTime(rnd(260, 320), t + dur)
  const wob = ctx.createOscillator()
  wob.frequency.value = rnd(16, 22)
  const depth = ctx.createGain()
  depth.gain.value = gain * 0.4
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.03)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  wob.connect(depth).connect(g.gain)
  src.connect(f).connect(g).connect(out)
  src.start(t, Math.random() * 0.4, dur + 0.05)
  wob.start(t)
  wob.stop(t + dur + 0.05)
}

/** Plastic balls tumbling in a wire cage, the wires pinging now and then, and the crank's click. */
function rattle(ctx: BaseAudioContext, out: AudioNode, t0: number, dur = 1.2) {
  let t = t0
  while (t < t0 + dur) {
    const k = (t - t0) / dur
    const swell = Math.sin(Math.PI * Math.min(k * 1.1, 1)) * 0.75 + 0.25
    // hollow plastic clack
    burst(ctx, out, t, { freq: rnd(2600, 5200), q: rnd(5, 10), gain: 0.55 * swell, decay: rnd(0.015, 0.03) })
    blip(ctx, out, t, { from: rnd(1300, 1900), to: 1000, gain: 0.16 * swell, decay: 0.03 })
    // a ball hits a wire: a short metallic ping
    if (Math.random() < 0.12) blip(ctx, out, t, { from: rnd(3200, 4200), to: 3000, gain: 0.08 * swell, decay: 0.09, type: 'triangle' })
    t += rnd(0.018, 0.05)
  }
  // the crank's ratchet ticking round
  for (let c = t0 + 0.05; c < t0 + dur * 0.9; c += rnd(0.075, 0.095)) {
    burst(ctx, out, c, { freq: 1500, q: 12, gain: 0.25, decay: 0.012 })
  }
}

/** The gate lets one ball out: a knock, a clack, and it rolls off. */
function pop(ctx: BaseAudioContext, out: AudioNode, t: number) {
  blip(ctx, out, t, { from: 520, to: 300, gain: 0.8, decay: 0.07 })
  burst(ctx, out, t + 0.01, { freq: 3800, q: 4, gain: 0.5, decay: 0.025 })
  roll(ctx, out, t + 0.04, 0.32, 0.3)
}

/** It drops into the brass dish: two bounces with a ring, a little roll, then the Polaroid. */
function land(ctx: BaseAudioContext, out: AudioNode, t: number) {
  blip(ctx, out, t, { from: 760, to: 420, gain: 0.85, decay: 0.06 })
  blip(ctx, out, t, { from: 2200, to: 2150, gain: 0.12, decay: 0.35, type: 'triangle' }) // the dish rings
  const second = t + rnd(0.1, 0.14)
  blip(ctx, out, second, { from: 700, to: 450, gain: 0.35, decay: 0.05 })
  roll(ctx, out, second + 0.03, 0.25, 0.14)
  tagOut(ctx, out, t)
}

export const globoSounds: ThemeSounds = { rattle, pop, land }
