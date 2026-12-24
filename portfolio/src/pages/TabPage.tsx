import { type CSSProperties } from 'react'
import './TabPage.css'
import LoopVideo from '../components/LoopVideo'
import { ABOUT_COLUMNS, PLAY_COLUMNS, TABS, type TabKey } from '../lib/landingTabs'
import { useStagedReveal } from '../lib/pageReady'

const lu = (n: number) => `calc(${n} * var(--lu))`

// About (Figma 2542:962) and Play (2542:1107) as their own pages: the bio under the fixed breadcrumb
// (components/PageCrumbs.tsx, drawn by LandingLayout), and three columns of photos or clips that scroll with the page
export default function TabPage({ tab }: { tab: TabKey }) {
  const { label, bio, bioWidth, gridX } = TABS[tab]

  useStagedReveal([
    { selector: '.tab-page-bio', at: 0, duration: 0.5, rise: 6 },
    { selector: '.tab-page-grid', at: 0.08, duration: 0.55, rise: 12 },
  ])

  return (
    <main className={`tab-page tab-page--${tab}`} style={{ '--grid-x': gridX } as CSSProperties}>
      <h1 className="tab-page-title">{label}</h1>
      <div className="tab-page-bio" style={{ width: lu(bioWidth) }}>
        {bio.map(p => <p key={p}>{p}</p>)}
      </div>
      <div className="tab-page-grid" aria-label={tab === 'play' ? 'Projects' : 'Photos'}>
        {tab === 'play' ? PLAY_COLUMNS.map(col => (
          <div key={col.w} className="tab-page-column" style={{ width: lu(col.w) }}>
            {col.items.map(it => (
              <figure key={it.caption} className="tab-page-photo" style={{ gap: lu(it.gap) }}>
                {it.kind === 'sprite' ? (
                  <div className="tab-page-sprite">
                    <div className="tab-page-sprite-card">
                      <img src={it.src} alt={it.alt} decoding="async" draggable={false} />
                    </div>
                  </div>
                ) : (
                  <LoopVideo
                    src={it.video}
                    className={`tab-page-video${it.square ? ' tab-page-video--square' : ''}`}
                    style={{ height: lu(it.h) }}
                  />
                )}
                <figcaption>
                  <span>{it.caption}</span>
                  <span className="tab-page-date">{it.date}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        )) : ABOUT_COLUMNS.map(col => (
          <div key={col.w} className="tab-page-column" style={{ width: lu(col.w) }}>
            {col.photos.map(p => (
              <figure key={p.caption} className="tab-page-photo" style={{ gap: lu(p.gap) }}>
                <img
                  src={p.src}
                  alt={p.caption}
                  decoding="async"
                  draggable={false}
                  style={{ height: lu(p.h), objectPosition: p.focus }}
                />
                <figcaption>
                  <span>{p.caption}</span>
                  <span className="tab-page-date">{p.date}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
    </main>
  )
}
