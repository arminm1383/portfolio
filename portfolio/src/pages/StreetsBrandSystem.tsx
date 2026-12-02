import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import UpNext from '../components/UpNext'
import './FindyCaseStudy.css'
import './StreetsBrandSystem.css'
import TopNavbar from '../components/TopNavbar'
import { StreetsMark, StreetsLockup } from '../components/StreetsBrandLogo'
import LoopVideo, { type LoopVideoSource } from '../components/LoopVideo'
import { useRevealWhenReady } from '../lib/pageReady'

// The cloud halftone (Figma image fill), shown at 75% over white everywhere it appears, so the 75% is baked in
import halftone from '../assets/images/streets-brand-halftone.jpg'
// The hero's sky is the landing clip's clean cut at full size (1800×1012 = 2x the 900×506 hero), uncropped: the
// tile's 12px radius covers the 16px corners baked into the source. The clip carries the white mark (140, centred,
// fading in and out around the loop), so the hero draws none of its own
import heroMp4 from '../assets/images/streets-brand-hero.mp4'
import heroWebm from '../assets/images/streets-brand-hero.webm'
import heroPoster from '../assets/images/streets-brand-hero-poster.jpg'
import browserShot from '../assets/images/streets-brand-browser.jpg'
import markRoadS from '../assets/images/streets-brand-road-s.svg'
import markGlobe from '../assets/images/streets-brand-globe.svg'
import markPeak from '../assets/images/streets-brand-peak.svg'
import markFirstContours from '../assets/images/streets-brand-first-contours.svg'
import contours from '../assets/images/streets-brand-contours.svg'
import indexContours from '../assets/images/streets-brand-index-contours.svg'

const HERO_VIDEO: LoopVideoSource = { webm: heroWebm, mp4: heroMp4, poster: heroPoster }

// Sidebar tabs, one per labelled section of the Figma Core (2412:407), in page order
const NAV_ITEMS = [
  { id: 'mark',    label: 'Mark'    },
  { id: 'type',    label: 'Type'    },
  { id: 'color',   label: 'Color'   },
  { id: 'texture', label: 'Texture' },
  { id: 'in-use',  label: 'In Use'  },
]

const SPY_LINE = 0.35        // a section is current once its top passes this fraction of the window
const SCROLL_LOCK_MS = 1200  // fallback for browsers without `scrollend`

const CHIPS = ['Brand Identity', 'Logo Design', 'Typography', 'Landing Page']
const TOOLS = ['Figma', 'Cosign', 'Mobbin', 'Cosmos', 'Pinterest']

// Mark evolution (2418:465): the four retired marks, then the final rings on Ink
const EVOLUTION = [
  { name: 'Road S', src: markRoadS, cls: 'sbs-evo-road' },
  { name: 'Globe', src: markGlobe, cls: 'sbs-evo-globe' },
  { name: 'Peak', src: markPeak, cls: 'sbs-evo-peak' },
  { name: 'First contours', src: markFirstContours, cls: 'sbs-evo-contours' },
]

const MARK_SIZES = [16, 24, 32, 48, 72, 96]

const PALETTE = [
  { name: 'Ink',          hex: '#180F0F' },
  { name: 'Blood Orange', hex: '#F05A3F' },
  { name: 'Sky Blue',     hex: '#4AB7F0' },
  { name: 'Yellow',       hex: '#FECB2F' },
  { name: 'Pink',         hex: '#FFAFDA' },
  { name: 'Green',        hex: '#00A15D' },
]

// Lockup on each ground (2413:408 / 427 / 446), two per row; Ink lockup except on black
const GROUNDS = ['#F05A3F', '#4AB7F0', '#FECB2F', '#FFAFDA', '#000000', '#00A15D']

// Contour Pattern (2419:513): 52-wide marks every 74, rows 64 apart, odd rows shifted −37; one Ink mark at its centre
const PATTERN = Array.from({ length: 8 }, (_, row) =>
  Array.from({ length: 7 }, (_, col) => ({
    x: (row % 2 ? -47 : -10) + col * 74,
    y: -20 + row * 64,
    focus: row === 3 && col === 3,
  })),
).flat()

// Contour Band (2419:856): nine marks, every third at full white, the rest at 14%
const BAND_X = [7, 106, 206, 305, 404, 503, 602, 702, 801]

// Clear space (2413:388): the main mark and its four one-mark guides, as the 117.76 "Streets Logo" slots' origins
const CLEAR_SPACE_MARKS = [
  { x: 149.76, y: 149.76, main: true },
  { x: 32, y: 149.76 },
  { x: 668.9, y: 149.76 },
  { x: 149.76, y: 32 },
  { x: 149.76, y: 267.52 },
]

const APP_ICON_GROUNDS = ['#180F0F', '#4AB7F0', '#FECB2F', '#F05A3F']

function Tile({ className = '', children, label }: { className?: string; children?: React.ReactNode; label?: string }) {
  return (
    <div className={`sbs-tile ${className}`} role={label ? 'img' : undefined} aria-label={label}>
      {children}
    </div>
  )
}

export default function StreetsBrandSystem() {
  useRevealWhenReady()
  const [active, setActive] = useState(NAV_ITEMS[0].id)
  // While a sidebar click is scrolling, the spy stays on the clicked tab instead of flickering through
  const lockedRef = useRef(false)
  const unlockTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    document.documentElement.style.overflow = 'auto'
    document.documentElement.style.height = 'auto'
    document.body.style.overflow = 'auto'
    document.body.style.height = 'auto'
    return () => {
      document.documentElement.style.overflow = ''
      document.documentElement.style.height = ''
      document.body.style.overflow = ''
      document.body.style.height = ''
    }
  }, [])

  // Scroll-spy: the last section whose top has passed the spy line; the final tab once the page bottoms out
  useEffect(() => {
    function update() {
      if (lockedRef.current) return
      const root = document.documentElement
      if (window.scrollY + window.innerHeight >= root.scrollHeight - 2) {
        setActive(NAV_ITEMS[NAV_ITEMS.length - 1].id)
        return
      }
      const line = window.innerHeight * SPY_LINE
      let found = NAV_ITEMS[0].id
      for (const { id } of NAV_ITEMS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) found = id
      }
      setActive(found)
    }
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  // Release the click lock once the scroll settles, or as soon as the user takes over with wheel/touch/keys
  useEffect(() => {
    const unlock = () => {
      lockedRef.current = false
      window.clearTimeout(unlockTimer.current)
    }
    const events = ['scrollend', 'wheel', 'touchstart', 'keydown'] as const
    events.forEach(e => window.addEventListener(e, unlock, { passive: true }))
    return () => {
      events.forEach(e => window.removeEventListener(e, unlock))
      window.clearTimeout(unlockTimer.current)
    }
  }, [])

  function goTo(id: string) {
    const el = document.getElementById(id)
    if (!el) return
    setActive(id)
    lockedRef.current = true
    window.clearTimeout(unlockTimer.current)
    unlockTimer.current = window.setTimeout(() => { lockedRef.current = false }, SCROLL_LOCK_MS)
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="fcs-page fcs-page--streets-brand">

      <TopNavbar />

      <div className="fcs-body">

        <aside className="fcs-sidebar">
          <Link to="/" className="fcs-nav-back">Back</Link>
          <nav className="fcs-nav">
            {NAV_ITEMS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className={['fcs-nav-item', active === id ? 'fcs-nav-item--active' : ''].filter(Boolean).join(' ')}
                aria-current={active === id ? 'location' : undefined}
                onClick={() => goTo(id)}
              >
                {label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="fcs-content">
          <div className="fcs-inner">

            {/* ── Header (2412:366) ── */}
            <header className="fcs-header">
              <div className="fcs-name-org">
                <div className="fcs-org-row">
                  <StreetsMark className="sbs-org-mark" />
                  <span className="fcs-org-name">Streets</span>
                </div>
                <h1 className="fcs-title">Streets Brand Identity</h1>
                <ul className="fcs-chips">
                  {CHIPS.map(chip => <li key={chip} className="fcs-chip">{chip}</li>)}
                </ul>
              </div>
              <p className="fcs-section-body fcs-section-body--muted">
                Streets is a location-intelligence tool that reads a place through the people you want to reach. As its
                founding product designer, I wanted to redefine the brand identity of Streets, capturing an aesthetic that
                firstly was representative of the software itself and secondly matched the tasteful design trends we see
                leaders in the space taking.
              </p>
              <Tile className="sbs-hero" label="The Streets mark over a halftone sky">
                <LoopVideo src={HERO_VIDEO} className="sbs-hero-video" />
              </Tile>
              <div className="fcs-tags">
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Role</span>
                  <span className="fcs-tag-value">Founding Product Designer</span>
                </div>
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Timeline</span>
                  <span className="fcs-tag-value">Nov 2026</span>
                </div>
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Industry</span>
                  <div className="fcs-tag-values">
                    <span className="fcs-tag-value">AI</span>
                    <span className="fcs-tag-value">GIS Mapping</span>
                  </div>
                </div>
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Tools</span>
                  <div className="fcs-tag-values">
                    {TOOLS.map(t => <span key={t} className="fcs-tag-value">{t}</span>)}
                  </div>
                </div>
              </div>
            </header>

            {/* ── Mark (2413:374) ── */}
            <section className="fcs-section" id="mark">
              <span className="fcs-section-label">Mark</span>
              <h2 className="fcs-section-heading">Grounding the Design</h2>
              <p className="fcs-section-body">
                I wanted a mark as simple as the best AI brands. The original road S read as &ldquo;streets,&rdquo; but it
                tied the brand to roads instead of the places and people Streets helps you understand, and an early globe
                felt too complex. So I moved to the ground itself: nested contour rings with variable-width strokes,
                representing actual terrain.
              </p>
              <div className="sbs-gallery">
                <div className="sbs-row sbs-evolution">
                  {EVOLUTION.map(m => (
                    <Tile key={m.name} className="sbs-evo" label={`${m.name} mark`}>
                      <img src={m.src} alt="" className={m.cls} draggable={false} />
                    </Tile>
                  ))}
                  <Tile className="sbs-evo sbs-ground--ink" label="Contour rings mark">
                    <StreetsMark className="sbs-evo-rings" />
                  </Tile>
                </div>

                <Tile className="sbs-lockup-tile" label="The Streets lockup">
                  <StreetsLockup className="sbs-lockup-lg" />
                </Tile>

                {/* Clear space (2413:388): one mark-width of space on every side, drawn as a construction grid */}
                <Tile className="sbs-clearspace" label="Lockup clear space: one mark on every side">
                  <div className="sbs-cs-frame">
                    <div className="sbs-cs-line sbs-cs-boundary" />
                    <div className="sbs-cs-line sbs-cs-h" style={{ top: 'calc(149.36 * var(--u))' }} />
                    <div className="sbs-cs-line sbs-cs-h" style={{ top: 'calc(267.12 * var(--u))' }} />
                    <div className="sbs-cs-line sbs-cs-v" style={{ left: 'calc(149.36 * var(--u))' }} />
                    <div className="sbs-cs-line sbs-cs-v" style={{ left: 'calc(267.76 * var(--u))' }} />
                    <div className="sbs-cs-line sbs-cs-v" style={{ left: 'calc(668.5 * var(--u))' }} />
                    <span className="sbs-cs-word">streets</span>
                    {/* Each slot holds the rings at (5.12, 8.96), 107.47 wide */}
                    {CLEAR_SPACE_MARKS.map(({ x, y, main }) => (
                      <StreetsMark
                        key={`${x}-${y}`}
                        className={`sbs-cs-mark${main ? ' sbs-cs-mark--main' : ''}`}
                        style={{ left: `calc(${x + 5.12} * var(--u))`, top: `calc(${y + 8.96} * var(--u))` }}
                      />
                    ))}
                  </div>
                </Tile>

                <Tile className="sbs-sizes" label="The mark from 16 to 96 pixels">
                  {MARK_SIZES.map(w => <StreetsMark key={w} className="sbs-size-mark" style={{ width: w }} />)}
                </Tile>
              </div>
            </section>

            {/* ── Type (2413:389) ── */}
            <section className="fcs-section" id="type">
              <span className="fcs-section-label">Type</span>
              <h2 className="fcs-section-heading">Text with Taste</h2>
              <p className="fcs-section-body">
                Alte Haas Grotesk, in Regular and Bold, carries the wordmark and display type. Open Sans runs from Light
                to Bold for everything people read.
              </p>
              <div className="sbs-gallery">
                <Tile className="sbs-specimen sbs-specimen--alte">
                  <span className="sbs-specimen-aa" aria-hidden>Aa</span>
                  <div className="sbs-weights">
                    <p className="sbs-alte-line">ABCDEFGHIJKLMNOPQRSTUVWXYZabcde<br />fghijklmnopqrstuvwxyz</p>
                    <p className="sbs-alte-line sbs-alte-line--bold">ABCDEFGHIJKLMNOPQRSTUVWXYZabcde<br />fghijklmnopqrstuvwxyz</p>
                  </div>
                </Tile>
                <Tile className="sbs-specimen sbs-specimen--open">
                  <span className="sbs-specimen-aa" aria-hidden>Aa</span>
                  <div className="sbs-weights">
                    {[300, 400, 600, 700].map(w => (
                      <p key={w} className="sbs-open-line" style={{ fontWeight: w }}>
                        ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz
                      </p>
                    ))}
                  </div>
                </Tile>
              </div>
            </section>

            {/* ── Color (2413:403) ── */}
            <section className="fcs-section" id="color">
              <span className="fcs-section-label">Color</span>
              <h2 className="fcs-section-heading">Coloring Outside the Lines</h2>
              <p className="fcs-section-body">
                Ink anchors the system. Blood Orange, Sky Blue, Yellow, Pink, and Green give each surface its own energy.
              </p>
              <div className="sbs-gallery">
                <ul className="sbs-row sbs-palette">
                  {PALETTE.map(c => (
                    <li key={c.hex} className={`sbs-tile sbs-swatch${c.name === 'Ink' ? ' sbs-swatch--ink' : ''}`} style={{ background: c.hex }}>
                      <span className="sbs-swatch-name">{c.name}</span>
                      <span className="sbs-swatch-hex">{c.hex}</span>
                    </li>
                  ))}
                </ul>
                <div className="sbs-grounds">
                  {GROUNDS.map(g => (
                    <Tile key={g} className={`sbs-ground${g === '#000000' ? ' sbs-ground--black' : ''}`} label={`The lockup on ${g}`}>
                      <span className="sbs-ground-fill" style={{ background: g }} />
                      <StreetsLockup className="sbs-lockup-md" />
                    </Tile>
                  ))}
                </div>
              </div>
            </section>

            {/* ── Texture (2419:498) ── */}
            <section className="fcs-section" id="texture">
              <span className="fcs-section-label">Texture</span>
              <h2 className="fcs-section-heading">Inspired by Topography</h2>
              <p className="fcs-section-body">
                Contour lines and a repeating mark pattern inspired by topographical visuals used to showcase geographical
                information.
              </p>
              <div className="sbs-gallery">
                <div className="sbs-row">
                  <Tile className="sbs-scaled sbs-topo" label="The mark as a summit on a contour map">
                    <img src={contours} alt="" className="sbs-topo-lines" draggable={false} />
                    <img src={indexContours} alt="" className="sbs-topo-lines sbs-topo-index" draggable={false} />
                    <StreetsMark className="sbs-topo-summit" />
                    <span className="sbs-spot-height">1,204</span>
                  </Tile>
                  <Tile className="sbs-scaled sbs-pattern" label="A repeating pattern of the mark">
                    {PATTERN.map(p => (
                      <StreetsMark
                        key={`${p.x}-${p.y}`}
                        className={`sbs-pattern-mark${p.focus ? ' sbs-pattern-mark--focus' : ''}`}
                        style={{ left: `calc(${p.x} * var(--u))`, top: `calc(${p.y} * var(--u))` }}
                      />
                    ))}
                  </Tile>
                </div>
                <Tile className="sbs-scaled sbs-band" label="A band of marks">
                  {BAND_X.map((x, i) => (
                    <StreetsMark
                      key={x}
                      className={`sbs-band-mark${i % 3 === 1 ? '' : ' sbs-band-mark--dim'}`}
                      style={{ left: `calc(${x} * var(--u))` }}
                    />
                  ))}
                </Tile>
              </div>
            </section>

            {/* ── In Use (2413:465) ── */}
            <section className="fcs-section" id="in-use">
              <span className="fcs-section-label">In Use</span>
              <h2 className="fcs-section-heading">Streets in Use</h2>
              <p className="fcs-section-body">
                A professional and intuitive site does not need to rely on complicated interactions to carry its identity,
                so the landing page mockup leads with the product and carries the same level of professional fidelity seen
                in leaders in the space. The system extends across the browser tab, social profiles, app icons, and print.
              </p>
              <div className="sbs-gallery">
                <Tile className="sbs-browser">
                  <img src={browserShot} alt="The Streets landing page in a browser window" draggable={false} />
                </Tile>

                <div className="sbs-row">
                  {/* Social Profile (2419:912) */}
                  <Tile className="sbs-scaled sbs-social" label="A Streets social profile">
                    <div className="sbs-social-banner">
                      <img src={halftone} alt="" className="sbs-halftone" draggable={false} />
                    </div>
                    <span className="sbs-social-avatar" />
                    <StreetsMark className="sbs-social-mark" />
                    <span className="sbs-social-follow">Follow</span>
                    <span className="sbs-social-name">Streets</span>
                    <span className="sbs-social-handle">streets.com</span>
                    <p className="sbs-social-bio">Defining the next generation of connectivity with the quantifiable world around us.</p>
                  </Tile>

                  {/* App Icons (2419:926) */}
                  <Tile className="sbs-scaled sbs-icons" label="Streets app icons">
                    {(['lg', 'sm'] as const).map(size => (
                      <div key={size} className={`sbs-icon-row sbs-icon-row--${size}`}>
                        {APP_ICON_GROUNDS.map(g => (
                          <span key={g} className={`sbs-icon${g === '#180F0F' ? ' sbs-icon--ink' : ''}`} style={{ background: g }}>
                            <StreetsMark />
                          </span>
                        ))}
                      </div>
                    ))}
                  </Tile>
                </div>

                <div className="sbs-row">
                  {/* Poster Halftone (2419:986) */}
                  <Tile className="sbs-scaled sbs-poster sbs-poster--halftone" label="Poster: Bridging the digital with the physical.">
                    <img src={halftone} alt="" className="sbs-halftone" draggable={false} />
                    <StreetsLockup className="sbs-poster-lockup" />
                    <p className="sbs-poster-text">Bridging the digital with the physical.</p>
                  </Tile>
                  {/* Poster Yellow (2419:996) */}
                  <Tile className="sbs-scaled sbs-poster sbs-poster--yellow" label="Poster: Every tract defined.">
                    <StreetsLockup className="sbs-poster-lockup" />
                    <StreetsMark className="sbs-poster-mark" />
                    <p className="sbs-poster-text">Every tract defined.</p>
                  </Tile>
                </div>
              </div>
            </section>

            <div className="fcs-divider fcs-divider--section" />

            <UpNext current="streets-brand" />

          </div>
        </main>

      </div>

    </div>
  )
}
