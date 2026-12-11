import { useEffect, useState } from 'react'

/** Matches --pw in index.css: the panel takes 26rem, or 42% of a narrower screen. */
const panelWidth = () => {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
  return { pw: Math.min(26 * rem, 0.42 * window.innerWidth), wide: window.innerWidth >= 48 * rem }
}

/**
 * How much the stage shrinks to sit beside the Personalizar panel, so it stays a
 * whole, true-to-life preview. 1 when the panel is closed, or on a phone, where
 * the panel takes the whole screen instead.
 */
export function usePreviewScale(on: boolean): number {
  const [scale, setScale] = useState(1)
  useEffect(() => {
    if (!on) {
      setScale(1)
      return
    }
    const measure = () => {
      const { pw, wide } = panelWidth()
      setScale(wide ? (window.innerWidth - pw) / window.innerWidth : 1)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [on])
  return scale
}
