import { useState } from 'react'
import { Link } from 'react-router-dom'
import LoopVideo from './LoopVideo'
import PixelRevealMedia from './PixelRevealMedia'
import { WORKS, upNextAfter, cursorFor, type Work, type WorkKey } from '../lib/works'

// "Up Next": the two works after this case study in the landing's reading order (lib/works.ts), as the landing shows
// them: the pixel clip that depixelizes into the real one on hover (or a single clip, or the still), the same title and subtext, and the
// same link and cursor (case study, devpost, or coming soon).
function UpNextCard({ work }: { work: WorkKey }) {
  const w: Work = WORKS[work]
  const [hovered, setHovered] = useState(false)
  const media = w.video && w.pixelVideo
    ? <PixelRevealMedia pixel={w.pixelVideo} actual={w.video} revealed={hovered} label={w.alt} />
    : w.video
      ? <LoopVideo src={w.video} label={w.alt} />
      : <img src={w.artwork} alt={w.alt} decoding="async" draggable={false} />

  const props = {
    className: `rl-upnext-card rl-upnext-card--${work}`,
    'data-cursor': cursorFor(w),
    onPointerEnter: () => setHovered(true),
    onPointerLeave: () => setHovered(false),
  }
  const content = (
    <>
      <div className="rl-upnext-artwork">
        {media}
      </div>
      <div>
        <p className="rl-upnext-title">{w.title}</p>
        <p className="rl-upnext-desc">{w.description}</p>
      </div>
    </>
  )

  if (w.to) return <Link to={w.to} {...props}>{content}</Link>
  if (w.href) return <a href={w.href} target="_blank" rel="noreferrer" {...props}>{content}</a>
  return <div {...props}>{content}</div>
}

export default function UpNext({ current }: { current: WorkKey }) {
  return (
    <section className="rl-upnext">
      <h2 className="rl-upnext-heading">Up Next</h2>
      <div className="rl-upnext-row">
        {upNextAfter(current).map(w => <UpNextCard key={w} work={w} />)}
      </div>
    </section>
  )
}
