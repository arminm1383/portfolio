import { useEffect, useRef } from 'react'
import './CustomCursor.css'
import cursorCsIcon from '../assets/images/cursor-cs-icon.svg'
import cursorSoonIcon from '../assets/images/cursor-soon-icon.svg'
import cursorDevpostIcon from '../assets/images/cursor-devpost-icon.svg'
import cursorBadge from '../assets/images/cursor-badge.svg'

const EASE = 0.55
// Same query as the CSS: only devices with a precise, hovering pointer get the custom cursor
const FINE_POINTER = '(hover: hover) and (pointer: fine)'

// Clicks on these do something, so they don't spin the cursor. React handlers leave no trace in the DOM, so
// anything clickable without a native role must carry one of these (or data-cursor).
const INTERACTIVE = 'a[href], button, input, select, textarea, label, summary, video[controls], audio[controls], ' +
  '[role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="checkbox"], [role="switch"], [role="slider"], ' +
  '[contenteditable=""], [contenteditable="true"], [data-cursor]'

// The click spin is a damped spring (Figma Cursor 2526:79480 turning a full 360): ζ ≈ 0.72, so it overshoots
// ~3.8% (~14°) and winds back, peaking at ~0.26s and settling by ~0.55s. Integrated once per spin and played
// as linear keyframes, so it stays on the compositor. The badge squashes a little in proportion to its speed.
const SPRING = { stiffness: 300, damping: 25, mass: 1 }
const SQUASH = 0.1
const STEP = 1 / 120

function springKeyframes(from: number, to: number, v0: number) {
  const frames: { angle: number; speed: number }[] = []
  let x = from, v = v0, t = 0
  for (;;) {
    frames.push({ angle: x, speed: Math.abs(v) })
    if (t > 0.1 && Math.abs(to - x) < 0.05 && Math.abs(v) < 2) break
    if (t > 2) break
    const a = (-SPRING.stiffness * (x - to) - SPRING.damping * v) / SPRING.mass
    v += a * STEP
    x += v * STEP
    t += STEP
  }
  frames.push({ angle: to, speed: 0 })
  return frames
}

export default function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null)
  const badgeRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const el = ref.current
    const badge = badgeRef.current
    const query = window.matchMedia(FINE_POINTER)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!el || !badge) return

    let spin: Animation | undefined
    let spinFrames: { angle: number; speed: number }[] = []
    let spinTarget = 0

    // A click on something with no click effect spins the badge. A second click mid-spin keeps the current
    // angle and velocity and winds on to the next full turn, so it never jumps.
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || reducedMotion.matches || el.dataset.variant !== 'default') return
      if ((e.target as Element | null)?.closest?.(INTERACTIVE)) return
      if (window.getSelection()?.toString()) return
      let from = 0, v0 = 0
      if (spin && spin.playState === 'running' && spinFrames.length > 1) {
        const i = Math.min(spinFrames.length - 1, Math.floor(((spin.currentTime as number) / 1000) / STEP))
        from = spinFrames[i].angle
        const next = spinFrames[Math.min(spinFrames.length - 1, i + 1)].angle
        v0 = (next - from) / STEP
        spinTarget += 360
      } else {
        spinTarget = 360
      }
      spin?.cancel()
      spinFrames = springKeyframes(from, spinTarget, v0)
      const peak = Math.max(...spinFrames.map(f => f.speed)) || 1
      spin = badge.animate(
        spinFrames.map(f => ({ transform: `rotate(${f.angle}deg) scale(${1 - SQUASH * (f.speed / peak)})` })),
        { duration: (spinFrames.length - 1) * STEP * 1000, easing: 'linear' },
      )
      spin.onfinish = () => { spin = undefined; spinTarget = 0 }
    }

    let mouseX = 0, mouseY = 0
    let x = 0, y = 0
    let rafId: number | undefined
    let shown = false

    // Eases toward the mouse, then sleeps once it has caught up (no per-frame work while the mouse is still)
    const tick = () => {
      x += (mouseX - x) * EASE
      y += (mouseY - y) * EASE
      if (Math.abs(mouseX - x) < 0.1 && Math.abs(mouseY - y) < 0.1) {
        x = mouseX
        y = mouseY
        rafId = undefined
      } else {
        rafId = requestAnimationFrame(tick)
      }
      el.style.transform = `translate(${x}px, ${y}px)`
    }

    // Shown (and the native cursor hidden) only from the first real mouse movement, starting where the
    // mouse is, so it never flashes at (0,0)
    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
      if (shown) {
        if (rafId === undefined) rafId = requestAnimationFrame(tick)
        return
      }
      shown = true
      x = mouseX
      y = mouseY
      el.classList.add('custom-cursor--active')
      document.documentElement.classList.add('has-custom-cursor')
      rafId = requestAnimationFrame(tick)
    }

    const onOver = (e: MouseEvent) => {
      const card = (e.target as Element)?.closest('[data-cursor]')
      const variant = card?.getAttribute('data-cursor') ?? 'default'
      if (el.dataset.variant === variant) return
      el.dataset.variant = variant
      const layer = el.querySelector<HTMLElement>(`.cursor-layer[data-for="${variant}"]`)
      if (layer) el.style.setProperty('--cursor-pill-w', `${layer.offsetWidth}px`)
    }

    const start = () => {
      window.addEventListener('mousemove', onMove, { passive: true })
      document.addEventListener('mouseover', onOver, { passive: true })
      document.addEventListener('click', onClick)
    }

    const stop = () => {
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseover', onOver)
      document.removeEventListener('click', onClick)
      spin?.cancel()
      if (rafId !== undefined) cancelAnimationFrame(rafId)
      rafId = undefined
      shown = false
      el.classList.remove('custom-cursor--active')
      document.documentElement.classList.remove('has-custom-cursor')
    }

    // Follow the device: e.g. a tablet that gains or loses a trackpad
    const onChange = () => (query.matches ? start() : stop())
    if (query.matches) start()
    query.addEventListener('change', onChange)

    return () => {
      query.removeEventListener('change', onChange)
      stop()
    }
  }, [])

  return (
    <div ref={ref} className="custom-cursor" data-variant="default" aria-hidden>
      <img ref={badgeRef} src={cursorBadge} className="cursor-badge" alt="" draggable={false} />
      <div className="cursor-pill">
        <div className="cursor-layer cursor-layer--cs" data-for="case-study">
          <img src={cursorCsIcon} className="cursor-icon" alt="" />
          <span className="cursor-label">view case study</span>
        </div>
        <div className="cursor-layer cursor-layer--soon" data-for="coming-soon">
          <img src={cursorSoonIcon} className="cursor-icon" alt="" />
          <span className="cursor-label">coming soon</span>
        </div>
        <div className="cursor-layer cursor-layer--devpost" data-for="devpost">
          <img src={cursorDevpostIcon} className="cursor-icon" alt="" />
          <span className="cursor-label">view devpost</span>
        </div>
      </div>
    </div>
  )
}
