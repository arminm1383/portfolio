import { useState, useEffect, useRef, useCallback } from 'react'
import UpNext from '../components/UpNext'
import './FindyCaseStudy.css'
import { Stats, Figure, StageScreen, IconList } from '../components/CaseStudyKit'
import './RocketLawyerCaseStudy.css'
import TopNavbar from '../components/TopNavbar'
import LoopVideo, { type LoopVideoSource } from '../components/LoopVideo'
import { useRevealWhenReady } from '../lib/pageReady'

import rocketHeroMp4    from '../assets/images/rocket-cs-hero-v5.mp4'
import rocketHeroWebm   from '../assets/images/rocket-cs-hero-v5.webm'
import rocketHeroPoster from '../assets/images/rocket-cs-hero-v5-poster.jpg'
import diagClaude from '../assets/images/rocket-cs-diag-claude.svg'
import diagFigma  from '../assets/images/rocket-cs-diag-figma.svg'
import diagArrow1 from '../assets/images/rocket-cs-diag-arrow1.svg'
import diagUT     from '../assets/images/rocket-cs-diag-ut.svg'
import diagArrow2 from '../assets/images/rocket-cs-diag-arrow2.svg'
import diagRL     from '../assets/images/rocket-cs-diag-rl.svg'
import iconChat     from '../assets/images/rocket-cs-icon-chat.svg'
import iconCopilot  from '../assets/images/rocket-cs-icon-copilot.svg'
import iconBalance  from '../assets/images/rocket-cs-icon-balance.svg'
import iconDocument from '../assets/images/rocket-cs-icon-document.svg'
import iconSparkle  from '../assets/images/rocket-cs-icon-sparkle.svg'
import iconQuote    from '../assets/images/cs-icon-format-quote-red.svg'
import affinityMap        from '../assets/images/rocket-cs-affinity-map.webp'
import negotiateBreakdown from '../assets/images/rocket-cs-negotiate-breakdown.webp'
import businessCenterV1   from '../assets/images/rocket-cs-business-center-v1.webp'
import matterCard         from '../assets/images/rocket-cs-matter-card.webp'
import versionControl     from '../assets/images/rocket-cs-version-control.webp'
import versionHistory     from '../assets/images/rocket-cs-version-history-panel.webp'
import businessCenterHome from '../assets/images/rocket-cs-business-center-home.webp'
import documentManagement from '../assets/images/rocket-cs-document-management.webp'
import copilotIntegration from '../assets/images/rocket-cs-copilot-integration.webp'

const NAV_ITEMS = [
  { id: 'background', label: 'Background' },
  { id: 'problem',    label: 'Problem' },
  { id: 'research',   label: 'UX Research' },
  { id: 'process',    label: 'Design Process' },
  { id: 'final',      label: 'Final Designs' },
  { id: 'results',    label: 'Reflection' },
]

function cubicBezierEase(t: number, x1: number, y1: number, x2: number, y2: number): number {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
  const sX = (u: number) => ((ax * u + bx) * u + cx) * u
  const sY = (u: number) => ((ay * u + by) * u + cy) * u
  const dX = (u: number) => (3 * ax * u + 2 * bx) * u + cx
  let u = t
  for (let i = 0; i < 8; i++) {
    const dx = sX(u) - t
    if (Math.abs(dx) < 1e-7) break
    const d = dX(u)
    if (Math.abs(d) < 1e-7) break
    u -= dx / d
  }
  return sY(u)
}

const EASE_X1 = 0.76, EASE_Y1 = 0, EASE_X2 = 0.24, EASE_Y2 = 1
const SCROLL_DURATION = 650

// The landing card's Rocket summary clip (1540×952) cropped 31px top and bottom to the hero's 900:520, never upscaled (1.71x)
const HERO_CLIP: LoopVideoSource = { webm: rocketHeroWebm, mp4: rocketHeroMp4, poster: rocketHeroPoster }

// Like the landing's work cards: restarts from its first frame on scrolling into view, pauses off screen
function Clip({ src, className }: { src: LoopVideoSource; className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return video.pause()
        video.currentTime = 0
        video.play().catch(() => {})
      },
      { threshold: 0.1 }
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  return <LoopVideo ref={videoRef} src={src} className={className} label="Rocket Copilot answering a contract question" />
}

const QUESTIONS = [
  { icon: iconChat,     text: 'How accurately are response patterns in Rocket Copilot addressing user needs from AI?' },
  { icon: iconCopilot,  text: 'To what extent do users trust Copilot AI when it comes to automating legal tasks?' },
  { icon: iconBalance,  text: 'What pain points do users face when trying to collaborate on a document with other parties?' },
  { icon: iconDocument, text: 'How are users currently managing their own documents and small business workflows?' },
]

const QUOTES = [
  { who: 'Small Business Owner', text: '“How do I have to get these pieces of critical information organized and communicated without constantly relying on an attorney at every step.”' },
  { who: 'Attorney', text: '“At what point in the process is...this core distinction of legal advice vs. information being communicated by Copilot.”' },
]

export default function RocketLawyerCaseStudy() {
  useRevealWhenReady()
  const [active, setActive] = useState('')
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    document.documentElement.style.overflow = 'auto'
    document.documentElement.style.height = 'auto'
    return () => {
      document.documentElement.style.overflow = ''
      document.documentElement.style.height = ''
    }
  }, [])

  useEffect(() => {
    function update() {
      const threshold = window.innerHeight * 0.35
      let found = ''
      for (const { id } of NAV_ITEMS) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= threshold + 60) found = id
      }
      setActive(found)
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    function checkArrows() {
      document.querySelectorAll<HTMLElement>('.fcs-diag-arrow-wrap, .rl-flow').forEach(el => {
        if (el.classList.contains('fcs-arrow--drawn')) return
        const { top, bottom } = el.getBoundingClientRect()
        if (top < window.innerHeight * 0.9 && bottom > 0) el.classList.add('fcs-arrow--drawn')
      })
    }
    window.addEventListener('scroll', checkArrows, { passive: true })
    checkArrows()
    return () => window.removeEventListener('scroll', checkArrows)
  }, [])

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    const startY = window.scrollY
    // Lands the section's label level with the first tab (y=100): 100 minus the section's 56px padding
    const targetY = el.getBoundingClientRect().top + startY - 44
    const startTime = performance.now()
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    function frame(now: number) {
      const elapsed = Math.min(now - startTime, SCROLL_DURATION)
      const eased = cubicBezierEase(elapsed / SCROLL_DURATION, EASE_X1, EASE_Y1, EASE_X2, EASE_Y2)
      window.scrollTo(0, startY + (targetY - startY) * eased)
      rafRef.current = elapsed < SCROLL_DURATION ? requestAnimationFrame(frame) : null
    }
    rafRef.current = requestAnimationFrame(frame)
  }, [])

  return (
    <div className="fcs-page fcs-page--rocket">

      <TopNavbar page="rocket" />

      <div className="fcs-body">

        <aside className="fcs-sidebar">
          <nav className="fcs-nav">
            {NAV_ITEMS.map(({ id, label }) => (
              <button
                key={id}
                className={`fcs-nav-item${active === id ? ' fcs-nav-item--active' : ''}`}
                onClick={() => scrollTo(id)}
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
                  <span className="fcs-org-name">Rocket Lawyer</span>
                </div>
                <h1 className="fcs-title">Rocket Copilot</h1>
              </div>
              <Clip src={HERO_CLIP} className="ck-hero" />
              <div className="fcs-tags">
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Role</span>
                  <span className="fcs-tag-value">UX Research Intern</span>
                </div>
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Timeline</span>
                  <span className="fcs-tag-value">June 2026 - Sep. 2026</span>
                </div>
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Team</span>
                  <div className="fcs-tag-values">
                    <span className="fcs-tag-value">Product Management</span>
                    <span className="fcs-tag-value">Product Design</span>
                    <span className="fcs-tag-value">UX Research</span>
                  </div>
                </div>
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Tools</span>
                  <div className="fcs-tag-values">
                    <span className="fcs-tag-value">Figma</span>
                    <span className="fcs-tag-value">UserTesting</span>
                    <span className="fcs-tag-value">Claude</span>
                    <span className="fcs-tag-value">Amplitude</span>
                  </div>
                </div>
              </div>
            </header>

            {/* ── Background ── */}
            <section className="fcs-section ck-section" id="background">
              <div className="ck-group">
                <span className="fcs-section-label">Background</span>
                <h2 className="fcs-section-heading">About Rocket Copilot</h2>
                <p className="fcs-section-body">
                  Our Rocket Lawyer users resonate deeply with the legal support our platform provides their small
                  businesses. Between offering legal information and generating documents, the platform has done well to
                  build an audience, but to retain these users consistently, our team designed an ecosystem dedicated to
                  managing the business experience, supported by Rocket Copilot, our AI-powered legal assistant.
                </p>
              </div>
              <div className="ck-group">
                <h2 className="fcs-section-heading">Redefining Legal Tech with AI</h2>
                <p className="fcs-section-body">
                  In pursuit of evolving the legal-tech experience to incorporate AI tools for customers, internally, the
                  design team was also completely restructuring their workflow to maximize data-backed solutions. As part
                  of this, I was brought on to develop a Claude-powered UX research pipeline and study how small business
                  users were interacting with Copilot.
                </p>
                <div className="fcs-bg-diagram" aria-hidden>
                  <div className="fcs-bg-diagram-left">
                    <img src={diagClaude} alt="" className="fcs-bg-diag-logo fcs-bg-diag-logo--claude" />
                    <img src={diagFigma}  alt="" className="fcs-bg-diag-logo fcs-bg-diag-logo--figma" />
                  </div>
                  <div className="fcs-diag-arrow-wrap">
                    <img src={diagArrow1} alt="" className="fcs-bg-diag-arrow fcs-bg-diag-arrow--1" />
                  </div>
                  <img src={diagUT} alt="" className="fcs-bg-diag-logo fcs-bg-diag-logo--ut" />
                  <div className="fcs-diag-arrow-wrap fcs-diag-arrow-wrap--seq">
                    <img src={diagArrow2} alt="" className="fcs-bg-diag-arrow fcs-bg-diag-arrow--2" />
                  </div>
                  <img src={diagRL} alt="" className="fcs-bg-diag-logo fcs-bg-diag-logo--rl" />
                </div>
              </div>
            </section>

            {/* ── Problem ── */}
            <section className="fcs-section ck-section" id="problem">
              <div className="ck-group">
                <span className="fcs-section-label">Problem</span>
                <h2 className="fcs-section-heading">End-to-end Flows felt Disconnected from User Needs</h2>
                <p className="fcs-section-body">
                  Users’ business needs were not quite captured by the existing Negotiate &amp; Sign project. Copilot,
                  integrated within the negotiation and signature process of legal workflows, was failing to keep users
                  retained consistently with the platform, despite the features themselves being positively received. We
                  suspected the issue wasn’t the AI itself, but the workspace it was wrapped within.
                </p>
                <Stats items={[
                  { to: 13.7, decimals: 1, suffix: '%', text: 'drop in Copilot usage over the course of 3 months' },
                  { to: 26.9, decimals: 1, suffix: '%', text: 'drop in subscription rates over the course of 3 months' },
                  { to: 44, suffix: '%', text: 'drop in weekly user activity after 3 weeks of use' },
                ]} />
                <div className="rl-flow" aria-hidden>
                  <span className="rl-flow-side rl-flow-side--left" />
                  <span className="rl-flow-side rl-flow-side--right" />
                  <span className="rl-flow-across" />
                  <span className="rl-flow-down" />
                  <span className="rl-flow-head">
                    <svg width="14" height="8" viewBox="0 0 14 8" fill="none">
                      <path d="M1 1l6 6 6-6" stroke="#000" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
                <p className="rl-statement">
                  How can we integrate Copilot into a platform centered around the use cases, experiences, and legal needs
                  small business users with limited legal knowledge face?
                </p>
                <p className="fcs-section-body">
                  To address this, we centered our study around what needed to change within Copilot itself, as well as
                  how users access it throughout the platform, in hopes of better optimizing Rocket Lawyer for the
                  aforementioned business metrics.
                </p>
                <IconList label="Research Questions" items={QUESTIONS} />
              </div>
            </section>

            {/* ── UX Research ── */}
            <section className="fcs-section ck-section" id="research">
              <div className="ck-group">
                <span className="fcs-section-label">UX Research</span>
                <h2 className="fcs-section-heading">Quantifying our Users</h2>
                <p className="fcs-section-body">
                  Despite prior data consistently validating the need for small business users to streamline legal
                  workflows, our analytics simply weren’t holding up as expected. Through initial surveys, we gained a
                  high-level foundation of the features and flows users resonated most with in the platform.
                </p>
                <Stats items={[
                  { to: 15, suffix: '+', text: 'user interviews with business owners and attorneys' },
                  { to: 12, suffix: '+', text: 'participants in Negotiate & Sign focus groups' },
                  { to: 20, suffix: '+', text: 'usability studies launched through UserTesting' },
                ]} />
                <p className="fcs-section-body">
                  I started by talking to customers right away, recognizing that only through in-depth, engaging, genuine
                  conversations could I truly understand why users weren’t staying with Copilot.
                </p>
                <div className="ck-panel">
                  {QUOTES.map(q => (
                    <figure key={q.who} className="rl-quote">
                      <img src={iconQuote} alt="" className="rl-quote-icon" />
                      <div className="rl-quote-body">
                        <figcaption className="rl-quote-who">{q.who}</figcaption>
                        <blockquote className="rl-quote-text">{q.text}</blockquote>
                      </div>
                    </figure>
                  ))}
                </div>
                <Figure
                  caption="Affinity map grouping interview insights into themes"
                  shots={[{ src: affinityMap, at: [0, 0, 850, 407], alt: 'Affinity map of interview notes grouped into themes', screen: true }]}
                />
                <p className="fcs-section-body">
                  From there, I explored how my research findings and themes could be applied to our current mockups for
                  the Negotiate &amp; Sign cross-functional project. Testing made clear that the interface combined two
                  mental models, an AI workflow and a traditional document workspace, making it difficult for users to
                  navigate.
                </p>
                <Figure
                  caption="Negotiate & Sign components and applied research"
                  height={412}
                  shots={[{ src: negotiateBreakdown, at: [0, 0, 850, 412], alt: 'Negotiate & Sign mockups: the AI Paralegal panel, a contract review and the agent’s activity' }]}
                  callouts={[
                    { at: [714, 8, 136, 106], compact: true, text: 'Beyond amendments, users desire change-tracking and analysis over time, integrated through Copilot support' },
                    { at: [714, 124, 136, 106], compact: true, text: 'The ability for Copilot to support users through summaries, explanations, and follow-ups is not immediately clear' },
                    { at: [714, 262, 136, 91], compact: true, text: 'Tradeoff feature with deadline tracking, a pain point more defined from user research' },
                    { at: [548, 300, 136, 106], compact: true, text: 'Next steps are validated by user surveys and to be emphasized throughout iterations like so' },
                    { at: [0, 182, 130, 91], compact: true, text: 'Dynamic AI modals and abilities are more consistent with our user than a chat-based mental model' },
                  ]}
                  lines={[
                    [611, 81.38, 103, 1.25], [610.38, 81.38, 1.25, 13.25], [695, 135.38, 19, 1.25],
                    [690, 275.38, 24, 1.25], [506, 340.38, 42, 1.25], [130, 199.38, 46, 1.25],
                    [175.38, 162.38, 1.25, 38.25], [63.38, 272.38, 1.25, 84.25], [64, 355.38, 34, 1.25],
                  ]}
                />
              </div>
            </section>

            {/* ── Design Process ── */}
            <section className="fcs-section ck-section" id="process">
              <div className="ck-group">
                <span className="fcs-section-label">Design Process</span>
                <h2 className="fcs-section-heading">Reworking Copilot’s Responses for Non-Legal Users</h2>
                <p className="fcs-section-body">
                  The first change was to Copilot itself. I studied how empathy and response length landed with users, then
                  turned the findings into response design decisions shipped to our internal engineering teams.
                </p>
                <Figure
                  caption="Empathetic response, annotated with test results"
                  height={452}
                  callouts={[
                    { at: [638, 37, 212, 100], text: 'Opens with reassurance before any legal detail, so stressed users feel heard first' },
                    { at: [638, 200, 212, 80], text: 'Headers, lists, and bold text were what users said eased their stress the most' },
                    { at: [638, 370, 212, 80], text: 'Ends on one clear next step, a gap identified through benchmarking' },
                  ]}
                  lines={[[570.76, 86.5, 67.24, 1.25], [145.89, 239.5, 492.11, 1.25], [587.83, 409.5, 50.17, 1.25]]}
                >
                  <StageScreen at={[0, 0, 612, 452]} className="rl-response">
                    <p className="rl-response-head"><img src={iconSparkle} alt="" />AI Paralegal</p>
                    <p>This is an incredibly frustrating situation, and it’s completely understandable why it feels wrong.</p>
                    <div className="rl-response-block">
                      <p><strong>What Happened, Legally</strong></p>
                      <p>An employer can generally terminate an employee, or rescind a job offer, at any time, for almost any reason, as long as it isn’t illegally discriminatory or retaliatory.</p>
                    </div>
                    <div className="rl-response-block">
                      <p><strong>Potential Claims</strong></p>
                      <p>Given the financial losses involved, two claims may be worth investigating with an attorney:</p>
                      <ul>
                        <li>Breach of contract</li>
                        <li>Fraudulent misrepresentation</li>
                      </ul>
                    </div>
                    <div className="rl-response-block">
                      <p><strong>Recommended Next Step</strong></p>
                      <p>Do you want to connect with a Legal Pro? Click the button below to view your options.</p>
                    </div>
                  </StageScreen>
                </Figure>
                <Figure
                  caption="Concise response, chosen from 3 tested lengths"
                  height={429}
                  callouts={[
                    { at: [638, 32, 212, 80], text: 'Leads with the top red flags instead of summarizing the full document' },
                    { at: [638, 124, 212, 60], text: 'Numbered headers make each risk easy to scan' },
                    { at: [638, 235, 212, 80], text: 'Every risk ends with a suggested fix, so users know what to do next' },
                  ]}
                  lines={[[548.36, 71.5, 89.64, 1.25], [303.65, 133.5, 334.35, 1.25], [592.44, 274.5, 45.56, 1.25]]}
                >
                  <StageScreen at={[0, 0, 612, 429]} className="rl-response">
                    <div className="rl-response-block">
                      <p className="rl-response-title">Should I sign this document?</p>
                      <p>Here are the top red flags in the Contract for Services (from your perspective as Provider/Julia Stokes Design):</p>
                    </div>
                    <div className="rl-response-block">
                      <p><strong>1. One-Way Indemnification (High Risk)</strong></p>
                      <p>You bear all legal liability if a third party sues Fairway Threads over your work. Push for mutual indemnification, or cap your liability at the total fees paid.</p>
                    </div>
                    <div className="rl-response-block">
                      <p><strong>2. No Definition of “Completion”</strong></p>
                      <p>The contract runs until “completion” but never defines deliverables or revision rounds, leaving you open to endless scope creep. Attach a Statement of Work specifying exactly what’s included for $10,000/month.</p>
                    </div>
                    <div className="rl-response-block">
                      <p><strong>3. No Payment Due Date</strong></p>
                      <p>The $10,000 monthly fee has no specified due date, making it impossible to enforce late payments. Add a fixed due date and a late fee.</p>
                    </div>
                  </StageScreen>
                </Figure>
              </div>

              <div className="ck-group">
                <h2 className="fcs-section-heading">Shifting Focus to the Business Center Dashboard</h2>
                <p className="fcs-section-body">
                  Better responses only matter if users can reach them. Directed by our PMs, the Negotiate &amp; Sign
                  project had evolved into what became the Business Center Dashboard, a workspace designed to centralize
                  small businesses’ legal interactions. A series of surveys were launched to small business users,
                  informing the following design breakdown.
                </p>
                <Figure
                  caption="Business Center v1 with applied research"
                  height={484}
                  shots={[{ src: businessCenterV1, at: [0, 0, 850, 484], alt: 'Business Center v1: a venue’s home tab with Legal Beacon risk cards', screen: true }]}
                  callouts={[
                    { at: [470, 36.43, 232, 61], compact: true, text: 'Organized experience needs to prioritize documents and templates, small business users’ most used feature' },
                    { at: [712, 203.43, 125, 151], compact: true, text: 'Users want Copilot to support their workflows, but the integration needs to feel guided. Current design lacks the elements that empower human approval.' },
                    { at: [46, 111.43, 138, 136], compact: true, text: 'Users resonated heavily with Copilot suggestions and actions, with document drafting and editing being the most requested application by users' },
                  ]}
                  lines={[
                    [585.38, 96.81, 1.25, 11.75], [444, 107.31, 142, 1.25], [702.38, 132.43, 1.25, 294.25],
                    [696, 132.43, 7, 1.25], [696, 425.43, 7, 1.25], [703, 278.43, 9, 1.25], [184, 178.81, 13, 1.25],
                  ]}
                />
              </div>

              <div className="ck-group">
                <h2 className="fcs-section-heading">Integrating Agentic Tools into the Business Center</h2>
                <p className="fcs-section-body">
                  From there, I explored how to connect the two, so that Copilot’s answers lead directly into the work.
                  Through automated user testing, I validated and built an AI-powered guided, autonomous workflow serving
                  as the new core value proposition of the evolving project.
                </p>
                <Figure
                  caption="Matter card, annotated with test results"
                  height={340}
                  shots={[{ src: matterCard, at: [0, 0, 612, 308.26], alt: 'Matter card template inside a Copilot conversation', screen: true }]}
                  callouts={[
                    { at: [638, 37, 212, 80], text: 'Timeline status tags emphasized and validated across 5+ user tests' },
                    { at: [638, 129, 212, 100], text: 'Copilot interactivity emphasized, with AI-reliant user behavior validated in Amplitude' },
                    { at: [638, 241, 212, 100], text: 'Templated AI design fields, designed to scale over MCP connections with our design system' },
                  ]}
                  lines={[
                    [574, 136.25, 51, 1.25], [624.25, 102.25, 1.25, 35.5], [624.25, 102.25, 13.75, 1.25],
                    [286, 188.25, 352, 1.25], [508, 233.25, 117, 1.25], [624.25, 233.25, 1.25, 22.5], [624.25, 254.25, 13.75, 1.25],
                  ]}
                />
              </div>
            </section>

            {/* ── Final Designs ── */}
            <section className="fcs-section ck-section" id="final">
              <div className="ck-group">
                <span className="fcs-section-label">Final Designs</span>
                <h2 className="fcs-section-heading">Integrating Validated Features into the Current Workspace</h2>
                <p className="fcs-section-body">
                  With both Copilot and the workspace in mind, the final designs subtly bake Copilot into the work users are
                  already doing. Version control was consistently requested in user interviews, so as part of my design
                  recommendations to stakeholders, I designed the feature’s integration.
                </p>
                <Figure
                  caption="Version control design recommendation"
                  shots={[{ src: versionControl, at: [0, 0, 850, 604.44], alt: 'Copilot asking about concerns beside a contract with its version history open', screen: true }]}
                />
                <Figure
                  caption="Version control breakdown"
                  height={252}
                  shots={[{ src: versionHistory, at: [0, -0.92, 600, 252.88], alt: 'Version history panel with dated versions and the History tab', screen: true }]}
                  callouts={[
                    { at: [612, 44.08, 212, 80], text: 'Every version is dated and one click away, so users can track changes over time' },
                    { at: [624, 145.43, 212, 80], text: 'History tab directly implemented using rules defined in design system' },
                  ]}
                  lines={[[534, 90.33, 78, 1.25], [434, 187.43, 190, 1.25], [433, 70.43, 1.25, 118]]}
                />
                <p className="fcs-section-body">
                  As we experimented with our designs, it was clear that one feature alone couldn’t bring users’ scattered
                  documents together. To truly account for users’ need for AI support and organization systems, the same
                  approach carried into the Business Center, where Copilot supports the entire experience rather than
                  living on a single page.
                </p>
              </div>

              <div className="ck-group">
                <h2 className="fcs-section-heading">Building a Centralized Ecosystem</h2>
                <p className="fcs-section-body">
                  Applying research results to the initial Business Center prototype, I continued to experiment with
                  components designed to inform the project’s direction.
                </p>
                <Figure
                  caption="Business Center home, annotated with research"
                  height={655}
                  shots={[{ src: businessCenterHome, at: [0, 0, 612, 655], alt: 'Business Center home: risk cards with next steps, prioritised deadlines and a calendar' }]}
                  callouts={[
                    { at: [638, 51, 212, 100], text: 'Every risk pairs with one next step, since legal guidance was a major blocker for users' },
                    { at: [638, 249, 212, 80], text: 'Tags and color show priority at a glance, which resonated in surveys and interviews' },
                    { at: [418, 465, 212, 100], text: 'Deadlines live in one central view, matching how users expected information to be grouped' },
                  ]}
                  lines={[[588, 101, 50, 1.25], [588, 288.5, 50, 1.25], [368, 515, 50, 1.25]]}
                />
                <p className="fcs-section-body">
                  Tasked with overhauling the centralized ecosystem, I focused on streamlining the document management hub
                  while integrating Copilot in a way that felt less like a separate feature and more like a living piece
                  of the entire Rocket Lawyer platform.
                </p>
                <Figure
                  caption="Business Center document management"
                  height={714.25}
                  shots={[{ src: documentManagement, at: [0, 59, 850, 555.25], alt: 'Business Center documents tab listing documents and templates with status tags', screen: true }]}
                  callouts={[
                    { at: [570, -51, 280, 100], text: 'Drafting with Copilot, the most requested feature, is directly connected with document management' },
                    { at: [0, 634.25, 300, 80], text: 'Documents and templates are handled via the same logic rather than being separated' },
                    { at: [590, 634.25, 260, 60], text: 'Status tags streamline the time management of tasks for users' },
                  ]}
                  lines={[[747, 49.43, 1.25, 232], [134.25, 594.97, 1.25, 39.28], [782.25, 594.97, 1.25, 39.28]]}
                />
                <Figure
                  caption="Business Center with Copilot integration"
                  shots={[{ src: copilotIntegration, at: [0, 0, 850, 604.44], alt: 'Business Center documents beside Copilot asking which concerns matter most', screen: true }]}
                />
              </div>
            </section>

            {/* ── Results (Figma 2691:16733) ── */}
            <section className="fcs-section ck-section" id="results">
              <div className="ck-group">
                <span className="fcs-section-label">Results</span>
                <h2 className="fcs-section-heading">Moving Forward with Confidence</h2>
                <p className="fcs-section-body">
                  Testing brought the work back to what users needed all along. In usability tests of the guided flow,
                  users felt confident moving forward with the actions Copilot proposed. In our surveys, document authors
                  asked for the same support version control and the document management hub were designed around.
                </p>
                <Stats items={[
                  { to: 60, suffix: '%', text: 'of document authors found my version control designs to be the most valuable integration in terms of Copilot features.' },
                  { lead: 'users rated', to: 95, suffix: '%', unit: 'total confidence', text: 'in moving forward with Copilot recommendations when suggested as a guided matter.' },
                  { to: 58.3, decimals: 1, suffix: '%', text: 'of document authors preferred my document management view, having a dashboard of all documents in progress.' },
                ]} />
                <p className="fcs-section-body">
                  Throughout my time at Rocket Lawyer, my skills as a researcher and designer flourished as I studied
                  AI-UX interaction patterns through quantitative methodologies. Owning both research and design
                  initiatives of end-to-end projects, I directly saw my impact on the platform both by the numbers and
                  through the people around me.
                </p>
              </div>
            </section>

            <div className="fcs-divider fcs-divider--section" />

            <UpNext current="rocket" />

          </div>
        </main>

      </div>

    </div>
  )
}
