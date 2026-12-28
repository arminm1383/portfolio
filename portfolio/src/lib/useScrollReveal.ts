import { useEffect, useRef, useState } from 'react'

// Scroll-reveal for fixed top bars: hidden while scrolling down, revealed on
// scroll-up once past 120px. With showAtTop it is also shown near the top (≤80px).
// With idleMs it also comes back once scrolling has paused that long.
export function useScrollReveal(showAtTop: boolean, idleMs?: number): boolean {
  const [visible, setVisible] = useState(showAtTop)
  const lastY = useRef(0)

  useEffect(() => {
    lastY.current = window.scrollY
    let idle = 0

    function onScroll() {
      const y = window.scrollY
      const scrollingUp = y < lastY.current
      setVisible(showAtTop ? (y <= 80 || (y > 120 && scrollingUp)) : (y > 120 && scrollingUp))
      lastY.current = y
      if (idleMs) {
        window.clearTimeout(idle)
        idle = window.setTimeout(() => setVisible(true), idleMs)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(idle)
    }
  }, [showAtTop, idleMs])

  return visible
}
