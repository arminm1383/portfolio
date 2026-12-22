import { useEffect, useRef, type ReactNode } from 'react'
import Lenis from 'lenis'
import './HorizontalCarousel.css'

interface HorizontalCarouselProps {
  children: ReactNode   // the slides, laid out in a row
  className?: string
  label: string         // accessible name of the scroll region
  captureScroll?: boolean // every scroll input on the page (wheel, swipe, scroll keys) drives the carousel
  paused?: boolean        // holds the row still and ignores scroll input (e.g. while a landing tab is open)
}

// Velocity (px/ms) is projected this far ahead when a drag is released, for the throw
const THROW_MS = 220
// A press that moves less than this is a click, not a drag
const DRAG_THRESHOLD = 5

// A row of slides that scrolls sideways. The row is a native overflow-x scroller, so touch and trackpad swipes work
// as is; Lenis (horizontal) smooths it and maps the vertical mouse wheel to sideways motion. With a mouse the row can
// also be dragged and thrown, and the arrow keys step one slide at a time once it has focus.
export default function HorizontalCarousel({ children, className, label, captureScroll = false, paused = false }: HorizontalCarouselProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const pausedRef = useRef(paused)

  // Paused: Lenis stops (it swallows wheel/touch input, except inside a [data-lenis-prevent] scroller such as a tab's
  // photo column), and drags and scroll keys are ignored
  useEffect(() => {
    pausedRef.current = paused
    const lenis = lenisRef.current
    if (!lenis) return
    if (paused) lenis.stop()
    else lenis.start()
  }, [paused])

  useEffect(() => {
    const wrapper = wrapperRef.current
    const track = trackRef.current
    if (!wrapper || !track) return

    const lenis = new Lenis({
      wrapper,
      content: track,
      orientation: 'horizontal',
      gestureOrientation: 'both',
      lerp: 0.08,
      autoRaf: true,
      ...(captureScroll && { eventsTarget: window, syncTouch: true }),
    })
    lenisRef.current = lenis
    if (pausedRef.current) lenis.stop()

    // ── Mouse drag + throw ──
    let pressX = 0
    let pressScroll = 0
    let dragging = false
    let lastX = 0
    let lastT = 0
    let velocity = 0 // px/ms, positive = pointer moving right

    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - pressX
      if (!dragging && Math.abs(dx) < DRAG_THRESHOLD) return
      if (!dragging) {
        dragging = true
        wrapper.classList.add('is-dragging')
      }
      const now = performance.now()
      const dt = now - lastT
      if (dt > 0) velocity = 0.8 * ((e.clientX - lastX) / dt) + 0.2 * velocity
      lastX = e.clientX
      lastT = now
      lenis.scrollTo(pressScroll - dx, { immediate: true, force: true })
    }

    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      if (!dragging) return
      dragging = false
      wrapper.classList.remove('is-dragging')
      // A stale velocity (the pointer stopped before letting go) shouldn't throw
      if (performance.now() - lastT < 80) {
        lenis.scrollTo(lenis.targetScroll - velocity * THROW_MS, { duration: 0.9, force: true })
      }
      // The release would land as a click on the card under the pointer: swallow that one click
      const swallow = (ev: MouseEvent) => { ev.preventDefault(); ev.stopPropagation() }
      wrapper.addEventListener('click', swallow, { capture: true, once: true })
      setTimeout(() => wrapper.removeEventListener('click', swallow, { capture: true }), 0)
    }

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || pausedRef.current) return
      pressX = lastX = e.clientX
      lastT = performance.now()
      pressScroll = lenis.animatedScroll
      velocity = 0
      lenis.stop() // halt any glide in progress so the row stays under the pointer
      lenis.start()
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onUp)
    }

    // Links and images are natively draggable; that would hijack the drag
    const onDragStart = (e: DragEvent) => e.preventDefault()

    // ── Keyboard: step to the previous / next slide's left edge ──
    const step = (dir: 1 | -1) => {
      const slides = Array.from(track.children) as HTMLElement[]
      const start = slides[0]?.offsetLeft ?? 0
      const current = lenis.targetScroll
      const stops = slides.map(s => s.offsetLeft - start)
      const next = dir > 0 ? stops.find(x => x > current + 1) : [...stops].reverse().find(x => x < current - 1)
      lenis.scrollTo(next ?? (dir > 0 ? lenis.limit : 0), { duration: 0.8 })
    }
    const FORWARD = ['ArrowRight', 'ArrowDown', 'PageDown', ' ']
    const BACK = ['ArrowLeft', 'ArrowUp', 'PageUp']
    const onKey = (e: KeyboardEvent) => {
      if (pausedRef.current || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const t = e.target as HTMLElement | null
      if (t?.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return
      if (e.key === ' ' && t?.closest('button, a, [role="button"]')) return // Space activates controls
      if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault()
        lenis.scrollTo(e.key === 'Home' ? 0 : lenis.limit, { duration: 1 })
        return
      }
      const dir = FORWARD.includes(e.key) && !(e.key === ' ' && e.shiftKey) ? 1
        : BACK.includes(e.key) || (e.key === ' ' && e.shiftKey) ? -1 : 0
      if (!dir) return
      e.preventDefault()
      step(dir)
    }
    const keyTarget: HTMLElement | Window = captureScroll ? window : wrapper

    wrapper.addEventListener('pointerdown', onDown)
    wrapper.addEventListener('dragstart', onDragStart)
    keyTarget.addEventListener('keydown', onKey as EventListener)

    return () => {
      onUp()
      wrapper.removeEventListener('pointerdown', onDown)
      wrapper.removeEventListener('dragstart', onDragStart)
      keyTarget.removeEventListener('keydown', onKey as EventListener)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [captureScroll])

  return (
    <div
      ref={wrapperRef}
      className={`h-carousel${className ? ` ${className}` : ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
    >
      <div ref={trackRef} className="h-carousel-track">
        {children}
      </div>
    </div>
  )
}
