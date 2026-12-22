import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import './Home.css'
import HorizontalCarousel from '../components/HorizontalCarousel'
import LandingNavbar from '../components/LandingNavbar'
import LoopVideo, { type LoopVideoSource } from '../components/LoopVideo'
import PixelRevealMedia from '../components/PixelRevealMedia'
import { registerPageImages } from '../lib/pageAssets'
import { useStagedReveal } from '../lib/pageReady'
import introChip1 from '../assets/images/landing-intro-chip-1.png'
import introChip2 from '../assets/images/landing-intro-chip-2.png'
import introChip3 from '../assets/images/landing-intro-chip-3.png'
import introChip4 from '../assets/images/landing-intro-chip-4.png'

import { ALL_WORK_POSTERS } from '../lib/workMedia'
import { WORKS, LANDING_ORDER, cursorFor, type WorkKey } from '../lib/works'

registerPageImages('/', [...ALL_WORK_POSTERS, introChip1, introChip2, introChip3, introChip4])

interface WorkCardProps {
  artwork?: string
  video?: LoopVideoSource // looping clip instead of `artwork`
  pixelVideo?: LoopVideoSource // pixel-art cut of `video`: shown by default, depixelizes into `video` on hover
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

export function WorkCard({ artwork, video, pixelVideo, artworkAlt, title, description, isGif, to, href, objectPosition, className, hideCaption, overlay }: WorkCardProps) {
  const imgRef = useRef<HTMLImageElement>(null)
  const artworkRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState(false)

  // Restart the animation from its first frame each time the card scrolls into view; clips pause while it's off
  // screen so they don't keep decoding. A pixel/actual pair manages its own two clips (PixelRevealMedia).
  useEffect(() => {
    const el = video ? artworkRef.current : isGif ? imgRef.current : null
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!(el instanceof HTMLImageElement)) {
          el.querySelectorAll<HTMLVideoElement>('video:not(.pixel-reveal-video)').forEach(v => {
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

  const image = video && pixelVideo ? (
    <PixelRevealMedia pixel={pixelVideo} actual={video} revealed={hovered} label={artworkAlt} />
  ) : video ? (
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

  // Hovering anywhere on the card (artwork or caption) reveals a pixel/actual pair
  const hover = {
    ...(hideCaption && { 'aria-label': description ? `${title}: ${description}` : title }),
    onPointerEnter: () => setHovered(true),
    onPointerLeave: () => setHovered(false),
  }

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
type ChipVariant = 'seal' | 'bull' | 'capital' | 'horse'
const INTRO_LINES: { text: string; chip: string; variant: ChipVariant }[][] = [
  [
    { text: 'hi, i’m armin', chip: introChip1, variant: 'seal' },
    { text: 'a designer building with taste', chip: introChip2, variant: 'bull' },
  ],
  [
    { text: 'engineering with intuition', chip: introChip3, variant: 'capital' },
    { text: 'and creating with craft', chip: introChip4, variant: 'horse' },
  ],
]

function IntroChip({ src, variant }: { src: string; variant: ChipVariant }) {
  return (
    <span className={`landing-chip landing-chip--${variant}`} aria-hidden>
      <span className="landing-chip-image">
        <img src={src} alt="" decoding="async" />
      </span>
    </span>
  )
}

export default function Home() {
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
    return () => root.classList.remove('landing-scroll-lock')
  }, [])

  return (
    <>
      <main className="landing">
        <h1 className="landing-intro">
          {INTRO_LINES.map((line, i) => (
            <span key={i} className="landing-intro-line">
              {line.map(({ text, chip, variant }) => (
                <span key={text} className="landing-intro-phrase">
                  <span className="landing-intro-text">{text}</span>
                  <IntroChip src={chip} variant={variant} />
                </span>
              ))}
            </span>
          ))}
        </h1>
        <HorizontalCarousel className="landing-carousel" label="Selected work" captureScroll>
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
      <LandingNavbar />
    </>
  )
}
