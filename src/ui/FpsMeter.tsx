import { useEffect, useState } from 'react'

/** Debug: `?fps` shows the real frame rate (and the 3D render resolution) in a corner. */
export const SHOW_FPS = new URLSearchParams(window.location.search).has('fps')

export function FpsMeter() {
  const [text, setText] = useState('…')
  useEffect(() => {
    let raf = 0
    let frames = 0
    let t0 = performance.now()
    let worst = 0
    let last = t0
    const loop = (now: number) => {
      frames++
      worst = Math.max(worst, now - last)
      last = now
      if (now - t0 >= 1000) {
        const dpr = (window as unknown as { __dpr?: number }).__dpr
        setText(`${Math.round((frames * 1000) / (now - t0))} fps · pior ${Math.round(worst)} ms${dpr ? ` · dpr ${dpr}` : ''}`)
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
