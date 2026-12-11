/**
 * Procedural sound effects. Pure Web Audio, no files, so they work offline.
 * The building blocks are shared; each theme has its own reveal cues (the Castanhas ones live
 * here, others next to their theme), and the bell and fanfare are the same for all.
 * Every function schedules onto (ctx, out) starting at time t, which also lets
 * them render in an OfflineAudioContext for previews/tests.
 */

const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>()
export function noise(ctx: BaseAudioContext) {
  let buf = noiseCache.get(ctx)
  if (!buf) {
    buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    noiseCache.set(ctx, buf)
  }
  return buf
}

/** Short filtered noise burst with an exponential tail. */
export function burst(
  ctx: BaseAudioContext,
  out: AudioNode,
  t: number,
  o: { freq: number; q: number; gain: number; decay: number; type?: BiquadFilterType },
) {
  const src = ctx.createBufferSource()
  src.buffer = noise(ctx)
  const f = ctx.createBiquadFilter()
  f.type = o.type ?? 'bandpass'
  f.frequency.value = o.freq
  f.Q.value = o.q
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(o.gain, t + 0.002)
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.decay)
  src.connect(f).connect(g).connect(out)
  src.start(t, Math.random() * 0.5, o.decay + 0.05)
}

/** Pitched blip with a pitch glide — the "body" of a knock or a pop. */
export function blip(
  ctx: BaseAudioContext,
  out: AudioNode,
  t: number,
  o: { from: number; to: number; gain: number; decay: number; type?: OscillatorType },
) {
  const osc = ctx.createOscillator()
  osc.type = o.type ?? 'sine'
  osc.frequency.setValueAtTime(o.from, t)
  osc.frequency.exponentialRampToValueAtTime(o.to, t + o.decay)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(o.gain, t + 0.003)
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.decay)
  osc.connect(g).connect(out)
  osc.start(t)
  osc.stop(t + o.decay + 0.05)
}

// ---------- Castanhas: the clay roaster ----------

/** Chestnuts clattering in a clay pot, swelling then settling. */
export function rattle(ctx: BaseAudioContext, out: AudioNode, t0: number, dur = 1.2) {
  let t = t0
  while (t < t0 + dur) {
    const k = (t - t0) / dur
    const swell = Math.sin(Math.PI * Math.min(k * 1.15, 1)) * 0.8 + 0.2
    // hard shell-on-clay clack
    burst(ctx, out, t, { freq: 1800 + Math.random() * 2600, q: 6 + Math.random() * 6, gain: 0.9 * swell, decay: 0.03 + Math.random() * 0.03 })
    blip(ctx, out, t, { from: 900 + Math.random() * 700, to: 500, gain: 0.22 * swell, decay: 0.035 })
    // now and then the whole pot thuds on the fire
    if (Math.random() < 0.18) blip(ctx, out, t, { from: 220, to: 120, gain: 0.6 * swell, decay: 0.12 })
    t += 0.022 + Math.random() * 0.05
  }
}

/** The chestnut jumping out: a cork-like "pok" and a rising whoosh. */
export function pop(ctx: BaseAudioContext, out: AudioNode, t: number) {
  blip(ctx, out, t, { from: 260, to: 720, gain: 1, decay: 0.08 })
  burst(ctx, out, t, { freq: 3000, q: 1, gain: 0.6, decay: 0.025, type: 'highpass' })
  const src = ctx.createBufferSource()
  src.buffer = noise(ctx)
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = 2.5
  f.frequency.setValueAtTime(500, t)
  f.frequency.exponentialRampToValueAtTime(2600, t + 0.4)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.5, t + 0.15)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5)
  src.connect(f).connect(g).connect(out)
  src.start(t, 0, 0.55)
}

// ---------- crack: textured and different every time ----------

const crackleCache = new WeakMap<BaseAudioContext, AudioBuffer[]>()
/**
 * Sparse random impulses (not smooth white noise): filtered, they sound like shell
 * fibres snapping. A few different buffers so the grain pattern varies too.
 */
function crackle(ctx: BaseAudioContext) {
  let bufs = crackleCache.get(ctx)
  if (!bufs) {
    bufs = Array.from({ length: 3 }, () => {
      const len = Math.floor(ctx.sampleRate * 0.4)
      const buf = ctx.createBuffer(1, len, ctx.sampleRate)
      const d = buf.getChannelData(0)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.03 // faint floor
      const grains = Math.floor(0.4 * (250 + Math.random() * 250))
      for (let g = 0; g < grains; g++) {
        const at = Math.floor(Math.random() * (len - 4))
        const amp = Math.pow(Math.random(), 2.5) * (Math.random() < 0.5 ? -1 : 1)
        const w = 1 + Math.floor(Math.random() * 3)
        for (let k = 0; k < w; k++) d[at + k] += amp * (1 - k / w)
      }
      return buf
    })
    crackleCache.set(ctx, bufs)
  }
  return bufs[Math.floor(Math.random() * bufs.length)]
}

const curves = new Map<number, Float32Array<ArrayBuffer>>()
/** Soft-clip distortion: adds grit to a transient. */
function grit(ctx: BaseAudioContext, out: AudioNode, drive: number) {
  const key = Math.round(drive)
  let curve = curves.get(key)
  if (!curve) {
    curve = new Float32Array(1024)
    for (let i = 0; i < curve.length; i++) {
      const x = (i / (curve.length - 1)) * 2 - 1
      curve[i] = Math.tanh(x * key) / Math.tanh(key)
    }
    curves.set(key, curve)
  }
  const ws = ctx.createWaveShaper()
  ws.curve = curve
  ws.oversample = '2x'
  ws.connect(out)
  return ws
}

export const rnd = (a: number, b: number) => a + Math.random() * (b - a)

/** Filtered crackle with an envelope: the gritty "texture" layer. */
function crackleBurst(
  ctx: BaseAudioContext,
  out: AudioNode,
  t: number,
  o: { freq: number; q: number; gain: number; attack: number; decay: number; type?: BiquadFilterType },
) {
  const src = ctx.createBufferSource()
  src.buffer = crackle(ctx)
  src.playbackRate.value = rnd(0.85, 1.25)
  const f = ctx.createBiquadFilter()
  f.type = o.type ?? 'bandpass'
  f.frequency.value = o.freq
  f.Q.value = o.q
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(o.gain, t + o.attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.attack + o.decay)
  src.connect(f).connect(g).connect(grit(ctx, out, 3))
  src.start(t, rnd(0, 0.15), o.attack + o.decay + 0.05)
}

/** One hard snap: distorted noise transient plus a woody resonance from the shell. */
function snap(ctx: BaseAudioContext, out: AudioNode, t: number, gain: number) {
  const src = ctx.createBufferSource()
  src.buffer = noise(ctx)
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = rnd(1800, 5200)
  f.Q.value = rnd(0.7, 1.8)
  const g = ctx.createGain()
  const d = rnd(0.008, 0.022)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.0008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  src.connect(f).connect(g).connect(grit(ctx, out, 5))
  src.start(t, Math.random() * 0.5, d + 0.02)
  // woody "tok": a ringing band of the same impulse
  const body = ctx.createBufferSource()
  body.buffer = noise(ctx)
  const bf = ctx.createBiquadFilter()
  bf.type = 'bandpass'
  bf.frequency.value = rnd(380, 950)
  bf.Q.value = rnd(8, 16)
  const bg = ctx.createGain()
  const bd = rnd(0.035, 0.07)
  bg.gain.setValueAtTime(0.0001, t)
  bg.gain.exponentialRampToValueAtTime(gain * 2.2, t + 0.001)
  bg.gain.exponentialRampToValueAtTime(0.0001, t + bd)
  body.connect(bf).connect(bg).connect(out)
  body.start(t, Math.random() * 0.5, bd + 0.02)
}

type CrackFlavour = 'snap' | 'double' | 'crunch' | 'split'
const FLAVOURS: CrackFlavour[] = ['snap', 'double', 'crunch', 'split']
let lastFlavour: CrackFlavour | null = null
const BELL_NOTES = [1046.5, 1174.7, 1318.5, 1568, 1760] // C6 D6 E6 G6 A6, pentatonic so any one sounds right

/**
 * Shell cracking open, then a soft bell as the number appears.
 * Every call picks a different flavour (never the same twice running) and randomises
 * timing, pitch and filters, so 60 draws a night don't sound like one sample on repeat.
 */
export function crack(ctx: BaseAudioContext, out: AudioNode, t: number, flavour?: CrackFlavour) {
  const t0 = t
  const pool = FLAVOURS.filter((f) => f !== lastFlavour)
  const kind = flavour ?? pool[Math.floor(Math.random() * pool.length)]
  lastFlavour = kind
  let tail = t

  if (kind === 'split') {
    // the shell creaks under the heat before it gives
    crackleBurst(ctx, out, t, { freq: rnd(2500, 4000), q: 1.2, gain: 0.25, attack: 0.07, decay: 0.03, type: 'highpass' })
    t += 0.09
  }

  const hits = kind === 'double' ? [0, rnd(0.06, 0.09)] : kind === 'snap' ? [0] : [0, rnd(0.012, 0.025), rnd(0.03, 0.05)]
  hits.forEach((dt, i) => snap(ctx, out, t + dt + rnd(0, 0.004), (i === 0 ? 0.9 : rnd(0.45, 0.75)) * rnd(0.85, 1)))
  tail = t + hits.at(-1)!

  // fibrous crunch as it splits; long and gritty for "crunch", a short rasp otherwise
  crackleBurst(ctx, out, tail + 0.004, {
    freq: rnd(1200, 2600),
    q: rnd(0.8, 1.6),
    gain: kind === 'crunch' ? 0.8 : 0.45,
    attack: 0.003,
    decay: kind === 'crunch' ? rnd(0.12, 0.18) : rnd(0.04, 0.08),
  })
  // a few loose flakes
  for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) {
    burst(ctx, out, tail + rnd(0.03, 0.16), { freq: rnd(3000, 7000), q: 2, gain: rnd(0.05, 0.14), decay: 0.012 })
  }

  tagOut(ctx, out, t0)
}

/**
 * Shared by every theme, from the moment the hero lands: the Polaroid flicks out (TAG.leave)
 * and a soft bell rings as it lands in its slot (TAG.land).
 */
export function tagOut(ctx: BaseAudioContext, out: AudioNode, t0: number) {
  flick(ctx, out, t0 + 0.12)
  bell(ctx, out, t0 + 0.68, BELL_NOTES[Math.floor(Math.random() * BELL_NOTES.length)], 0.26, 1.5)
}

/** A slip of paper flicked into the air: a quick rising swish. */
function flick(ctx: BaseAudioContext, out: AudioNode, t: number) {
  const src = ctx.createBufferSource()
  src.buffer = noise(ctx)
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = 3
  f.frequency.setValueAtTime(rnd(1400, 1900), t)
  f.frequency.exponentialRampToValueAtTime(rnd(4500, 6000), t + 0.18)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.16, t + 0.05)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24)
  src.connect(f).connect(g).connect(out)
  src.start(t, Math.random() * 0.5, 0.3)
}

export function bell(ctx: BaseAudioContext, out: AudioNode, t: number, freq: number, gain: number, decay: number) {
  for (const [ratio, g] of [[1, 1], [2.01, 0.35], [3.02, 0.12]] as const) {
    const osc = ctx.createOscillator()
    osc.frequency.value = freq * ratio
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(gain * g, t + 0.004)
    env.gain.exponentialRampToValueAtTime(0.0001, t + decay / ratio)
    osc.connect(env).connect(out)
    osc.start(t)
    osc.stop(t + decay + 0.05)
  }
}

/** Brass section voice: stacked saws with a filter that "blats" open on the attack, no tremolo. */
function brass(ctx: BaseAudioContext, out: AudioNode, t: number, freq: number, dur: number, gain: number) {
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.Q.value = 1.2
  lp.frequency.setValueAtTime(350, t)
  lp.frequency.exponentialRampToValueAtTime(3800, t + 0.045)
  lp.frequency.exponentialRampToValueAtTime(1700, t + 0.3)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.025)
  g.gain.exponentialRampToValueAtTime(gain * 0.7, t + 0.2)
  g.gain.setValueAtTime(gain * 0.7, t + Math.max(dur - 0.15, 0.2))
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  for (const cents of [-6, 0, 5]) {
    const o = ctx.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = freq
    o.detune.value = cents
    // tiny pitch scoop into the note, like a real player
    o.detune.setValueAtTime(cents - 30, t)
    o.detune.linearRampToValueAtTime(cents, t + 0.06)
    o.connect(lp)
    o.start(t)
    o.stop(t + dur + 0.05)
  }
  lp.connect(g).connect(out)
}

function brassChord(ctx: BaseAudioContext, out: AudioNode, t: number, freqs: number[], dur: number, gain: number) {
  freqs.forEach((f) => brass(ctx, out, t, f, dur, gain))
}

/** Bass drum: pitched thump. */
function kick(ctx: BaseAudioContext, out: AudioNode, t: number, gain = 0.9) {
  blip(ctx, out, t, { from: 140, to: 45, gain, decay: 0.45 })
  burst(ctx, out, t, { freq: 180, q: 1, gain: gain * 0.4, decay: 0.08, type: 'lowpass' })
}

/** Snare hit: noise crack plus a short tonal body. */
function snare(ctx: BaseAudioContext, out: AudioNode, t: number, gain: number) {
  burst(ctx, out, t, { freq: 2200, q: 0.7, gain, decay: 0.09 })
  blip(ctx, out, t, { from: 240, to: 180, gain: gain * 0.35, decay: 0.06, type: 'triangle' })
}

/** Tambourine shake: bright jingles. */
function jingle(ctx: BaseAudioContext, out: AudioNode, t: number, gain: number) {
  burst(ctx, out, t, { freq: 8500, q: 3, gain, decay: 0.07 })
  burst(ctx, out, t + 0.012, { freq: 10500, q: 3, gain: gain * 0.7, decay: 0.06 })
}

/** Foguete: the whistling rocket every Portuguese festa sets off, then the bang and crackle. */
function foguete(ctx: BaseAudioContext, out: AudioNode, t: number, bangAt: number) {
  const o = ctx.createOscillator()
  o.frequency.setValueAtTime(700, t)
  o.frequency.exponentialRampToValueAtTime(2600, bangAt)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.06, t + 0.15)
  g.gain.exponentialRampToValueAtTime(0.0001, bangAt)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(bangAt + 0.02)
  // bang
  burst(ctx, out, bangAt, { freq: 1400, q: 0.6, gain: 0.9, decay: 0.5, type: 'lowpass' })
  blip(ctx, out, bangAt, { from: 90, to: 35, gain: 0.7, decay: 0.5 })
  // crackle as it bursts
  for (let i = 0; i < 18; i++) {
    const ct = bangAt + 0.12 + Math.random() * 0.55
    burst(ctx, out, ct, { freq: 3000 + Math.random() * 4000, q: 2, gain: 0.08 + Math.random() * 0.12, decay: 0.02 })
  }
}

/**
 * Festa fanfare (~2.4s): snare roll builds, brass "ta-daaa" with bass drum, crash and tambourine,
 * then a foguete whistles up and bangs.
 */
export function fanfare(ctx: BaseAudioContext, dest: AudioNode, t: number) {
  const out = ctx.createGain()
  out.gain.value = 0.7
  out.connect(dest)
  // snare roll crescendo
  const roll = 0.5
  for (let dt = 0; dt < roll; dt += 0.028) snare(ctx, out, t + dt, 0.08 + (dt / roll) * 0.35)

  const hit1 = t + roll
  const hit2 = hit1 + 0.2
  // "ta-" : short G major pickup
  brassChord(ctx, out, hit1, [196, 293.66, 392, 493.88], 0.17, 0.07)
  snare(ctx, out, hit1, 0.5)
  // "-daaa": big held C major, wide voicing
  brassChord(ctx, out, hit2, [130.81, 196, 261.63, 329.63, 392, 523.25], 1.1, 0.07)
  kick(ctx, out, hit2)
  burst(ctx, out, hit2, { freq: 5500, q: 0.4, gain: 0.35, decay: 1.4, type: 'highpass' }) // crash
  // tambourine keeps the party going over the held chord
  for (let i = 0; i < 8; i++) jingle(ctx, out, hit2 + 0.12 + i * 0.12, i % 2 ? 0.12 : 0.22)
  kick(ctx, out, hit2 + 0.48, 0.5)

  // and a foguete on top
  foguete(ctx, out, hit2 + 0.35, hit2 + 1.0)
}
