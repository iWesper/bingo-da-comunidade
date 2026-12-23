import { useEffect, useState } from 'react'
import { stats } from '../stage/stats'

/** Debug: `?fps` shows the page's frame rate, how many 3D frames were drawn and at what resolution, in a corner. */
export const SHOW_FPS = new URLSearchParams(window.location.search).has('fps')

export function FpsMeter() {
  const [text, setText] = useState('…')
  useEffect(() => {
    let raf = 0
    let frames = 0
    let t0 = performance.now()
    let worst = 0
    let last = t0
    let drawn = stats.frames
    const loop = (now: number) => {
      frames++
      worst = Math.max(worst, now - last)
      last = now
      if (now - t0 >= 1000) {
        const scene = stats.dpr === null ? '' : ` · 3D ${stats.frames - drawn}/s · dpr ${stats.dpr}`
        drawn = stats.frames
        setText(`${Math.round((frames * 1000) / (now - t0))} fps · pior ${Math.round(worst)} ms${scene}`)
        frames = 0
        worst = 0
        t0 = now
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className="pointer-events-none fixed bottom-2 left-2 z-50 rounded bg-black/70 px-2 py-1 font-mono text-xs text-lime-300">
      {text}
    </div>
  )
}
