import { useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import './LandingNavbar.css'
import houseIcon from '../assets/images/nav-icon-house.svg'
import userStarIcon from '../assets/images/nav-icon-user-star.svg'
import dicesIcon from '../assets/images/nav-icon-dices.svg'
import divider from '../assets/images/landing-nav-divider.svg'

// Figma Navbar (2506:1264): three Lucide icons (house, user-star, dices) split by dividers, linking the landing, About
// and Play pages (components/LandingLayout.tsx keeps it mounted across them)
export type NavPage = 'home' | 'about' | 'play'
const NAV_ITEMS: { icon: string; label: string; key: string; tag: string; page: NavPage; to: string }[] = [
  { icon: houseIcon, label: 'Home', key: 'house', tag: 'home', page: 'home', to: '/' },
  { icon: userStarIcon, label: 'About', key: 'user-star', tag: 'about', page: 'about', to: '/about' },
  { icon: dicesIcon, label: 'Play', key: 'dices', tag: 'play', page: 'play', to: '/play' },
]

type Indicator = { left: number; right: number; dir: 'left' | 'right' | 'none'; shown: boolean }

// Hover (after the Marked "Motion" collection: the stretchy dock and the springy state buttons): the hovered tile
// springs up and its glyph pops in the accent blue, and a blue bar under the row follows the pointer between tiles,
// its leading edge springing ahead of the trailing one so it stretches across the gap and snaps back.
export default function LandingNavbar({ current }: { current: NavPage }) {
  const navigate = useNavigate()
  const navRef = useRef<HTMLElement>(null)
  const [ind, setInd] = useState<Indicator>({ left: 0, right: 0, dir: 'none', shown: false })

  const moveTo = (button: HTMLElement) => {
    const nav = navRef.current
    if (!nav) return
    const n = nav.getBoundingClientRect(), b = button.getBoundingClientRect()
    // The bar is 12/44 of the tile, centred under it (Figma px scale with the tile)
    const w = b.width * (12 / 44)
    const left = b.left - n.left + (b.width - w) / 2
    const right = n.right - b.right + (b.width - w) / 2
    setInd(prev => ({
      left, right, shown: true,
      dir: !prev.shown ? 'none' : left > prev.left ? 'right' : left < prev.left ? 'left' : prev.dir,
    }))
  }

  const style = { '--ind-left': `${ind.left}px`, '--ind-right': `${ind.right}px` } as CSSProperties

  return (
    <nav
      ref={navRef}
      className="landing-navbar"
      aria-label="Main"
      style={style}
      data-indicator={ind.shown ? 'shown' : 'hidden'}
      data-dir={ind.dir}
      onPointerLeave={() => setInd(prev => ({ ...prev, shown: false }))}
    >
      <div className="landing-navbar-row">
        {NAV_ITEMS.map(({ icon, label, key, tag, page, to }, i) => (
          <span key={label} className="landing-navbar-item">
            {i > 0 && (
              <span className="landing-navbar-divider" aria-hidden>
                <img src={divider} alt="" />
              </span>
            )}
            <span className="landing-navbar-slot">
              <button
                type="button"
                className={`landing-navbar-icon landing-navbar-icon--${key}`}
                aria-label={label}
                aria-current={page === current ? 'page' : undefined}
                onClick={() => { if (page !== current) navigate(to) }}
                onPointerEnter={e => moveTo(e.currentTarget)}
                onFocus={e => moveTo(e.currentTarget)}
                onBlur={() => setInd(prev => ({ ...prev, shown: false }))}
              >
                {/* The Lucide SVG as a mask, so its #aaa stroke can take the hover colour */}
                <span className="landing-navbar-glyph" style={{ '--glyph': `url("${icon}")` } as CSSProperties} aria-hidden />
              </button>
              {/* Figma "Navbar Tag" (2531:79647): the page name, shown above the hovered icon (CSS sibling selector) */}
              <span className="landing-navbar-tag" aria-hidden>{tag}</span>
            </span>
          </span>
        ))}
      </div>
      <span className="landing-navbar-indicator" aria-hidden />
    </nav>
  )
}
