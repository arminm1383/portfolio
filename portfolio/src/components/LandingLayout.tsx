import { Outlet, useLocation } from 'react-router-dom'
import PageCrumbs from './PageCrumbs'
import LandingNavbar from './LandingNavbar'
import { tabForPath } from '../lib/landingTabs'
import { useStagedReveal } from '../lib/pageReady'

// The landing, About and Play pages share one frame: the fixed breadcrumb (top left) and the bottom navbar stay
// mounted while the page between them changes, so switching never moves or re-fades them.
export default function LandingLayout() {
  const tab = tabForPath(useLocation().pathname)

  // First load only: they fade in with the page under them (the navbar only fades, as GSAP y would override its
  // centring translateX)
  useStagedReveal([
    { selector: '.page-crumbs', at: 0, duration: 0.55 },
    { selector: '.landing-navbar', at: 0.18, duration: 0.6 },
  ])

  return (
    <>
      <PageCrumbs tab={tab} />
      <Outlet />
      <LandingNavbar current={tab ?? 'home'} />
    </>
  )
}
