import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import './ArtifactCard.css'
import bullViews from '../assets/images/landing-bull-views.webp'
import smarthistoryIcon from '../assets/images/artifact-source-smarthistory.png'
import metIcon from '../assets/images/artifact-source-met.svg'
import { EASE_IN, EASE_OUT, SPRING, SPRING_MS, luPx, reducedMotion } from '../lib/springs'

// Source placards (Figma 2561:99032), each opening its page in a new tab
const SOURCES = [
  { key: 'smarthistory', label: 'smarthistory', icon: smarthistoryIcon, href: 'https://smarthistory.org/persepolis-the-audience-hall-of-darius-and-xerxes/' },
  { key: 'met', label: 'the met', icon: metIcon, href: 'https://www.metmuseum.org/essays/ernst-emil-herzfeld-1879-1948-in-persepolis' },
]

// Figma 2550:1307 sits just under its chip (2510:1485): 38.14 right of the chip's left edge, 10 below its bottom
const DX = 38.14
const GAP = 10

// ── Motion (the Marked "Motion" refs again: the search field folding into its icon, the stretchy dock's soft content
// swap), kept to the scale of the navbar tabs:
// · open: the card grows out of the chip (transform-origin at the chip's centre, 90% → 100%) on the snappy spring,
//   fading in from a 6px blur; the image, then the text, follow it up 4 out of a 3px blur, 40ms apart
// · close: 0.17s back toward the chip (94%), fading out
// A press mid-flight starts the other motion from wherever the card is.

// Fixed to the viewport (the landing never scrolls), placed from the chip's layout box rather than its rect, so the
// chip's hover lift and tilt don't nudge the card
function place(el: HTMLElement, chip: HTMLElement) {
  const u = luPx()
  const host = (chip.offsetParent as HTMLElement | null) ?? document.body
  const h = host.getBoundingClientRect()
  const x = h.left + chip.offsetLeft, y = h.top + chip.offsetTop
  const left = x + DX * u
  el.style.left = `${left}px`
  el.style.top = `${y + chip.offsetHeight + GAP * u}px`
  // Grow out of the chip's centre (above the card, so the origin's y is negative)
  el.style.transformOrigin = `${x + chip.offsetWidth / 2 - left}px ${-(GAP * u + chip.offsetHeight / 2)}px`
}

// ── Turntable: the capital in 8 views, 45° apart around its vertical axis, shown one at a time (a stepped turn, not a
// spin). Only 4 views are distinct: the capital is two-fold symmetric (the bulls sit back to back, so θ + 180° looks
// like θ) and mirror-symmetric, so the sprite (landing-bull-views.webp, 4 × 155×96 at 2x) holds 0°, 45°, 90° and 135°
// and the second half of the turn repeats them. Each view holds for VIEW_MS, then steps on; pressing and holding the
// statue (or focusing it) keeps it in place; dragging left or right steps through the views, one per DRAG_STEP.
const VIEWS = 8
const SPRITE_FRAMES = 4
const VIEW_MS = 700
const START_DELAY_MS = 650 // let the card finish opening on the front view first
const RESUME_MS = 450      // after a hold or drag ends
const DRAG_STEP = 16       // Figma px of horizontal drag per view

function Turntable() {
  const [view, setView] = useState(0)
  const [prev, setPrev] = useState<number | null>(null)
  const [held, setHeld] = useState(false) // pointer down on the statue
  const [focused, setFocused] = useState(false)
  const [dragging, setDragging] = useState(false)
  const viewRef = useRef(0)
  const drag = useRef<{ id: number; x: number; view: number } | null>(null)
  const resumed = useRef(false) // a hold or drag has ended at least once: resume quicker than the first start

  const show = (next: number) => {
    const v = ((next % VIEWS) + VIEWS) % VIEWS
    if (v === viewRef.current) return
    setPrev(viewRef.current)
    setView(v)
    viewRef.current = v
  }
  const showRef = useRef(show)
  useEffect(() => { showRef.current = show })

  // Auto-turn: one step every VIEW_MS while nothing holds it
  useEffect(() => {
    if (held || focused || reducedMotion()) return
    let timer = window.setTimeout(function tick() {
      if (!document.hidden) showRef.current(viewRef.current + 1)
      timer = window.setTimeout(tick, VIEW_MS)
    }, resumed.current ? RESUME_MS : START_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [held, focused])

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, x: e.clientX, view: viewRef.current }
    setHeld(true)
  }
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    // Dragging right turns the statue's front to the right, which is back through the views
    const steps = Math.trunc((e.clientX - d.x) / (DRAG_STEP * luPx()))
    if (steps !== 0) setDragging(true)
    show(d.view - steps)
  }
  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== e.pointerId) return
    drag.current = null
    resumed.current = true
    setDragging(false)
    setHeld(false)
  }
  // Keyboard focus holds it in place; a mouse press focuses it too, but that only holds it while pressed
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
    if (step === undefined) return
    e.preventDefault()
    show(viewRef.current + step)
  }

  const layer = (frame: number) => {
    const showing = view % SPRITE_FRAMES === frame
    const leaving = !showing && prev !== null && prev % SPRITE_FRAMES === frame
    return (
      <span
        key={frame}
        className={`artifact-card-view${showing ? ' is-current' : leaving ? ' is-leaving' : ''}`}
        style={{ backgroundImage: `url(${bullViews})`, '--frame': frame } as CSSProperties}
      />
    )
  }

  return (
    <div
      className={`artifact-card-media${dragging ? ' is-dragging' : ''}`}
      role="slider"
      tabIndex={0}
      aria-label="Two-headed bull, turn to see it from around"
      aria-valuemin={0}
      aria-valuemax={315}
      aria-valuenow={view * 45}
      aria-valuetext={`${view * 45}°`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onLostPointerCapture={onPointerEnd}
      onKeyDown={onKeyDown}
      onFocus={e => setFocused(e.currentTarget.matches(':focus-visible'))}
      onBlur={() => { resumed.current = true; setFocused(false) }}
      onDragStart={e => e.preventDefault()}
    >
      {Array.from({ length: SPRITE_FRAMES }, (_, f) => layer(f))}
    </div>
  )
}

interface PanelProps {
  id: string
  anchor: RefObject<HTMLElement | null>
  closing: boolean
  onClosed: () => void
}

function Panel({ id, anchor, closing, onClosed }: PanelProps) {
  const ref = useRef<HTMLElement>(null)
  const running = useRef<Animation[]>([])
  const onClosedRef = useRef(onClosed)
  useEffect(() => { onClosedRef.current = onClosed })

  useLayoutEffect(() => {
    const el = ref.current, chip = anchor.current
    if (!el || !chip) return
    const cs = getComputedStyle(el)
    const midFlight = running.current.some(a => a.playState === 'running')
    const from = { transform: cs.transform === 'none' ? 'scale(1)' : cs.transform, opacity: cs.opacity, filter: cs.filter }
    running.current.forEach(a => a.cancel())
    const reduced = reducedMotion(), u = luPx()

    if (!closing) {
      place(el, chip)
      const start = midFlight ? from : reduced
        ? { transform: 'scale(1)', opacity: '0', filter: 'none' }
        : { transform: 'scale(0.9)', opacity: '0', filter: 'blur(6px)' }
      const anims = [
        el.animate([{ transform: start.transform }, { transform: 'scale(1)' }], { duration: reduced ? 1 : SPRING_MS, easing: SPRING }),
        el.animate([{ opacity: start.opacity, filter: start.filter }, { opacity: 1, filter: 'blur(0px)' }], { duration: reduced ? 160 : 200, easing: EASE_OUT }),
      ]
      if (!midFlight && !reduced) {
        el.querySelectorAll<HTMLElement>('.artifact-card-media, .artifact-card-text').forEach((part, i) => {
          anims.push(part.animate(
            [{ opacity: 0, transform: `translateY(${4 * u}px)`, filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0px)' }],
            { duration: 300, delay: 40 * (i + 1), easing: EASE_OUT, fill: 'backwards' },
          ))
        })
      }
      running.current = anims
      return
    }

    const end = reduced
      ? { transform: 'scale(1)', opacity: 0, filter: 'none' }
      : { transform: 'scale(0.94)', opacity: 0, filter: 'blur(4px)' }
    const out = el.animate([from, end], { duration: reduced ? 140 : 170, easing: EASE_IN, fill: 'forwards' })
    out.onfinish = () => onClosedRef.current()
    running.current = [out]
  }, [closing, anchor])

  // Follow the chip when the window resizes (every landing size is in --lu, so the chip moves with it)
  useEffect(() => {
    const onResize = () => { if (ref.current && anchor.current) place(ref.current, anchor.current) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [anchor])

  useEffect(() => () => running.current.forEach(a => a.cancel()), [])

  return (
    <section
      ref={ref}
      id={id}
      className="artifact-card"
      aria-label="Two-headed bull"
      aria-hidden={closing || undefined}
      inert={closing}
    >
      <Turntable />
      <div className="artifact-card-text">
        <div className="artifact-card-copy">
          <div className="artifact-card-heading">
            <p className="artifact-card-meta"><em>artist unknown</em> · c. 515–465 bce</p>
            <h2 className="artifact-card-title">two-headed bull</h2>
            <p className="artifact-card-place">persepolis, iran</p>
          </div>
          <p className="artifact-card-note">
            crowned the columns of apadana hall, representing strength and stability
          </p>
        </div>
        <ul className="artifact-card-sources" aria-label="Sources">
          {SOURCES.map(s => (
            <li key={s.key}>
              <a className="artifact-card-source" href={s.href} target="_blank" rel="noopener noreferrer">
                <span className={`artifact-card-source-icon artifact-card-source-icon--${s.key}`} aria-hidden>
                  <img src={s.icon} alt="" draggable={false} />
                </span>
                <span className="artifact-card-source-label">{s.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

interface ArtifactCardProps {
  id: string
  open: boolean
  anchor: RefObject<HTMLElement | null> // the intro chip it opens from (and toggles it)
  onDismiss: () => void
}

// The intro chip's card (Figma 2550:1307, updated by 2561:99032). Stays mounted while it closes, so it can fade back into the chip. While it's
// open, a press anywhere outside it (other than its chip, which toggles it itself) or Escape closes it.
export default function ArtifactCard({ id, open, anchor, onDismiss }: ArtifactCardProps) {
  const [shown, setShown] = useState(open)
  const [prevOpen, setPrevOpen] = useState(open)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) setShown(true)
  }

  const onDismissRef = useRef(onDismiss)
  useEffect(() => { onDismissRef.current = onDismiss })

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node | null
      if (!t || document.getElementById(id)?.contains(t) || anchor.current?.contains(t)) return
      onDismissRef.current()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (document.getElementById(id)?.contains(document.activeElement)) anchor.current?.focus()
      onDismissRef.current()
    }
    document.addEventListener('pointerdown', onDown, true)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown, true)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, id, anchor])

  if (!shown) return null
  return <Panel id={id} anchor={anchor} closing={!open} onClosed={() => setShown(false)} />
}
