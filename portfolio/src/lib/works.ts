// The landing's work cards (Figma Landing 2217:57984, Main 2426:51974), shared by the landing and every case study's
// Up Next so both always list the same works, in the same order, with the same link and cursor.
import { type LoopVideoSource } from '../components/LoopVideo'
import {
  STREETS_VIDEO, MEMENTO_VIDEO, ROCKET_SUMMARY_VIDEO, FINDY_LOOP_VIDEO, D4A_VIDEO, D4A_UPNEXT_VIDEO, AURA_VIDEO, STREETS_BRAND_VIDEO,
} from './workMedia'

// Landing filter categories; a work can sit in several (Rocket and Design 4 Access are ui/ux and ux research)
export type WorkCategory = 'brand' | 'uiux' | 'research'

export interface Work {
  title: string
  categories: WorkCategory[]
  description: string
  alt: string
  video?: LoopVideoSource      // the card's looping clip
  upNextVideo?: LoopVideoSource // Up Next's own cut, when the card's clip is too small for the wider Up Next card
  artwork?: string             // a still, for works without a clip yet
  to?: string                  // case study route
  href?: string                // external page (devpost)
  // Neither `to` nor `href`: the card shows the "coming soon" cursor until its case study ships
}

export const WORKS = {
  findy: {
    title: 'Findy', categories: ['uiux'], description: 'case-competition winning story built for elders, tested by elders', alt: 'Findy',
    video: FINDY_LOOP_VIDEO, to: '/work/findy',
  },
  streets: {
    title: 'Streets Enterprise System', categories: ['uiux'], description: 'design engineering enterprise B2B software', alt: 'Streets Enterprise System',
    video: STREETS_VIDEO, to: '/work/streets',
  },
  d4a: {
    title: 'Design 4 Access', categories: ['uiux', 'research'], description: 'uci hci lab redesigning accessibility resources for UW',
    alt: 'Design 4 Access: University of Washington and AccessComputing',
    video: D4A_VIDEO, upNextVideo: D4A_UPNEXT_VIDEO, to: '/work/design-4-access',
  },
  aura: {
    title: 'Aura', categories: ['uiux'], description: 'delivering a 0→1 skill-learning experience in 12 weeks', alt: 'Aura',
    video: AURA_VIDEO,
  },
  rocket: {
    title: 'Rocket Copilot', categories: ['uiux', 'research'], description: 'redefining legal tech software through data-driven research', alt: 'Rocket Copilot',
    video: ROCKET_SUMMARY_VIDEO, to: '/work/rocket-lawyer',
  },
  'streets-brand': {
    title: 'Streets Brand System', categories: ['brand'], description: 'building a brand system for the next gen of data analytics',
    alt: 'Streets Brand System', video: STREETS_BRAND_VIDEO, to: '/work/streets-brand',
  },
  memento: {
    title: 'Memento', categories: ['uiux'], description: 'connecting memories through emerging interfaces', alt: 'Memento',
    video: MEMENTO_VIDEO, href: 'https://devpost.com/software/memento-3p1kjl',
  },
} satisfies Record<string, Work>

export type WorkKey = keyof typeof WORKS

// The landing's two columns, top to bottom (Figma works 2451:29375)
// Streets Brand System and Aura (removed 2026-12-23, its slot was after Memento in the right column) are disabled:
// their WORKS entries stay (their pages still compile) but they are in no column, so they show in neither the carousel
// nor any Up Next
export const LANDING_COLUMNS: [WorkKey[], WorkKey[]] = [
  ['rocket', 'streets', 'memento'],
  ['findy', 'd4a'],
]

// Reading order: across each row, left then right
export const LANDING_ORDER: WorkKey[] = LANDING_COLUMNS[0].flatMap((key, row) =>
  LANDING_COLUMNS[1][row] ? [key, LANDING_COLUMNS[1][row]] : [key])

// The landing's columns for a filter: the matching works in reading order, dealt left, right, left… so "all" is
// exactly LANDING_COLUMNS and a filtered set stays balanced
export function landingColumns(category?: WorkCategory): [WorkKey[], WorkKey[]] {
  const keys = LANDING_ORDER.filter(key => !category || (WORKS[key] as Work).categories.includes(category))
  return [keys.filter((_, i) => i % 2 === 0), keys.filter((_, i) => i % 2 === 1)]
}

// Carousel order (Figma 2509:1407): Findy, Rocket Copilot, Streets Enterprise System, Design 4 Access, then the
// rest in the landing's reading order
const CAROUSEL_LEAD: WorkKey[] = ['findy', 'rocket', 'streets', 'd4a']
export const CAROUSEL_ORDER: WorkKey[] = [...CAROUSEL_LEAD, ...LANDING_ORDER.filter(key => !CAROUSEL_LEAD.includes(key))]

// Up Next: the two case studies after `current` in the carousel's order, wrapping round; works without a case study
// (Memento's devpost) are skipped. A page outside the carousel (Aura, Streets Brand) starts from the first.
const CASE_STUDY_ORDER: WorkKey[] = CAROUSEL_ORDER.filter(key => (WORKS[key] as Work).to)

export function upNextAfter(current: WorkKey): [WorkKey, WorkKey] {
  const i = CASE_STUDY_ORDER.indexOf(current)
  const at = (n: number) => CASE_STUDY_ORDER[(i + n) % CASE_STUDY_ORDER.length]
  return [at(1), at(2)]
}

export const cursorFor = ({ to, href }: Pick<Work, 'to' | 'href'>) => (to ? 'case-study' : href ? 'devpost' : 'coming-soon')
