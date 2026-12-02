import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './Home.css'
import SidebarPage from '../components/SidebarPage'
import LoopVideo, { type LoopVideoSource } from '../components/LoopVideo'
import PixelRevealMedia from '../components/PixelRevealMedia'
import { registerPageImages } from '../lib/pageAssets'

import { ALL_WORK_POSTERS } from '../lib/workMedia'
import { WORKS, landingColumns, cursorFor, type WorkCategory } from '../lib/works'

registerPageImages('/', ALL_WORK_POSTERS)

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
  framed?: boolean // artwork sits in an inner frame instead of filling the card
}

export function WorkCard({ artwork, video, pixelVideo, artworkAlt, title, description, isGif, to, href, objectPosition, className, framed }: WorkCardProps) {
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
        {framed ? <div className="work-card-media">{image}</div> : image}
        <div className="work-card-artwork-inset" aria-hidden />
      </div>
      <div className="work-card-content">
        <h2 className="work-card-title">{title}</h2>
        {description && <p className="work-card-description">{description}</p>}
      </div>
    </>
  )

  // Hovering anywhere on the card (artwork or caption) reveals a pixel/actual pair
  const hover = {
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

const FILTERS: { id: WorkCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'all' },
  { id: 'uiux', label: 'ui/ux' },
  { id: 'research', label: 'ux research' },
  { id: 'brand', label: 'brand' },
]

export default function Home() {
  const [filter, setFilter] = useState<WorkCategory | 'all'>('all')
  const columns = landingColumns(filter === 'all' ? undefined : filter)

  return (
    <SidebarPage
      title={'armin\nmohammadi'}
      bio={
        <>
          <p className="sidebar-tagline">
            i’m a designer building with taste, engineering with intuition, and putting it all together with a commitment to visual craft
          </p>
          <div className="sidebar-status">
            <p className="sidebar-status-row">
              <span className="sidebar-status-label">now</span>
              <span>cs + business @ uci</span>
            </p>
            <p className="sidebar-status-row">
              <span className="sidebar-status-label">prev</span>
              <span>ux research @ rocket lawyer</span>
            </p>
          </div>
        </>
      }
    >
      {/* Filters: the sidebar nav's interactive rows (Pixelify Sans; 50% at rest, 80% on hover, 100% when active) */}
      <div className="landing-filters" role="group" aria-label="Filter works">
        {FILTERS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className={`landing-filter${filter === id ? ' landing-filter--active' : ''}`}
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <section className="landing-works">
        {columns.map((column, i) => (
          <div key={i} className={`landing-works-col${i ? ' landing-works-col--right' : ''}`}>
            {column.map(key => {
              const { title, description, alt, ...w } = WORKS[key]
              return <WorkCard key={key} className={`work-card--${key}`} artworkAlt={alt} title={title} description={description} {...w} />
            })}
          </div>
        ))}
      </section>
    </SidebarPage>
  )
}
