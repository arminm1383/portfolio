import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import './PageCrumbs.css'
import './TopNavbar.css'
import { CrumbChipBody, CrumbSep } from './PageCrumbs'
import { CASE_CRUMBS, type CaseCrumbKey } from '../lib/crumbs'
import { useTransitionNavigate } from '../lib/pageTransition'

// Figma "nav_head" (2594:75884): the landing's breadcrumb, "home ›" then this case study's chip (the Default variant,
// no chip, where a page has none). Always in view and static: portalled to <body> so the page's load fade and route
// transitions never move or hide it.
export default function TopNavbar({ page }: { page?: CaseCrumbKey }) {
  const { pathname } = useLocation()
  const go = useTransitionNavigate()
  const chip = page ? CASE_CRUMBS[page] : null

  const onHome = (e: React.MouseEvent) => {
    e.preventDefault()
    if (pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' })
    else go('/')
  }

  const onChip = (e: React.MouseEvent) => {
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return createPortal(
    <header className="top-navbar">
      <nav className="page-crumbs page-crumbs--bar" aria-label="Breadcrumb">
        <Link to="/" className="page-crumbs-root" onClick={onHome}>home</Link>
        <CrumbSep />
        {chip && (
          <Link to={chip.path} className="page-crumbs-chip" aria-current="page" onClick={onChip}>
            <CrumbChipBody icon={chip.icon} label={chip.label} wide={chip.wide} />
          </Link>
        )}
      </nav>
    </header>,
    document.body,
  )
}
