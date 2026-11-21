import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './SidebarNav.css'
import { useTransitionNavigate } from '../lib/pageTransition'
import { ResumeModal } from './SiteFooter'
import { CONTACT_LINKS } from '../lib/contact'

interface NavItem {
  label: string
  to: string
}

// Figma "Navbar/Default" (2373:4098): the pages, numbered 01–04. The current page is at full opacity, the others at 50%.
const ITEMS: NavItem[] = [
  { label: 'home', to: '/' },
  { label: 'about me', to: '/about' },
  { label: 'play', to: '/play' },
  { label: 'art as of late', to: '/art' },
]

const num = (i: number) => String(i + 1).padStart(2, '0')

// Figma "navbar" (2373:4100): the page list, then "Navbar/Subbar" (2373:4099), the contact links ("nodes", numbered on
// from the pages: 05–08) that replaced the footer. Same behaviour as before: pages route through the page transition,
// contact links open mail / new tabs, and resume opens the resume modal.
export default function SidebarNav() {
  const { pathname } = useLocation()
  const go = useTransitionNavigate()
  const [resumeOpen, setResumeOpen] = useState(false)

  return (
    <div className="sidebar-nav-group">
      <nav className="sidebar-nav" aria-label="Pages">
        <span className="sidebar-nav-heading">nav</span>
        {ITEMS.map((item, i) => {
          const current = pathname === item.to
          return (
            <Link
              key={item.label}
              to={item.to}
              className={`sidebar-nav-item sidebar-nav-item--link${current ? ' sidebar-nav-item--current' : ''}`}
              aria-current={current ? 'page' : undefined}
              onClick={e => { e.preventDefault(); go(item.to) }}
            >
              <span className="sidebar-nav-num">{num(i)}</span>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <nav className="sidebar-nav sidebar-nav--nodes" aria-label="Contact">
        <span className="sidebar-nav-heading">nodes</span>
        {CONTACT_LINKS.map((link, i) => {
          const content = (
            <>
              <span className="sidebar-nav-num">{num(ITEMS.length + i)}</span>
              <span>{link.label}</span>
            </>
          )
          return link.resume ? (
            <button key={link.label} type="button" className="sidebar-nav-item sidebar-nav-item--node" onClick={() => setResumeOpen(true)}>
              {content}
            </button>
          ) : (
            <a
              key={link.label}
              href={link.href}
              className="sidebar-nav-item sidebar-nav-item--node"
              {...(link.external ? { target: '_blank', rel: 'noreferrer' } : {})}
            >
              {content}
            </a>
          )
        })}
      </nav>

      {resumeOpen && <ResumeModal onClose={() => setResumeOpen(false)} />}
    </div>
  )
}
