import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import './Home.css'
import HorizontalCarousel from '../components/HorizontalCarousel'
import LandingNavbar from '../components/LandingNavbar'
import LandingTabs from '../components/LandingTab'
import ArtifactCard from '../components/ArtifactCard'
import { preloadTabImages, type TabKey } from '../lib/landingTabs'
import LoopVideo, { type LoopVideoSource } from '../components/LoopVideo'
import { registerPageImages } from '../lib/pageAssets'
import { useStagedReveal } from '../lib/pageReady'
import introChip1 from '../assets/images/landing-intro-chip-1.png'
import introChip2 from '../assets/images/landing-intro-chip-2.png'
import introChip3 from '../assets/images/landing-intro-chip-3.png'
import introChip4 from '../assets/images/landing-intro-chip-4.png'
import bullViews from '../assets/images/landing-bull-views.webp'

import { ALL_WORK_POSTERS } from '../lib/workMedia'
import { WORKS, LANDING_ORDER, cursorFor, type WorkKey } from '../lib/works'

registerPageImages('/', [...ALL_WORK_POSTERS, introChip1, introChip2, introChip3, introChip4])

interface WorkCardProps {
  artwork?: string
  video?: LoopVideoSource // looping clip instead of `artwork`
  artworkAlt?: string
  title: string
  description?: string
  isGif?: boolean
  to?: string
  href?: string
  objectPosition?: string
  className?: string
  hideCaption?: boolean // artwork only (the landing carousel); the title still labels the link
  overlay?: ReactNode // drawn over the artwork (e.g. a logo lockup)
}

export function WorkCard({ artwork, video, artworkAlt, title, description, isGif, to, href, objectPosition, className, hideCaption, overlay }: WorkCardProps) {
  const imgRef = useRef<HTMLImageElement>(null)
  const artworkRef = useRef<HTMLDivElement>(null)

  // Restart the animation from its first frame each time the card scrolls into view; clips pause while it's off
  // screen so they don't keep decoding.
  useEffect(() => {
    const el = video ? artworkRef.current : isGif ? imgRef.current : null
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!(el instanceof HTMLImageElement)) {
          el.querySelectorAll<HTMLVideoElement>('video').forEach(v => {
            if (!entry.isIntersecting) return v.pause()
            v.currentTime = 0
            v.play().catch(() => {})
          })
        } else if (entry.isIntersecting && el.complete) {
          // Only once fully loaded: resetting src mid-download would restart it (and the page waits on it)
          const src = el.src
          el.src = ''
          el.src = src
        }
      },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [isGif, video])

  const cursorVariant = cursorFor({ to, href })
  const cls = `work-card${className ? ` ${className}` : ''}`

  const image = video ? (
    <LoopVideo src={video} label={artworkAlt} style={objectPosition ? { objectPosition } : undefined} />
  ) : artwork && (
    <img
      ref={imgRef}
      src={artwork}
      alt={artworkAlt ?? ''}
      decoding="async"
      style={objectPosition ? { objectPosition } : undefined}
    />
  )

  const content = (
    <>
      <div ref={artworkRef} className="work-card-artwork">
        {image}
        {overlay}
        <div className="work-card-artwork-inset" aria-hidden />
      </div>
      {/* Hover: the case study's name slides down from under the card's bottom edge (Home.css) */}
      <span className="work-card-hover-title" aria-hidden>
        <span className="work-card-hover-title-text">{title}</span>
      </span>
      {!hideCaption && (
        <div className="work-card-content">
          <h2 className="work-card-title">{title}</h2>
          {description && <p className="work-card-description">{description}</p>}
        </div>
      )}
    </>
  )

  const hover = hideCaption ? { 'aria-label': description ? `${title}: ${description}` : title } : {}

  if (to) {
    return <Link to={to} className={cls} data-cursor={cursorVariant} {...hover}>{content}</Link>
  }

  if (href) {
    return <a href={href} target="_blank" rel="noreferrer" className={cls} data-cursor={cursorVariant} {...hover}>{content}</a>
  }

  return <div className={cls} data-cursor={cursorVariant} {...hover}>{content}</div>
}

// Carousel order (Figma 2509:1407): Findy, Rocket Copilot, Streets Enterprise System, Design 4 Access, then the
// rest in the landing's reading order
const CAROUSEL_LEAD: WorkKey[] = ['findy', 'rocket', 'streets', 'd4a']
const CAROUSEL_WORKS: WorkKey[] = [...CAROUSEL_LEAD, ...LANDING_ORDER.filter(key => !CAROUSEL_LEAD.includes(key))]

// Figma intro (2509:1392): two lines of text, each phrase followed by an icon chip. `variant` picks the chip's image
// box and crop (Home.css), as each Figma image has its own size
type ChipVariant = 'relief' | 'bull' | 'capital' | 'vase'
// `width` is Figma's text box (auto-width rounds up to whole px, and the next chip is placed from that edge), so the
// chips land exactly where Figma puts them rather than up to 1px left
const INTRO_LINES: { text: string; chip: string; variant: ChipVariant; width: number }[][] = [
  [
    { text: 'hi, i’m armin', chip: introChip1, variant: 'relief', width: 161 },
    { text: 'a designer building with taste', chip: introChip2, variant: 'bull', width: 384 },
  ],
  [
    { text: 'engineering with intuition', chip: introChip3, variant: 'capital', width: 335 },
    { text: 'and shipping with craft', chip: introChip4, variant: 'vase', width: 299 },
  ],
]

const BULL_CARD_ID = 'landing-artifact-bull'

function IntroChip({ src, variant }: { src: string; variant: ChipVariant }) {
  return (
    <span className={`landing-chip landing-chip--${variant}`} aria-hidden>
      <span className="landing-chip-image">
        <img src={src} alt="" decoding="async" />
      </span>
    </span>
  )
}

// The two-headed bull chip (2510:1485) opens its card (2550:1307); the other chips stay decorative
function BullChip({ src, open, onToggle, chipRef }: {
  src: string
  open: boolean
  onToggle: () => void
  chipRef: RefObject<HTMLButtonElement | null>
}) {
  return (
    <button
      ref={chipRef}
      type="button"
      className="landing-chip landing-chip--capital landing-chip--button"
      aria-label="Two-headed bull, Persepolis"
      aria-expanded={open}
      aria-controls={open ? BULL_CARD_ID : undefined}
      onClick={onToggle}
    >
      <span className="landing-chip-image">
        <img src={src} alt="" decoding="async" />
      </span>
    </button>
  )
}

export default function Home() {
  // The navbar's About / Play tab (components/LandingTab.tsx); its icon again, Home, a press outside or Escape closes it
  const [tab, setTab] = useState<TabKey | null>(null)
  // The bull chip's card (components/ArtifactCard.tsx); opening a tab closes it
  const [bullOpen, setBullOpen] = useState(false)
  const bullChip = useRef<HTMLButtonElement>(null)
  const selectTab = (next: TabKey | null) => {
    setTab(next)
    if (next) setBullOpen(false)
  }

  // Entrance: once everything has loaded, the intro fades up first, then the carousel and navbar follow just after
  useStagedReveal([
    { selector: '.landing-intro', at: 0, duration: 0.55, rise: 8 },
    { selector: '.landing-carousel', at: 0.18, duration: 0.6, rise: 12 },
    // The navbar is centred with a CSS translateX, so it only fades (a GSAP y would take over its transform)
    { selector: '.landing-navbar', at: 0.18, duration: 0.6 },
  ])

  useEffect(() => {
    const root = document.documentElement
    window.scrollTo(0, 0)
    root.classList.add('landing-scroll-lock')
    // Warm the tabs' photos and the bull card's views once the landing is idle, so neither pops in when opened
    const preload = () => {
      preloadTabImages()
      new Image().src = bullViews
    }
    const idle = window.requestIdleCallback?.(preload) ?? window.setTimeout(preload, 1500)
    return () => {
      root.classList.remove('landing-scroll-lock')
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
    }
  }, [])

  return (
    <>
      <main className="landing">
        <h1 className="landing-intro">
          {INTRO_LINES.map((line, i) => (
            <span key={i} className="landing-intro-line">
              {line.map(({ text, chip, variant, width }) => (
                <span key={text} className="landing-intro-phrase">
                  <span className="landing-intro-text" style={{ '--text-w': width } as CSSProperties}>{text}</span>
                  {variant === 'capital' ? (
                    <BullChip src={chip} open={bullOpen} onToggle={() => setBullOpen(o => !o)} chipRef={bullChip} />
                  ) : (
                    <IntroChip src={chip} variant={variant} />
                  )}
                </span>
              ))}
            </span>
          ))}
        </h1>
        {/* Fixed to the viewport, but placed right after the intro so Tab goes from the bull chip into its card */}
        <ArtifactCard id={BULL_CARD_ID} open={bullOpen} anchor={bullChip} onDismiss={() => setBullOpen(false)} />
        <HorizontalCarousel className="landing-carousel" label="Selected work" captureScroll paused={tab !== null}>
          {CAROUSEL_WORKS.map(key => {
            const { title, description, alt, ...w } = WORKS[key]
            return (
              <WorkCard
                key={key}
                className={`work-card--${key} landing-slide`}
                artworkAlt={alt}
                title={title}
                description={description}
                hideCaption
                {...w}
              />
            )
          })}
        </HorizontalCarousel>
      </main>
      <LandingTabs open={tab} onDismiss={() => setTab(null)} />
      <LandingNavbar openTab={tab} onSelect={selectTab} />
    </>
  )
}
