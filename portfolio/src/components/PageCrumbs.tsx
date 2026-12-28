import { useState } from 'react'
import { Link } from 'react-router-dom'
import './PageCrumbs.css'
import chevron from '../assets/images/landing-tab-chevron.svg'
import { TABS, type TabKey } from '../lib/landingTabs'

export function CrumbSep() {
  return <span className="page-crumbs-sep" aria-hidden><img src={chevron} alt="" /></span>
}

export function CrumbChipBody({ icon, label, wide }: { icon: string; label: string; wide?: boolean }) {
  return (
    <>
      <span className="page-crumbs-icon" aria-hidden>
        {wide ? <span className="page-crumbs-icon-wide"><img src={icon} alt="" /></span> : <img src={icon} alt="" />}
      </span>
      <span className="page-crumbs-label">{label}</span>
    </>
  )
}

// Figma breadcrumb (Home 2586:61796, About 2586:61807, Play 2586:62018): "home ›", then on About and Play the page's
// chip. Fixed to the viewport at one spot on every page, so it never moves as you switch: "home" links back to the
// landing, and the chip pops out of the chevron when a page opens and folds back into it on the way home.
export default function PageCrumbs({ tab }: { tab: TabKey | null }) {
  // The chip keeps the last page's content while it folds away, then unmounts
  const [shown, setShown] = useState<TabKey | null>(tab)
  const [prevTab, setPrevTab] = useState(tab)
  if (tab !== prevTab) {
    setPrevTab(tab)
    if (tab) setShown(tab)
  }

  return (
    <nav className="page-crumbs" aria-label="Breadcrumb">
      {tab ? (
        <Link to="/" className="page-crumbs-root">home</Link>
      ) : (
        <span className="page-crumbs-root" aria-current="page">home</span>
      )}
      <CrumbSep />
      {shown && (
        <Link
          key={shown}
          to={TABS[shown].path}
          className={`page-crumbs-chip${tab ? '' : ' page-crumbs-chip--leaving'}`}
          aria-current={tab ? 'page' : undefined}
          tabIndex={tab ? undefined : -1}
          onAnimationEnd={e => { if (!tab && e.animationName === 'page-crumbs-chip-out') setShown(null) }}
        >
          <CrumbChipBody icon={TABS[shown].icon} label={TABS[shown].label} />
        </Link>
      )}
    </nav>
  )
}
