import './Sidebar.css'
import SidebarNav from './SidebarNav'
import sprites from '../assets/images/landing-sprites.gif'

interface SidebarProps {
  title: string            // pixel-font page title, one Figma text element per line, split on "\n" ("armin\nmohammadi")
  bio?: React.ReactNode    // the page's description under the title
}

// Figma "Side Navbar" (component set 2227:58903, one variant per page): fixed left column with the page title, its
// description, a divider, the nav (pages + contact "nodes"), then at the bottom the sprite gif standing on a rule,
// and the copyright line. Title and bio swap with
// the page transition; the nav stays; the gif keeps the `pixel-sprites` class so it stays put across routes.
export default function Sidebar({ title, bio }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-text">
        <h1 className="sidebar-title" aria-label={title.replace(/\n/g, ' ')}>
          {title.split('\n').map(line => <span key={line} className="sidebar-title-line" aria-hidden>{line}</span>)}
        </h1>
        <div className="sidebar-bio">{bio}</div>
        <hr className="sidebar-divider" />
        <SidebarNav />
      </div>
      <div className="sidebar-gif">
        <div className="sidebar-gif-frame">
          <img src={sprites} alt="" className="pixel-sprites" aria-hidden draggable={false} />
          <hr className="sidebar-divider sidebar-gif-rule" aria-hidden />
        </div>
      </div>
      <p className="sidebar-copyright">Armin Mohammadi • 2026</p>
    </aside>
  )
}
