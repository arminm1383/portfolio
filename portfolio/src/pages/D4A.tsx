import { useState, useEffect, useRef } from 'react'
import UpNext from '../components/UpNext'
import './FindyCaseStudy.css'
import { Stats, Card, IconList, Figure, PainPoint, type Callout, type Box } from '../components/CaseStudyKit'
import './D4A.css'
import TopNavbar from '../components/TopNavbar'
import LoopVideo, { type LoopVideoSource } from '../components/LoopVideo'
import { useRevealWhenReady } from '../lib/pageReady'

import heroMp4    from '../assets/images/d4a-cs-hero-v5.mp4'
import heroWebm   from '../assets/images/d4a-cs-hero-v5.webm'
import heroPoster from '../assets/images/d4a-cs-hero-v5-poster.jpg'
import iconCampaign    from '../assets/images/d4a-cs-icon-campaign.svg'
import iconAccountTree from '../assets/images/d4a-cs-icon-account-tree.svg'
import iconWeb         from '../assets/images/d4a-cs-icon-web.svg'
import iconQuote       from '../assets/images/d4a-cs-icon-format-quote.svg'
import iconGiving      from '../assets/images/d4a-cs-icon-volunteer-activism.svg'
import iconMonitoring  from '../assets/images/d4a-cs-icon-monitoring.svg'
import iconStudents    from '../assets/images/d4a-cs-icon-diversity-3.svg'
import iconFormatSize  from '../assets/images/d4a-cs-icon-format-size.svg'
import iconVoiceOver   from '../assets/images/d4a-cs-icon-record-voice-over.svg'
// Website renders: real pages (photos, tiny Montserrat/Lexend type) shown at thumbnail scale, so they ship as 2x
// Figma exports (4x for the 200-wide evolution shots) inside live browser windows rather than being rebuilt
import currentSite    from '../assets/images/d4a-cs-current-site.jpg'
import campaignHero   from '../assets/images/d4a-cs-campaign-hero.jpg'
import campaignStats  from '../assets/images/d4a-cs-campaign-stats.jpg'
import campaignStory  from '../assets/images/d4a-cs-campaign-story.jpg'
import evoBefore      from '../assets/images/d4a-cs-evo-before.jpg'
import evoV2          from '../assets/images/d4a-cs-evo-v2.jpg'
import evoV3          from '../assets/images/d4a-cs-evo-v3.jpg'
import evoV4          from '../assets/images/d4a-cs-evo-v4.jpg'
import finalStudents  from '../assets/images/d4a-cs-final-students.jpg'
import finalPrograms  from '../assets/images/d4a-cs-final-programs.jpg'
import finalAsk       from '../assets/images/d4a-cs-final-ask.jpg'
import finalPaths     from '../assets/images/d4a-cs-final-paths.jpg'

// Sidebar tabs in page order (the Figma frame lists Solution before Design System, but the page runs the other way,
// and the scroll-spy needs page order)
const NAV_ITEMS = [
  { id: 'background',    label: 'Background'    },
  { id: 'problem',       label: 'Problem'       },
  { id: 'research',      label: 'Research'      },
  { id: 'design-system', label: 'Design System' },
  { id: 'solution',      label: 'Solution'      },
  { id: 'reflection',    label: 'Reflection'    },
]

// UWAccessComputingLoop cut to the 900×450 hero: 1280×640 from the 1280×720 source (1.42x; the source caps it)
const HERO_VIDEO: LoopVideoSource = { webm: heroWebm, mp4: heroMp4, poster: heroPoster }

const SPY_LINE = 0.35        // a section is current once its top passes this fraction of the window
const SCROLL_LOCK_MS = 1200  // fallback for browsers without `scrollend`

const CHIPS = ['UX Research', 'Accessible Design', 'Information Architecture', 'Stakeholder Interviews', 'UX/UI']
const TEAM = ['HCI Faculty', 'PhD Researchers', 'Industry Designer', 'Student Designers']
const TOOLS = ['Figma', 'FigJam', 'WCAG', 'Claude']

const ROLE_ITEMS = [
  { icon: iconCampaign, text: 'Translated survey data and student stories into TogetherUW, a fundraising campaign shipped to UW.' },
  { icon: iconAccountTree, text: 'Mapped the AccessComputing site’s information architecture to find where key resources were buried.' },
  { icon: iconWeb, text: 'Drove the homepage redesign, merging three design directions into the high-fidelity version handed to UW.' },
]

const GAPS = [
  { pill: 'Funding Cuts Affected Resources and Events', stat: '$3M', caption: 'in NSF funding lost in 2026',
    title: 'Lost funding put programs at risk', text: 'Travel grants, mentorship, and community events all depended on federal dollars.' },
  { pill: 'Poor Site Visibility Affected User Engagement', stat: '18+', caption: 'student and resource pages in nested menus',
    title: 'Resources were buried in menus', text: 'Members relied on the newsletter, finding helpful pages only when we showed them.' },
  { pill: 'No Stories Reflecting the Actual Students Supported', stat: '0', caption: 'student stories on the homepage',
    title: 'The homepage had no story', text: 'It sorted visitors by audience, and Donate led to an unbranded UW gifts page.' },
]

const SURVEY = [
  { stat: '80%', text: 'felt AccessComputing gave them an important sense of belonging in computing' },
  { stat: '78%', text: 'said it offered opportunities that helped them advance' },
  { stat: '98%', text: 'agreed AccessComputing should continue into the future' },
]

const QUOTES = [
  { quote: '“I always saw myself using technology rather than building it. AccessComputing showed me there were people with disabilities creating actual systems.”',
    who: 'Cameron, blind and low vision PhD student' },
  { quote: '“Navigating the tech world with a disability can be very isolating. Just knowing that there’s a group out there of people like you is so so important.”',
    who: 'AccessComputing member survey' },
]

// Annotated site (Figma "Annotated Site", 850×430 stage)
const SITE_CALLOUTS: Callout[] = [
  { at: [20, 22, 200, 100], text: 'Looking for travel funding, a hard-of-hearing PhD graduate hit a dead end two menus deep.' },
  { at: [630, 22, 200, 100], text: 'Donate sent visitors to a UW gifts page with no AccessComputing branding.' },
  { at: [630, 200, 200, 100], text: 'The homepage sorted visitors by audience, but never showed the impact behind the program.' },
  { at: [20, 280, 200, 120], text: 'Helpful pages like employment resources sat below the fold, and members didn’t know they existed.' },
]
const SITE_LINES: Box[] = [
  [220, 30, 185, 1.25], [403.75, 30, 1.25, 16], [580, 52, 50, 1.25],
  [505, 200, 125, 1.25], [630, 200, 1.25, 32], [220, 300, 62, 1.25],
]

// Current information architecture: five menus under Home; highlighted pages are the ones members hunted for
const IA_MENUS: { menu: string; pages: (string | { hit: string })[] }[] = [
  { menu: 'About', pages: ['Mission and Vision', 'People', 'Projects', 'History', 'Partners', 'News', 'Contact Us'] },
  { menu: 'For Students', pages: ['Overview of Programs', 'Community', 'Webinars', 'Research Funding', { hit: 'Travel Funding' },
    'Workshops', 'Choose Computing', 'Resources for Students'] },
  { menu: 'For Educators & Employers', pages: ['Overview of Programs', 'Partner Community', 'Minigrants', 'Leadership Development',
    'Webinars', { hit: 'Travel Funding' }, 'Workshops', 'Mailing List', 'Resources for Educators', 'Resources for Employers'] },
  { menu: 'Resources', pages: ['For Students', 'For Educators', 'For Employers', { hit: 'Resources by Type' }, '+ 10 nested types'] },
  { menu: 'Donate', pages: [{ hit: 'UW Gifts page' }] },
]

const PRINCIPLES = [
  { icon: iconGiving, title: 'Make Giving Frictionless', text: 'Donating should be intuitive, apparent, and non-intrusive to target users.' },
  { icon: iconMonitoring, title: 'Pull Stats Out of Paragraphs', text: 'Impact numbers become bold visual callouts instead of sentences buried in text.' },
  { icon: iconStudents, title: 'Show Real Students', text: 'Names, faces, and stories like Cameron’s show donors exactly what’s at stake.' },
]

const SWATCHES = [
  { name: 'UW Purple', hex: '#502C89', use: 'Headings, links, and navigation', ratio: '10.2 : 1', verdict: 'AAA', ink: '#fff' },
  { name: 'UW Gold', hex: '#BBA474', use: 'White text on brand gold', ratio: '2.4 : 1', verdict: 'Fails AA', ink: '#fff', fails: true },
  { name: 'Adjusted Gold', hex: '#83743F', use: 'Buttons and section headers', ratio: '4.6 : 1', verdict: 'Passes AA', ink: '#fff' },
  { name: 'Lavender Tint', hex: '#EDE8F6', use: 'Backgrounds behind purple text', ratio: '8.5 : 1', verdict: 'AAA', ink: '#502c89' },
]

const SYSTEM_RULES = [
  { icon: iconFormatSize, title: 'Readable by Default',
    text: 'Body copy moved up to 20px Montserrat, answering feedback that the old site’s text was too small to read.' },
  { icon: iconVoiceOver, title: 'Built for Screen Readers',
    text: 'Screen-reader-only hero text, alt text on every graphic, and a Claude skill that tags each design before handoff.' },
]

interface Module { src: string; alt: string; title: string; text: string; chrome?: boolean }

const CAMPAIGN: Module[] = [
  { src: campaignHero, chrome: true, title: 'Making Donating Frictionless',
    alt: 'TogetherUW campaign header, “Empowering disabled students in computing”, with the amount raised and a Give Now button beside a photo of students',
    text: 'The page opens with the funding goal and a give button above the fold, so ready donors never have to search.' },
  { src: campaignStats, title: 'Turn numbers into visuals',
    alt: 'Two infographic cards: 28% of the U.S. population has a disability but only 2% of computing majors do, and a bar chart of a 2.5x graduation rate with AccessComputing support',
    text: 'The 2.5x graduation rate and the 2% representation gap became charts, each paired with alt text for screen readers.' },
  { src: campaignStory, title: 'Center a real student',
    alt: 'Cameron’s Story: a portrait of Cameron beside his quote about mailing his graduation stole to AccessComputing',
    text: 'Cameron approved his own words, putting a real student and his graduation stole at the heart of the ask.' },
]

const EVOLUTION = [
  { src: evoBefore, label: 'Before · Current site', alt: 'The current AccessComputing homepage',
    text: 'Visitors were sorted by audience right away, with no story, no stats, and Donate tucked into the navigation.' },
  { src: evoV2, label: 'V2 · My direction', alt: 'A low-fidelity homepage wireframe',
    text: 'A lo-fi, IA-first layout that capped student resources at four.' },
  { src: evoV3, label: 'V3 · Merged high-fi', alt: 'A high-fidelity homepage combining the team’s directions',
    text: 'Our team combined our strongest ideas into one high-fidelity page.' },
  { src: evoV4, label: 'V4 · Leadership review', alt: 'The homepage version approved by leadership',
    text: 'Designs were approved by leadership and handoff to UW begun.' },
]

const FINAL: Module[] = [
  { src: finalStudents, chrome: true, title: 'Leading With Students',
    alt: 'Redesigned homepage hero, “Breaking Barriers for Students with Disabilities”, over a carousel of student photos and a member quote',
    text: 'The landing opens on real students and a member’s own words, so visitors meet the people behind the mission before anything else.' },
  { src: finalPrograms, title: 'Surfacing Buried Programs',
    alt: 'Explore our Programs: three cards for Student Community, Research Experiences and Career Support',
    text: 'Student community, research experiences, and career support, once nested two menus deep, now sit one scroll from the top.' },
  { src: finalAsk, title: 'Making the Ask Clear',
    alt: 'A donation section with the funding story, stats of 1600+ students supported and a 2.5x graduation rate, and a Donate Today button',
    text: 'Impact stats sit right beside one clear donate button, so the case for giving and the way to give live together.' },
  { src: finalPaths, title: 'A Path for Every Stakeholder',
    alt: 'Get Involved: separate cards for Students, Educators & Employers, and Donors',
    text: 'Students, educators and employers, and donors each get their own entry point, reflecting the groups we mapped in research.' },
]

function BrowserWindow({ src, alt, chrome = false }: { src: string; alt: string; chrome?: boolean }) {
  return (
    <div className="ck-screen d4a-browser">
      {chrome && <div className="d4a-browser-chrome" aria-hidden><span /><span /><span /></div>}
      <img src={src} alt={alt} draggable={false} />
    </div>
  )
}

function Modules({ caption, modules }: { caption: string; modules: Module[] }) {
  return (
    <figure className="ck-panel">
      <figcaption className="ck-caption ck-panel-caption">{caption}</figcaption>
      <div className="d4a-modules">
        {modules.map(m => (
          <div key={m.title} className="d4a-module">
            <BrowserWindow src={m.src} alt={m.alt} chrome={m.chrome} />
            <div className="d4a-module-copy">
              <p className="d4a-module-title">{m.title}</p>
              <p className="d4a-module-text">{m.text}</p>
            </div>
          </div>
        ))}
      </div>
    </figure>
  )
}

export default function D4A() {
  useRevealWhenReady()
  const [active, setActive] = useState(NAV_ITEMS[0].id)
  // While a sidebar click is scrolling, the spy stays on the clicked tab instead of flickering through
  const lockedRef = useRef(false)
  const unlockTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    document.documentElement.style.overflow = 'auto'
    document.documentElement.style.height = 'auto'
    document.body.style.overflow = 'auto'
    document.body.style.height = 'auto'
    return () => {
      document.documentElement.style.overflow = ''
      document.documentElement.style.height = ''
      document.body.style.overflow = ''
      document.body.style.height = ''
    }
  }, [])

  // Scroll-spy: the last section whose top has passed the spy line; the final tab once the page bottoms out
  useEffect(() => {
    function update() {
      if (lockedRef.current) return
      const root = document.documentElement
      if (window.scrollY + window.innerHeight >= root.scrollHeight - 2) {
        setActive(NAV_ITEMS[NAV_ITEMS.length - 1].id)
        return
      }
      const line = window.innerHeight * SPY_LINE
      let found = NAV_ITEMS[0].id
      for (const { id } of NAV_ITEMS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) found = id
      }
      setActive(found)
    }
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  // Release the click lock once the scroll settles, or as soon as the user takes over with wheel/touch/keys
  useEffect(() => {
    const unlock = () => {
      lockedRef.current = false
      window.clearTimeout(unlockTimer.current)
    }
    const events = ['scrollend', 'wheel', 'touchstart', 'keydown'] as const
    events.forEach(e => window.addEventListener(e, unlock, { passive: true }))
    return () => {
      events.forEach(e => window.removeEventListener(e, unlock))
      window.clearTimeout(unlockTimer.current)
    }
  }, [])

  function goTo(id: string) {
    const el = document.getElementById(id)
    if (!el) return
    setActive(id)
    lockedRef.current = true
    window.clearTimeout(unlockTimer.current)
    unlockTimer.current = window.setTimeout(() => { lockedRef.current = false }, SCROLL_LOCK_MS)
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="fcs-page fcs-page--d4a">

      <TopNavbar page="d4a" />

      <div className="fcs-body">

        <aside className="fcs-sidebar">
          <nav className="fcs-nav">
            {NAV_ITEMS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className={['fcs-nav-item', active === id ? 'fcs-nav-item--active' : ''].filter(Boolean).join(' ')}
                aria-current={active === id ? 'location' : undefined}
                onClick={() => goTo(id)}
              >
                {label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="fcs-content">
          <div className="fcs-inner">

            {/* ── Header ── */}
            <header className="fcs-header">
              <div className="fcs-name-org">
                <div className="fcs-org-row">
                  <span className="fcs-org-name">Design4Access @ UCI</span>
                </div>
                <h1 className="fcs-title">AccessComputing</h1>
                <ul className="fcs-chips">
                  {CHIPS.map(chip => <li key={chip} className="fcs-chip">{chip}</li>)}
                </ul>
              </div>
              <p className="fcs-section-body fcs-section-body--muted">
                AccessComputing is a national program at the University of Washington that helps disabled students enter and
                thrive in computing. After its federal funding was cut, our lab partnered with their team to design a donor
                campaign and redesign their website, grounding every decision in the voices of disabled students.
              </p>
              <LoopVideo src={HERO_VIDEO} label="University of Washington and AccessComputing logos on UW purple" className="ck-hero d4a-hero" />
              <div className="fcs-tags">
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Role</span>
                  <span className="fcs-tag-value d4a-role-value">Design Research Assistant</span>
                </div>
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Timeline</span>
                  <span className="fcs-tag-value">Feb. 2026 - Dec. 2026</span>
                </div>
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Team</span>
                  <div className="fcs-tag-values">
                    {TEAM.map(t => <span key={t} className="fcs-tag-value">{t}</span>)}
                  </div>
                </div>
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Tools</span>
                  <div className="fcs-tag-values">
                    {TOOLS.map(t => <span key={t} className="fcs-tag-value">{t}</span>)}
                  </div>
                </div>
              </div>
            </header>

            {/* ── Background ── */}
            <section className="fcs-section ck-section" id="background">
              <div className="ck-group">
                <span className="fcs-section-label">Background</span>
                <h2 className="fcs-section-heading">
                  How do you keep a community for disabled computing students alive after its funding disappears?
                </h2>
                <p className="fcs-section-body">
                  For over 20 years, AccessComputing has helped disabled students graduate with computing degrees and become
                  leaders in tech. In 2026, shifting NSF priorities cut $3 million of its funding. Through Design4Access, a lab
                  run by Professor Stacy Branham’s at UC Irvine, we partnered with the AccessComputing team to help rebuild
                  their support from the ground up.
                </p>
                <IconList label="My role as Design Research Assistant" items={ROLE_ITEMS} />
              </div>
            </section>

            {/* ── Problem ── */}
            <section className="fcs-section ck-section" id="problem">
              <div className="ck-group">
                <span className="fcs-section-label">Problem</span>
                <h2 className="fcs-section-heading">
                  AccessComputing was changing students’ lives, but its website wasn’t telling that story to anyone.
                </h2>
                <p className="ck-lead">leaving three gaps to close....</p>
                <div className="ck-grid">
                  {GAPS.map(g => (
                    <PainPoint key={g.stat} chip={g.pill} wide title={g.title} art={
                      <div className="d4a-gap-stat">
                        <p className="d4a-gap-num">{g.stat}</p>
                        <p className="d4a-gap-caption">{g.caption}</p>
                      </div>
                    }>
                      {g.text}
                    </PainPoint>
                  ))}
                </div>
              </div>
            </section>

            {/* ── Research ── */}
            <section className="fcs-section ck-section" id="research">
              <div className="ck-group">
                <span className="fcs-section-label">Research</span>
                <h2 className="fcs-section-heading">
                  To understand what was at stake, we started by listening to the people AccessComputing serves.
                </h2>
                <figure className="ck-panel">
                  <figcaption className="ck-caption ck-panel-caption">Member survey highlights</figcaption>
                  <ul className="d4a-survey">
                    {SURVEY.map(s => (
                      <li key={s.stat}>
                        <span className="d4a-survey-num">{s.stat}</span>
                        <p className="d4a-survey-text">{s.text}</p>
                      </li>
                    ))}
                  </ul>
                </figure>
                <p className="fcs-section-body">
                  Alongside survey data from AccessComputing members, we held a Q&amp;A with Cameron, a blind and low vision
                  PhD student whose path into computing ran through AccessComputing. Again and again, members described it as
                  the first place they felt they belonged in tech.
                </p>
                <div className="ck-panel">
                  <h3 className="ck-panel-label">In their own words</h3>
                  {QUOTES.map(q => (
                    <figure key={q.who} className="d4a-quote">
                      <img src={iconQuote} alt="" aria-hidden draggable={false} />
                      <div>
                        <blockquote>{q.quote}</blockquote>
                        <figcaption>{q.who}</figcaption>
                      </div>
                    </figure>
                  ))}
                </div>
              </div>

              <div className="ck-group">
                <h2 className="fcs-section-heading">Interviews revealed that members were barely using the website at all.</h2>
                <Figure
                  caption="Breaking down the current AccessComputing site"
                  height={430}
                  bleed
                  shots={[{ src: currentSite, at: [255, 24, 340, 406], screen: true,
                    alt: 'The AccessComputing homepage: a photo banner, a mission paragraph, and audience sections further down' }]}
                  callouts={SITE_CALLOUTS}
                  lines={SITE_LINES}
                />
                <p className="fcs-section-body">
                  Through think-aloud interviews on the live site, both members we spoke with said they rely on the weekly
                  newsletter instead. Each stumbled onto resources they never knew existed, from webinar recordings to
                  disability-focused job boards.
                </p>
              </div>

              <div className="ck-group">
                <h2 className="fcs-section-heading">So who was the redesign actually for?</h2>
                <figure className="ck-panel">
                  <figcaption className="ck-caption ck-panel-caption">Mapping the current site’s information architecture</figcaption>
                  <div className="d4a-ia">
                    <span className="d4a-ia-node d4a-ia-home">Home</span>
                    <ul className="d4a-ia-menus">
                      {IA_MENUS.map(({ menu, pages }) => (
                        <li key={menu} className="d4a-ia-menu">
                          <span className="d4a-ia-node">{menu}</span>
                          <ul className="d4a-ia-pages">
                            {pages.map(p => typeof p === 'string'
                              ? <li key={p} className={p.startsWith('+') ? 'd4a-ia-indent' : undefined}>{p}</li>
                              : <li key={p.hit} className="d4a-ia-hit">{p.hit}</li>)}
                          </ul>
                        </li>
                      ))}
                    </ul>
                    <p className="d4a-ia-legend">
                      With so many resources and pages nested across dozens of pages, students get lost even attempting to
                      navigate the website for suppot.
                    </p>
                  </div>
                </figure>
                <p className="fcs-section-body">
                  Members already found value through the newsletter and a 300-person Discord, so our team reframed the
                  goal: <strong className="d4a-emphasis">make AccessComputing’s impact obvious to funders and to students who
                  hadn’t found it yet</strong>, without breaking what already worked. Reviewing 10 peer nonprofit sites then
                  gave us three principles to design around.
                </p>
                <div className="ck-grid">
                  {PRINCIPLES.map(p => <Card key={p.title} icon={p.icon} title={p.title}>{p.text}</Card>)}
                </div>
              </div>
            </section>

            {/* ── Design System ── */}
            <section className="fcs-section ck-section" id="design-system">
              <div className="ck-group">
                <span className="fcs-section-label">Design System</span>
                <h2 className="fcs-section-heading">
                  Working within UW’s brand meant every color had to pass for the students we were representing.
                </h2>
                <figure className="ck-panel">
                  <figcaption className="ck-caption ck-panel-caption">UW colors, checked against WCAG 2.2 contrast</figcaption>
                  <ul className="d4a-swatches">
                    {SWATCHES.map(s => (
                      <li key={s.name} className="ck-screen">
                        <div className="d4a-swatch-sample" style={{ background: s.hex, color: s.ink }} aria-hidden>Aa</div>
                        <div className="d4a-swatch-copy">
                          <p className="d4a-swatch-name">{s.name}</p>
                          <p className="d4a-swatch-use">{s.hex}  ·  {s.use}</p>
                          <p className={`d4a-swatch-ratio${s.fails ? ' d4a-swatch-ratio--fail' : ''}`}>{s.ratio}  ·  {s.verdict}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </figure>
                <p className="fcs-section-body">
                  As a UW program, AccessComputing had to follow the university’s brand and web guidelines, but its audience
                  includes blind, low vision, deaf, and neurodivergent students. We built a lightweight system from UW’s purple
                  and gold, then checked our color pairings against WCAG 2.2 contrast standards before they reached a mockup.
                </p>
                <div className="d4a-rules">
                  {SYSTEM_RULES.map(r => <Card key={r.title} icon={r.icon} title={r.title} row>{r.text}</Card>)}
                </div>
              </div>
            </section>

            {/* ── Solution ── */}
            <section className="fcs-section ck-section" id="solution">
              <div className="ck-group">
                <span className="fcs-section-label">Solution</span>
                <h2 className="fcs-section-heading d4a-heading-accent">
                  First, we turned the research into a campaign donors could feel.
                </h2>
                <Modules caption="TogetherUW campaign page, shipped to UW" modules={CAMPAIGN} />
                <p className="fcs-section-body">
                  Within my team, I outlined the campaign story and took the page from lo-fi visuals to the version shipped to
                  UW. Feedback rounds with my advisors and collaborators refined the layout, and every graphic was paired with
                  alt text so screen reader users get the same story.
                </p>
              </div>
              <div className="ck-group">
                <h2 className="fcs-section-heading d4a-heading-accent">Then, we rebuilt the core of AccessComputing.</h2>
                <figure className="ck-panel">
                  <figcaption className="ck-caption ck-panel-caption">How the homepage evolved</figcaption>
                  <ol className="d4a-steps">
                    {EVOLUTION.map(s => (
                      <li key={s.label} className="d4a-step">
                        <BrowserWindow src={s.src} alt={s.alt} />
                        <div className="d4a-step-copy">
                          <p className="d4a-step-label">{s.label}</p>
                          <p className="d4a-step-text">{s.text}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </figure>
                <Modules caption="The final homepage system" modules={FINAL} />
              </div>
            </section>

            {/* ── Reflection ── */}
            <section className="fcs-section ck-section" id="reflection">
              <div className="ck-group">
                <span className="fcs-section-label">Reflection</span>
                <h2 className="fcs-section-heading">
                  Designing with disabled students, not just for them, shaped every decision.
                </h2>
                <Stats items={[
                  { to: 2, text: 'Mockups designed and shipped to UW' },
                  { to: 4, text: 'Homepage iterations' },
                  { to: 1, text: 'Claude skill for screen-reader tagging' },
                ]} />
                <p className="fcs-section-body">
                  AccessComputing taught me that accessible design starts long before contrast checks, with whose voices shape
                  the problem in the first place. Next, we hand the redesign to UW’s web team and design the remaining pages,
                  while I carry these methods into PACE, a tool helping computing faculty choose accessible software.
                </p>
              </div>
            </section>

            <div className="fcs-divider fcs-divider--section" />

            <UpNext current="d4a" />

          </div>
        </main>

      </div>

    </div>
  )
}
