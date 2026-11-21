import { useLayoutEffect } from 'react'
import './SidebarPage.css'
import Sidebar from './Sidebar'
import { runPageEntrance } from '../lib/pageTransition'

interface SidebarPageProps {
  title: string            // sidebar title
  bio?: React.ReactNode    // sidebar description
  children: React.ReactNode // page body (works, photos…)
  mainTop?: number         // Main's top and bottom padding: 72 on the landing, 116 on the photo pages (Figma)
}

// Page shell (Figma section 2042:156111): the fixed sidebar on the left; to its right Figma's "Main", which holds the
// page body. The contact links that used to be the footer are the sidebar's "nodes" list. Uses the same entrance/exit as PixelPage (lib/pageTransition.ts), so
// the sidebar text and body swap with the familiar fade while the sprite gif persists.
export default function SidebarPage({ title, bio, children, mainTop = 72 }: SidebarPageProps) {
  useLayoutEffect(() => runPageEntrance(), [])

  return (
    <>
      <Sidebar title={title} bio={bio} />
      <div className="sidebar-page">
        <main className="sidebar-page-main" style={{ '--main-top': `${mainTop}px` } as React.CSSProperties}>
          <div className="pixel-page-body">{children}</div>
        </main>
      </div>
    </>
  )
}
