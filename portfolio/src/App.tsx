import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Home from './pages/Home'
import Art from './pages/Art'
import TabPage from './pages/TabPage'
import LandingLayout from './components/LandingLayout'
import HomeAlt from './pages/HomeAlt'
import CaseStudy from './pages/CaseStudy'
import FindyCaseStudy from './pages/FindyCaseStudy'
import AuraCaseStudy from './pages/AuraCaseStudy'
import RocketLawyerCaseStudy from './pages/RocketLawyerCaseStudy'
import StreetsCaseStudy from './pages/StreetsCaseStudy'
// Streets Brand System is disabled (no card, no route); pages/StreetsBrandSystem.tsx is kept for later
import D4A from './pages/D4A'
import CustomCursor from './components/CustomCursor'

// Per-route tab titles (link-preview tags in index.html are shared, since crawlers don't run JS)
const SITE = 'armin mohammadi | ui/ux'
const TITLES: Record<string, string> = {
  '/about': 'About',
  '/art': 'Art as of Late',
  '/play': 'Play',
  '/work/findy': 'Findy',
  '/work/rocket-lawyer': 'Rocket Copilot',
  '/work/aura': 'Aura',
  '/work/design-4-access': 'Design 4 Access',
}

function RouteTitle() {
  const { pathname } = useLocation()
  useEffect(() => {
    const page = TITLES[pathname.replace(/\/+$/, '') || '/']
    document.title = page ? `${page} | ${SITE}` : SITE
  }, [pathname])
  return null
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <RouteTitle />
      <CustomCursor />
      <Routes>
        {/* The landing, About and Play share the fixed breadcrumb and navbar (LandingLayout) */}
        <Route element={<LandingLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<TabPage key="about" tab="about" />} />
          <Route path="/play" element={<TabPage key="play" tab="play" />} />
        </Route>
        <Route path="/art" element={<Art />} />
        <Route path="/alt" element={<HomeAlt />} />
        {/* No works index page: /work goes back to the landing, where the works are */}
        <Route path="/work" element={<Navigate to="/" replace />} />
        <Route path="/work/findy" element={<FindyCaseStudy />} />
        <Route path="/work/aura" element={<AuraCaseStudy />} />
        <Route path="/work/rocket-lawyer" element={<RocketLawyerCaseStudy />} />
        <Route path="/work/streets" element={<StreetsCaseStudy />} />
        {/* Disabled case study: send its old link to the landing instead of the generic /work/:slug page */}
        <Route path="/work/streets-brand" element={<Navigate to="/" replace />} />
        <Route path="/work/design-4-access" element={<D4A />} />
        <Route path="/work/:slug" element={<CaseStudy />} />
      </Routes>
    </BrowserRouter>
  )
}

