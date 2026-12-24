import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import './LandingTab.css'
import chevron from '../assets/images/landing-tab-chevron.svg'
import LoopVideo from './LoopVideo'
import { ABOUT_COLUMNS, ICON_FOR, PLAY_COLUMNS, TABS, type TabKey } from '../lib/landingTabs'
import { EASE_IN, EASE_OUT, SPRING, SPRING_MS, luPx, reducedMotion } from '../lib/springs'

const lu = (n: number) => `calc(${n} * var(--lu))`

// ── Motion (after the Marked "Motion" refs: the stretchy dock that swaps its card's content in place, the search
// field that folds back into its icon). Small and quick, so a click feels answered rather than staged:
// · open: the panel rises 12 out of its navbar icon from 96% (transform-origin under the icon, so it grows toward
//   it) on the navbar's snappy spring, while it fades in from a 6px blur
// · switch (About ↔ Play): the panel stays; it gives a tiny stretch from the new icon (99% → 100%) and the new
//   content fades up out of a 4px blur
// · close: a quick 0.18s drop back toward the icon (97%, 8 down), fading out
// A press mid-flight starts the other motion from wherever the panel is.
const REST = 'translateY(0px) scale(1)'

// Pin the panel's transform-origin to the centre of the tab's navbar icon, so scaling moves it toward / away from it
function originAtIcon(el: HTMLElement, tab: TabKey) {
  const icon = document.querySelector(`.landing-navbar-icon--${ICON_FOR[tab]}`)
  if (!icon) return
  const p = el.getBoundingClientRect(), i = icon.getBoundingClientRect()
  // getBoundingClientRect includes a running scale; offsetWidth/Height don't, so map back to the untransformed box
  const sx = p.width / el.offsetWidth || 1, sy = p.height / el.offsetHeight || 1
  el.style.transformOrigin = `${(i.left + i.width / 2 - p.left) / sx}px ${(i.top + i.height / 2 - p.top) / sy}px`
}

function TabPanel({ tab, closing, onClosed }: { tab: TabKey; closing: boolean; onClosed: () => void }) {
  const ref = useRef<HTMLElement>(null)
  const running = useRef<Animation[]>([])
  const onClosedRef = useRef(onClosed)
  useEffect(() => { onClosedRef.current = onClosed })
  const shownTab = useRef(tab)

  // Open / close
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const cs = getComputedStyle(el)
    const midFlight = running.current.some(a => a.playState === 'running')
    const from = { transform: cs.transform === 'none' ? REST : cs.transform, opacity: cs.opacity, filter: cs.filter }
    running.current.forEach(a => a.cancel())
    const reduced = reducedMotion(), u = luPx()

    if (!closing) {
      originAtIcon(el, tab)
      const start = midFlight ? from : reduced
        ? { transform: REST, opacity: '0', filter: 'none' }
        : { transform: `translateY(${12 * u}px) scale(0.96)`, opacity: '0', filter: 'blur(6px)' }
      const move = el.animate([{ transform: start.transform }, { transform: REST }], { duration: reduced ? 1 : SPRING_MS, easing: SPRING })
      const fade = el.animate(
        [{ opacity: start.opacity, filter: start.filter }, { opacity: 1, filter: 'blur(0px)' }],
        { duration: reduced ? 180 : 220, easing: EASE_OUT },
      )
      running.current = [move, fade]
      return
    }

    const end = reduced
      ? { transform: REST, opacity: 0, filter: 'none' }
      : { transform: `translateY(${8 * u}px) scale(0.97)`, opacity: 0, filter: 'blur(4px)' }
    const out = el.animate([from, end], { duration: reduced ? 150 : 180, easing: EASE_IN, fill: 'forwards' })
    out.onfinish = () => onClosedRef.current()
    running.current = [out]
  }, [closing, tab])

  // Switch: a tiny stretch from the new icon while the new content fades up (the old content is simply replaced)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || shownTab.current === tab) return
    shownTab.current = tab
    if (closing || reducedMotion()) return
    const settling = running.current.some(a => a.playState === 'running')
    if (!settling) {
      originAtIcon(el, tab)
      running.current = [el.animate([{ transform: 'translateY(0px) scale(0.99)' }, { transform: REST }], { duration: SPRING_MS, easing: SPRING })]
    }
    el.querySelector('.landing-tab-body')?.animate(
      [{ opacity: 0, filter: 'blur(4px)', transform: `translateY(${4 * luPx()}px)` }, { opacity: 1, filter: 'blur(0px)', transform: 'none' }],
      { duration: 260, easing: EASE_OUT },
    )
  }, [tab, closing])

  useEffect(() => () => running.current.forEach(a => a.cancel()), [])

  const { label, bio, icon, iconFocus } = TABS[tab]
  return (
    <section
      ref={ref}
      className={`landing-tab landing-tab--${tab}`}
      aria-label={label}
      aria-hidden={closing || undefined}
      inert={closing}
    >
      <div key={tab} className="landing-tab-body">
      <div className="landing-tab-sidebar">
        <div className="landing-tab-crumbs">
          <span className="landing-tab-crumb-root">Home</span>
          <span className="landing-tab-crumb-sep" aria-hidden><img src={chevron} alt="" /></span>
          <span className="landing-tab-crumb">
            <span className="landing-tab-crumb-icon" aria-hidden><img src={icon} alt="" style={{ objectPosition: iconFocus }} /></span>
            <span className="landing-tab-crumb-label">{label}</span>
          </span>
        </div>
        <p className="landing-tab-bio">{bio}</p>
      </div>
      {/* Scrolls on its own: data-lenis-prevent keeps the carousel's page-wide Lenis from taking the wheel/swipe */}
      {tab === 'play' && (
        <div className="landing-tab-photos" data-lenis-prevent tabIndex={0} aria-label="Projects">
          <div className="landing-tab-photo-columns">
            {PLAY_COLUMNS.map(col => (
              <div key={col.w} className="landing-tab-photo-column" style={{ width: lu(col.w) }}>
                {col.items.map(it => (
                  <figure key={it.caption} className="landing-tab-photo" style={{ gap: lu(it.gap) }}>
                    {it.kind === 'sprite' ? (
                      <div className="landing-tab-sprite">
                        <div className="landing-tab-sprite-card">
                          <img src={it.src} alt={it.alt} decoding="async" draggable={false} />
                        </div>
                      </div>
                    ) : (
                      <LoopVideo
                        src={it.video}
                        className={`landing-tab-video${it.square ? ' landing-tab-video--square' : ''}`}
                        style={{ height: lu(it.h) }}
                      />
                    )}
                    <figcaption>
                      <span>{it.caption}</span>
                      <span className="landing-tab-photo-date">{it.date}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
      {tab === 'about' && (
        <div className="landing-tab-photos" data-lenis-prevent tabIndex={0} aria-label="Photos">
          <div className="landing-tab-photo-columns">
            {ABOUT_COLUMNS.map(col => (
              <div key={col.w} className="landing-tab-photo-column" style={{ width: lu(col.w) }}>
                {col.photos.map(p => (
                  <figure key={p.caption} className="landing-tab-photo" style={{ gap: lu(p.gap) }}>
                    <img
                      src={p.src}
                      alt={p.caption}
                      decoding="async"
                      draggable={false}
                      style={{ height: lu(p.h), objectPosition: p.focus } as CSSProperties}
                    />
                    <figcaption>
                      <span>{p.caption}</span>
                      <span className="landing-tab-photo-date">{p.date}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
      </div>
    </section>
  )
}

// One panel for the open tab. Switching tabs swaps its content in place; closing keeps the last tab's content until
// the panel has faded out. While a tab is open, a press anywhere outside the panel and the navbar (which toggles tabs
// itself) or Escape closes it.
export default function LandingTabs({ open, onDismiss }: { open: TabKey | null; onDismiss: () => void }) {
  const [tab, setTab] = useState<TabKey | null>(open)
  const [prevOpen, setPrevOpen] = useState(open)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) setTab(open)
  }

  const onDismissRef = useRef(onDismiss)
  useEffect(() => { onDismissRef.current = onDismiss })

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null
      if (!t?.closest || t.closest('.landing-tab, .landing-navbar')) return
      onDismissRef.current()
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onDismissRef.current() }
    document.addEventListener('pointerdown', onDown, true)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown, true)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!tab) return null
  return <TabPanel tab={tab} closing={open === null} onClosed={() => setTab(null)} />
}
