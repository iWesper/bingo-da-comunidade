import type { ThemeSounds } from '../themes/types'
import { fanfare } from './sfx'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let revealBus: GainNode | null = null

function audio() {
  if (!ctx) {
    ctx = new AudioContext()
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -10
    comp.ratio.value = 6
    // Brick-wall limiter after the glue compressor: nothing reaches the PA above -1 dBFS.
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -1
    limiter.knee.value = 0
    limiter.ratio.value = 20
    limiter.attack.value = 0.001
    limiter.release.value = 0.1
    master = ctx.createGain()
    master.gain.value = 0.9
    master.connect(comp).connect(limiter).connect(ctx.destination)
  }
  // Browsers start audio suspended until a user gesture; every key press/click is one.
  if (ctx.state === 'suspended') void ctx.resume()
  return { ctx, master: master! }
}

/** Call from a click/keypress so the browser allows audio later. */
export function unlockAudio() {
  audio()
}

/** A fresh bus per reveal, so skipping can silence just the reveal. */
function newRevealBus() {
  const { ctx, master } = audio()
  stopReveal()
  revealBus = ctx.createGain()
  revealBus.connect(master)
  return { ctx, bus: revealBus }
}

export function stopReveal() {
  if (!revealBus || !ctx) return
  const bus = revealBus
  bus.gain.setTargetAtTime(0, ctx.currentTime, 0.015)
  setTimeout(() => bus.disconnect(), 300)
  revealBus = null
}

export const sound = {
  rattle(cues: ThemeSounds, dur: number) {
    const { ctx, bus } = newRevealBus()
    cues.rattle(ctx, bus, ctx.currentTime + 0.01, dur)
  },
  pop(cues: ThemeSounds) {
    if (!revealBus) newRevealBus()
    cues.pop(ctx!, revealBus!, ctx!.currentTime + 0.005)
  },
  land(cues: ThemeSounds) {
    if (!revealBus) newRevealBus()
    cues.land(ctx!, revealBus!, ctx!.currentTime + 0.005)
  },
  fanfare() {
    const { ctx, master } = audio()
    fanfare(ctx, master, ctx.currentTime + 0.02)
  },
}
