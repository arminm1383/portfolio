import { useState, useEffect, useRef, type ReactNode } from 'react'
import UpNext from '../components/UpNext'
import LoopVideo, { type LoopVideoSource } from '../components/LoopVideo'
import './FindyCaseStudy.css'
import { Stats, Card, IconList, Figure, MediaRow, PainPoint, type Callout, type Box } from '../components/CaseStudyKit'
import TopNavbar from '../components/TopNavbar'
import { useRevealWhenReady } from '../lib/pageReady'

import findyHeroMp4    from '../assets/images/findy-cs-hero.mp4'
import findyHeroWebm   from '../assets/images/findy-cs-hero.webm'
import findyHeroPoster from '../assets/images/findy-cs-hero-poster.jpg'
import bubbleDetective  from '../assets/images/findy-v2-detective.svg'
import bubbleZen        from '../assets/images/findy-v2-zen.svg'
import headphones       from '../assets/images/findy-v2-headphones.svg'
import bubbleClumsy     from '../assets/images/findy-v2-clumsy.svg'
import tableSetup       from '../assets/images/findy-v2-table-setup.jpg'
import usabilityShot    from '../assets/images/findy-v2-usability.jpg'
import adrianaHomes     from '../assets/images/findy-v2-adriana-homes.jpg'
import stateDefault     from '../assets/images/findy-v2-state-default.png'
import stateListening   from '../assets/images/findy-v2-state-listening.png'
import stateAssisting   from '../assets/images/findy-v2-state-assisting.png'
import demoDay          from '../assets/images/findy-v2-demo-day.jpg'
import iosAccessibility    from '../assets/images/findy-cs-ios-accessibility.webp'
import usabilityIterations from '../assets/images/findy-cs-usability-iterations.webp'
import researchSetupWebm   from '../assets/images/findy-v2-research-setup.webm'
import researchSetupMp4    from '../assets/images/findy-v2-research-setup.mp4'
import researchSetupPoster from '../assets/images/findy-v2-research-setup-poster.jpg'
import focusGroupWebm   from '../assets/images/findy-v2-focus-group.webm'
import focusGroupMp4    from '../assets/images/findy-v2-focus-group.mp4'
import focusGroupPoster from '../assets/images/findy-v2-focus-group-poster.jpg'
import phoneHomeWebm   from '../assets/images/findy-cs-phone-home.webm'
import phoneHomeMp4    from '../assets/images/findy-cs-phone-home.mp4'
import phoneHomePoster from '../assets/images/findy-cs-phone-home-poster.jpg'
import phoneSpotlightWebm   from '../assets/images/findy-cs-phone-spotlight.webm'
import phoneSpotlightMp4    from '../assets/images/findy-cs-phone-spotlight.mp4'
import phoneSpotlightPoster from '../assets/images/findy-cs-phone-spotlight-poster.jpg'
import phoneNavigationWebm   from '../assets/images/findy-cs-phone-navigation.webm'
import phoneNavigationMp4    from '../assets/images/findy-cs-phone-navigation.mp4'
import phoneNavigationPoster from '../assets/images/findy-cs-phone-navigation-poster.jpg'
import phonePayWebm   from '../assets/images/findy-cs-phone-pay.webm'
import phonePayMp4    from '../assets/images/findy-cs-phone-pay.mp4'
import phonePayPoster from '../assets/images/findy-cs-phone-pay-poster.jpg'
import iconExplore      from '../assets/images/findy-cs-icon-explore.svg'
import iconPalette      from '../assets/images/findy-cs-icon-palette.svg'
import iconForum        from '../assets/images/findy-cs-icon-forum.svg'
import iconSchool       from '../assets/images/findy-cs-icon-school.svg'
import iconAllInclusive from '../assets/images/findy-cs-icon-all-inclusive.svg'
import iconPhoneIphone  from '../assets/images/findy-cs-icon-phone-iphone.svg'
import iconSupportAgent from '../assets/images/findy-cs-icon-support-agent.svg'

// The landing card's Findy loop re-cut for the 900×520 hero (the same 779:450 aspect): 1246×720, the source's full height
const FINDY_HERO_VIDEO: LoopVideoSource = { webm: findyHeroWebm, mp4: findyHeroMp4, poster: findyHeroPoster }

// Phone clips are 564×1120 (2x the 282×560 box) on the figure surface #f0efee, which shows through the bezel corners.
// Spotlight & dimming starts 5.5s into the recording so the status-bar glitch never plays.
const RESEARCH_SETUP_VIDEO: LoopVideoSource = { webm: researchSetupWebm, mp4: researchSetupMp4, poster: researchSetupPoster }
const FOCUS_GROUP_VIDEO: LoopVideoSource = { webm: focusGroupWebm, mp4: focusGroupMp4, poster: focusGroupPoster }
const PHONE_HOME_VIDEO: LoopVideoSource = { webm: phoneHomeWebm, mp4: phoneHomeMp4, poster: phoneHomePoster }
const PHONE_SPOTLIGHT_VIDEO: LoopVideoSource = { webm: phoneSpotlightWebm, mp4: phoneSpotlightMp4, poster: phoneSpotlightPoster }
const PHONE_NAVIGATION_VIDEO: LoopVideoSource = { webm: phoneNavigationWebm, mp4: phoneNavigationMp4, poster: phoneNavigationPoster }
const PHONE_PAY_VIDEO: LoopVideoSource = { webm: phonePayWebm, mp4: phonePayMp4, poster: phonePayPoster }

const NAV_ITEMS = [
  { id: 'background',  label: 'Background' },
  { id: 'problem',     label: 'Problem'    },
  { id: 'research',    label: 'Research'   },
  { id: 'solution',    label: 'Solution'   },
  { id: 'reflections', label: 'Reflection' },
]

// A section is current once its top passes this line (sections land at their 100px scroll-margin on click)
const SPY_LINE = 0.35
const SCROLL_LOCK_MS = 1200 // fallback for browsers without `scrollend`

const ROLE_ITEMS = [
  { icon: iconExplore, text: 'Owned the design direction and vision for the entire team, from first concept to final prototype.' },
  { icon: iconPalette, text: 'Created the brand identity and design system that Findy is built on.' },
  { icon: iconForum,   text: 'Assisted our lead with project management and UX research, including interviews at two senior centers.' },
  { icon: iconSchool,  text: 'Served as a mentor and educational resource for the early-stage designers on my team.' },
]

const PAIN_POINTS = [
  { chip: 'Confusion',   title: 'Confusion creates friction',         text: 'Navigational confusion without clarity is the source of users’ core struggles.' },
  { chip: 'Exclusion',   title: 'Exclusion hinders empowerment',      text: 'Without support tailored to their dynamic needs, users feel neglected.' },
  { chip: 'Frustration', title: 'Frustration results from overwhlem', text: 'Overwhelming interfaces fuel frustration and distaste towards tech.' },
]

const PAIN_ART: ReactNode[] = [
  <img src={bubbleDetective} alt="" className="fy-bubble fy-bubble--detective" draggable={false} />,
  <div className="fy-bubble fy-bubble--listening">
    <img src={bubbleZen} alt="" className="fy-bubble-zen" draggable={false} />
    <img src={headphones} alt="" className="fy-bubble-headphones" draggable={false} />
  </div>,
  <img src={bubbleClumsy} alt="" className="fy-bubble fy-bubble--clumsy" draggable={false} />,
]

const STATES = [
  { img: stateDefault,   alt: 'Findy at rest',      text: 'Always waiting on screen for user input.' },
  { img: stateListening, alt: 'Findy listening',    text: 'Findy records user audio, a research-validated form of input.' },
  { img: stateAssisting, alt: 'Findy assisting',    text: 'Findy guides step by step, with a menu for support whenever needed.' },
]

const VALUE_PROPS = [
  { icon: iconAllInclusive, title: 'Persistent Support', text: 'We wanted our solution to be available on any screen, at any time, so seniors never have to go looking for help.' },
  { icon: iconPhoneIphone,  title: 'iOS Ecosystem',      text: 'Rather than forcing users to learn a completely new experience, our solution is integrated directly into iOS.' },
  { icon: iconSupportAgent, title: 'Friendly Assistant', text: 'We wanted our approach to be more than a tool, to be a tech-support style assistant that feels like a friend.' },
]

const PHONES = [
  [
    { label: 'ON THE HOME SCREEN', video: PHONE_HOME_VIDEO, alt: 'Findy listening on the iOS home screen',
      caption: 'The main button ensures Findy is apparent, readily-available, and easy to interact with.' },
    { label: 'SPOTLIGHT & DIMMING', video: PHONE_SPOTLIGHT_VIDEO, alt: 'Findy dimming the screen to spotlight one control',
      caption: 'After talking to experts in aging psychology, we added spotlight/dimming to guide seniors’ focus' },
  ],
  [
    { label: 'ASSISTED NAVIGATION WITH GUIDED CHECKS', video: PHONE_NAVIGATION_VIDEO, alt: 'Findy asking before redirecting to another app',
      caption: 'Before every redirect, the user is informed and prompted, ensuring seniors are the ones in control, not their phones.' },
    { label: 'CONNECTIVITY WITH APPLE PAY', video: PHONE_PAY_VIDEO, alt: 'Findy completing a purchase with Apple Pay',
      caption: 'By synching with Apple Pay, transactions are simplified without burderning users hesitant to share financial information.' },
  ],
]

// Annotated figures: Figma boxes on the 850-wide stage (Core 1657:189123)
const IOS_CALLOUTS: Callout[] = [
  { at: [0, 103.76, 202.12, 87.57], compact: true,
    text: 'Seniors main concern with buttons is not pressing the wrong button, its figuring out how to go back' },
  { at: [647.88, 119.74, 202.12, 161.66], compact: true,
    text: 'Seniors don’t want a stripped back experience that removes critical features.\n\nThey want the same level of dignity and empowerment as other users, just with a slight helping hand.' },
]
const IOS_LINES: Box[] = [
  [202.54, 119.95, 110.61, 1.25], [556.36, 17.02, 31.54, 1.25], [586.45, 17.02, 1.25, 404.04],
  [556.98, 419.6, 30.92, 1.25], [586.45, 199.01, 61.43, 1.25],
]

const ITERATION_CALLOUTS: Callout[] = [
  { at: [0, 88.82, 133.02, 92.97], compact: true,
    text: 'The old mascot was intended to simplistically guide attention, but its relevance was unclear.' },
  { at: [0, 213.54, 119.95, 157.92], compact: true,
    text: 'Options are unclear and navigation is poorly accounted for.\n\nWhile it does simplify the flow, this menu does not bring users clarity.' },
  { at: [725.07, 54.99, 124.93, 125.34], compact: true,
    text: 'Redirects are always communicated to the user, as unclear transitions where an incredibly common pain point seen in elderly users.' },
  { at: [670.08, 193.82, 124.1, 190.3], compact: true,
    text: 'Control is in the users’ hands at all time.\n\nTotal interactions are kept minimal, and the ability to ask questions provides users with a call to action if they are confused.' },
]
const ITERATION_LINES: Box[] = [
  [630.03, 58.11, 53.96, 1.25], [682.74, 58.11, 1.25, 135.72], [705.36, 62.88, 19.71, 1.25], [705.36, 62.88, 1.25, 92.97],
  [614.88, 154.6, 91.72, 1.25], [133.02, 117.87, 54.99, 1.25], [137.59, 141.11, 26.77, 1.25], [136.96, 141.11, 1.25, 233.87],
  [136.96, 373.74, 26.98, 1.25], [119.95, 256.91, 17.02, 1.25], [630.03, 371.46, 40.05, 1.25],
]

const RESEARCH_BODY = 'By actually talking to elderly users, it became clear how beautifully unique this core group was. Instead of simply making assumptions about how elderly users act, we now understood the specific pain points they come across every day.'

export default function FindyCaseStudy() {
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

  // Native smooth scroll to the section, offset by its CSS scroll-margin-top; the clicked tab lights up at once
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
    <div className="fcs-page fcs-page--findy">

      <TopNavbar page="findy" />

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
                  <span className="fcs-org-name">Design @ UCI</span>
                </div>
                <h1 className="fcs-title">Findy</h1>
                <ul className="fcs-chips">
                  {['UX Research', 'Brand Identity', 'Design Systems', 'Interaction Design', 'UX/UI'].map(chip => (
                    <li key={chip} className="fcs-chip">{chip}</li>
                  ))}
                </ul>
              </div>
              <p className="fcs-section-body fcs-section-body--muted">
                Findy is an AI companion built into iOS to assist elderly users. Grounded in hands-on research, Findy takes
                on an innovative approach towards addressing elderly care through its AI-powered native integration into
                local interfaces.
              </p>
              <LoopVideo src={FINDY_HERO_VIDEO} label="Findy: Apple and accessibility lockup on a cyan and periwinkle gradient" className="ck-hero" />
              <div className="fcs-tags">
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Role</span>
                  <span className="fcs-tag-value">Lead UI/UX Designer</span>
                </div>
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Timeline</span>
                  <span className="fcs-tag-value">March 2026 - June 2026</span>
                </div>
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Team</span>
                  <div className="fcs-tag-values">
                    <span className="fcs-tag-value">Product Management</span>
                    <span className="fcs-tag-value">Product Design</span>
                  </div>
                </div>
                <div className="fcs-tag">
                  <span className="fcs-tag-label">Tools</span>
                  <div className="fcs-tag-values">
                    <span className="fcs-tag-value">Figma</span>
                  </div>
                </div>
              </div>
            </header>

            {/* ── Background ── */}
            <section className="fcs-section ck-section" id="background">
              <div className="ck-group">
                <span className="fcs-section-label">Background</span>
                <h2 className="fcs-section-heading">
                  How could we bring hands-on care to seniors without complicating their screens?
                </h2>
                <p className="fcs-section-body">
                  As our team ideated concepts towards helping others navigate the unknown, we shared memories helping out
                  our grandparents with their phones. Whenever faced with trouble, the nurturing support of another
                  individual patiently guiding them resonated, and we were inspired to scale that experience for those
                  without nearby family or support.
                </p>
                <IconList label="My role as Lead UI/UX Designer" items={ROLE_ITEMS} />
              </div>
            </section>

            {/* ── Problem ── */}
            <section className="fcs-section ck-section" id="problem">
              <div className="ck-group">
                <span className="fcs-section-label">Problem</span>
                <h2 className="fcs-section-heading">
                  As tech embeds itself deeper within everyday interactions, seniors are left navigating unfamiliar
                  systems on their own.
                </h2>
                <p className="ck-lead">leading to feelings of....</p>
                <div className="ck-grid">
                  {PAIN_POINTS.map((point, i) => (
                    <PainPoint key={point.chip} chip={point.chip} title={point.title}
                      art={<div className="fy-pain-art" aria-hidden>{PAIN_ART[i]}</div>}>
                      {point.text}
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
                  To actual understand the problem, we needed to talk to those who knew best: actual seniors!
                </h2>
                <MediaRow caption="Conducting research in person" items={[
                  { caption: 'Setting Up at the Huntington Beach Council of Aging', alt: '',
                    video: <LoopVideo src={RESEARCH_SETUP_VIDEO} label="Setting up at the Huntington Beach Council of Aging" /> },
                  { caption: 'Focus Group with Individuals Aged 75-90+', alt: '',
                    video: <LoopVideo src={FOCUS_GROUP_VIDEO} label="Focus group with individuals aged 75-90+" /> },
                ]} />
                <p className="fcs-section-body">{RESEARCH_BODY}</p>
              </div>
              <div className="ck-group">
                <h2 className="fcs-section-heading">Analyzing iOS Accessibility Mode Revealed Gaps in Senior Care</h2>
                <p className="fcs-section-body">
                  Immediately, we recognized gaps in Apple’s current options tailored for seniors and sought after building
                  a boundary-defining experience for iOS that would better recognize elderly users’ voices and needs.
                </p>
                <Figure
                  caption={<>Breaking down <span className="ck-keep-case">iOS</span> Accessibility Mode</>}
                  height={430}
                  bleed
                  shots={[{ src: iosAccessibility, at: [0, 0, 850, 430], alt: 'iOS Assistive Access home screen and an app screen' }]}
                  callouts={IOS_CALLOUTS}
                  lines={IOS_LINES}
                />
                <p className="fcs-section-body">
                  Apple’s current accessibility mode simple strips the iPhone to too bare bones of a state where seniors
                  even felt acceptable using it. Our approach, instead of removing or limiting features, focussed on
                  redefining the iPhone’s standard interface to create an experience that felt much more guided, optional,
                  and alive then Apple’s offerings.
                </p>
                <div className="ck-grid">
                  {VALUE_PROPS.map(v => <Card key={v.title} icon={v.icon} title={v.title}>{v.text}</Card>)}
                </div>
              </div>
            </section>

            {/* ── Solution ── */}
            <section className="fcs-section ck-section" id="solution">
              <div className="ck-group">
                <span className="fcs-section-label">Solution</span>
                <h2 className="fcs-section-heading fy-heading-accent">
                  A conversational assistant built to integrate directly within already comfortable experiences.
                </h2>
                <figure className="ck-panel">
                  <figcaption className="ck-caption ck-panel-caption">Different states communicate guidance</figcaption>
                  <div className="fy-states">
                    {STATES.map(state => (
                      <figure key={state.alt} className="fy-state">
                        <img src={state.img} alt={state.alt} draggable={false} />
                        <figcaption>{state.text}</figcaption>
                      </figure>
                    ))}
                  </div>
                </figure>
                <p className="fcs-section-body">
                  Findy redefines what it means for seniors to interact with their mobile devices. Instead of asking them
                  to learn something new, it works inside the system they already know.
                </p>
                {PHONES.map((row, r) => (
                  <div key={r} className="fy-phones">
                    {row.map(p => (
                      <figure key={p.label} className="ck-panel">
                        <figcaption className="ck-caption ck-panel-caption">{p.label}</figcaption>
                        <div className="fy-phone-stage">
                          <LoopVideo src={p.video} label={p.alt} className="fy-phone" />
                          <div className="fy-phone-rule" />
                          <p className="fy-phone-caption">{p.caption}</p>
                        </div>
                      </figure>
                    ))}
                  </div>
                ))}
              </div>
              <div className="ck-group">
                <h2 className="fcs-section-heading">
                  Usability testing helped us identify navigational challenges within our design
                </h2>
                <MediaRow caption="Conducting research in person" items={[
                  { caption: 'Adriana Elderly Homes', alt: 'Adriana Elderly Homes', img: adrianaHomes, frame: 'fy-crop fy-crop--adriana' },
                  { caption: 'Conducting Assisted Usability Tests', alt: 'A senior taking an assisted usability test', img: usabilityShot },
                ]} />
                <p className="fcs-section-body">{RESEARCH_BODY}</p>
                <Figure
                  caption="Applying usability test results across iterations"
                  height={462}
                  shots={[{ src: usabilityIterations, at: [0, 0, 850, 462], alt: 'Findy before and after usability testing' }]}
                  callouts={ITERATION_CALLOUTS}
                  lines={ITERATION_LINES}
                />
              </div>
            </section>

            {/* ── Reflection ── */}
            <section className="fcs-section ck-section" id="reflections">
              <div className="ck-group">
                <span className="fcs-section-label">Reflection</span>
                <h2 className="fcs-section-heading">Every insight, feature, and flow, was shaped by genuine conversation</h2>
                <Stats items={[
                  { to: 15, text: 'In-person interviews' },
                  { value: '3 → 3', text: 'Insights mapped to features' },
                  { value: '1st', text: 'Place, Design @ UCI competition' },
                ]} />
                <p className="fcs-section-body">
                  Findy won first place as part of a case study competition hosted by Design @ UCI, proving that creative
                  vision and a dedication towards connecting with users is key towards building resonant emerging
                  interfaces.
                </p>
                <MediaRow caption="Documenting our journey" items={[
                  { caption: 'Receiving First Place at Demo Day', alt: 'Our team receiving first place at demo day', img: demoDay },
                  { caption: 'First Round of UX Research', alt: 'Our table at the first round of UX research', img: tableSetup, frame: 'fy-crop fy-crop--table' },
                ]} />
              </div>
            </section>

            <div className="fcs-divider fcs-divider--section" />

            <UpNext current="findy" />

          </div>
        </main>

      </div>

    </div>
  )
}
