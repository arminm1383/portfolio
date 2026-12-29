import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import '../pages/CaseStudyKit.css'

export function CountUp({ to, decimals = 0, suffix = '' }: { to: number; decimals?: number; suffix?: string }) {
  const [val, setVal] = useState(0)
  const spanRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = spanRef.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      obs.disconnect()
      const start = performance.now()
      const dur = 650
      function frame(now: number) {
        const t = Math.min((now - start) / dur, 1)
        setVal((1 - Math.pow(1 - t, 3)) * to)
        if (t < 1) requestAnimationFrame(frame)
        else setVal(to)
      }
      requestAnimationFrame(frame)
    }, { threshold: 0.4 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [to])

  return <span ref={spanRef}>{val.toFixed(decimals)}{suffix}</span>
}

// A stat counts up when it has a number; otherwise its label is shown as written ("3 → 3", "1st").
// `lead` is a Body/Stat line above the number, `unit` a Bold 16 accent word after it ("users rated / 95% total confidence")
export type Stat = { text: string; lead?: string; unit?: string } & ({ to: number; decimals?: number; suffix?: string } | { value: string })

export function Stats({ items }: { items: Stat[] }) {
  return (
    <div className="ck-grid">
      {items.map(s => (
        <div key={s.text} className="ck-panel ck-stat">
          {s.lead && <p className="ck-body-stat">{s.lead}</p>}
          <span className="ck-stat-num">
            {'value' in s ? s.value : <CountUp to={s.to} decimals={s.decimals} suffix={s.suffix} />}
            {s.unit && <>{' '}<span className="ck-stat-unit">{s.unit}</span></>}
          </span>
          <p className="ck-body-stat">{s.text}</p>
        </div>
      ))}
    </div>
  )
}

export function Card({ icon, title, row, children }: { icon?: string; title: string; row?: boolean; children: ReactNode }) {
  const copy = (
    <>
      <h3 className="ck-card-title">{title}</h3>
      <p className="ck-body-stat">{children}</p>
    </>
  )
  return (
    <div className={`ck-panel ck-card${row ? ' ck-card--row' : ''}`}>
      {icon && <span className="ck-tile-icon"><img src={icon} alt="" /></span>}
      {row ? <div className="ck-card-copy">{copy}</div> : copy}
    </div>
  )
}

// A pain point: white tile with the accent chip over its art (or stat), then title and copy
export function PainPoint({ chip, wide, title, children, art }: {
  chip: string; wide?: boolean; title: string; children: ReactNode; art: ReactNode
}) {
  return (
    <div className="ck-pain">
      <div className="ck-tile ck-pain-card">
        <span className={`ck-pain-chip${wide ? ' ck-pain-chip--wide' : ''}`}>{chip}</span>
        {art}
      </div>
      <div className="ck-pain-text">
        <p className="ck-pain-title">{title}</p>
        <p className="ck-pain-body">{children}</p>
      </div>
    </div>
  )
}

export function IconList({ label, items }: { label: string; items: { icon: string; text: string }[] }) {
  return (
    <div className="ck-panel">
      <h3 className="ck-panel-label">{label}</h3>
      <ul className="ck-list">
        {items.map(q => (
          <li key={q.text} className="ck-list-item">
            <span className="ck-tile-icon"><img src={q.icon} alt="" /></span>
            <p>{q.text}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ── Annotated figures: boxes in Figma px on the figure's 850-wide stage (see CaseStudyKit.css) ──

export type Box = [x: number, y: number, w: number, h: number]
export type Callout = { at: Box; text: string; compact?: boolean }
export type Shot = { src: string; at: Box; alt: string; screen?: boolean }

const stageBox = ([x, y, w, h]: Box) =>
  ({ '--x': x, '--y': y, '--w': w, '--ih': h }) as CSSProperties

// A live screen placed on the stage (e.g. a response card drawn as text)
export function StageScreen({ at, className = '', children }: { at: Box; className?: string; children: ReactNode }) {
  return <div className={`ck-stage-item ck-screen ${className}`} style={stageBox(at)}>{children}</div>
}

function Connector({ at: [x, y, w, h] }: { at: Box }) {
  const across = w >= h
  const style = { '--x': x, '--y': y, '--w': across ? w : 1.25, '--lh': across ? 1.25 : h } as CSSProperties
  return <span className="ck-connector" style={style} aria-hidden />
}

export function Figure({ caption, height, shots = [], children, callouts = [], lines = [], bleed }: {
  caption: ReactNode
  height?: number
  shots?: Shot[]
  children?: ReactNode
  callouts?: Callout[]
  lines?: Box[]
  bleed?: boolean
}) {
  const plain = height === undefined
  return (
    <figure className={`ck-panel ck-figure${bleed ? ' ck-panel--bleed' : ''}`}>
      <figcaption className="ck-caption ck-panel-caption">{caption}</figcaption>
      {plain ? (
        shots.map(s => (
          <div key={s.src} className={s.screen ? 'ck-screen' : undefined}>
            <img src={s.src} alt={s.alt} className="ck-figure-media" width={s.at[2]} height={s.at[3]} draggable={false} />
          </div>
        ))
      ) : (
        <div className="ck-stage" style={{ '--h': height } as CSSProperties}>
          {shots.map(s => (
            <div key={s.src} className={`ck-stage-item ck-stage-shot${s.screen ? ' ck-screen' : ''}`} style={stageBox(s.at)}>
              <img src={s.src} alt={s.alt} draggable={false} />
            </div>
          ))}
          {children}
          {lines.map((l, i) => <Connector key={i} at={l} />)}
          {callouts.map(c => (
            <p key={c.text} className={`ck-stage-item ck-callout${c.compact ? ' ck-callout--compact' : ''}`} style={stageBox(c.at)}>
              {c.text}
            </p>
          ))}
        </div>
      )}
    </figure>
  )
}

export type Media = { caption: string; alt: string; frame?: string } & ({ img: string } | { video: ReactNode })

export function MediaRow({ caption, items }: { caption: string; items: Media[] }) {
  return (
    <figure className="ck-panel">
      <figcaption className="ck-caption ck-panel-caption">{caption}</figcaption>
      <div className="ck-media-row">
        {items.map(m => (
          <figure key={m.caption} className="ck-media">
            <div className={`ck-screen ck-media-frame${m.frame ? ` ${m.frame}` : ''}`}>
              {'img' in m ? <img src={m.img} alt={m.alt} draggable={false} /> : m.video}
            </div>
            <figcaption className="ck-caption">{m.caption}</figcaption>
          </figure>
        ))}
      </div>
    </figure>
  )
}
