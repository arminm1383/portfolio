import bullViews from '../assets/images/landing-bull-views.webp'
import reliefViews from '../assets/images/landing-relief-views.webp'
import bronzeViews from '../assets/images/landing-bronze-views.webp'
import vaseViews from '../assets/images/landing-vase-views.webp'
import smarthistoryIcon from '../assets/images/artifact-source-smarthistory.png'
import metIcon from '../assets/images/artifact-source-met.svg'

// The landing intro's four chips each open an artifact card (components/ArtifactCard.tsx) whose statue turns in 8
// views 45° apart. `views` is the sprite (`frames` × 310×192, 2x the card's 155×96 box); view n shows frame
// n % frames, so an object with symmetry can store fewer frames (the capital repeats after 180°).
export type ArtifactKey = 'relief' | 'bull' | 'capital' | 'vase'

export interface ArtifactSource {
  key: string
  label: string
  icon?: string // none: a neutral placeholder dot
  href?: string // none: a placeholder pill, not a link
}

export interface Artifact {
  name: string // accessible name of the chip and card
  views: string
  frames: number
  artist: string
  date: string
  title: string
  place: string
  note: string
  sources: ArtifactSource[]
}

const PLACEHOLDER_SOURCES: ArtifactSource[] = [
  { key: 'source-1', label: 'source' },
  { key: 'source-2', label: 'source' },
]

// Relief, bronze bull and vase copy are placeholders until their research is written
export const ARTIFACTS: Record<ArtifactKey, Artifact> = {
  relief: {
    name: 'Stone relief',
    views: reliefViews,
    frames: 8,
    artist: 'artist unknown',
    date: 'date tbd',
    title: 'stone relief',
    place: 'place tbd',
    note: 'placeholder: a line on where this relief comes from and why it is here',
    sources: PLACEHOLDER_SOURCES,
  },
  bull: {
    name: 'Bronze bull',
    views: bronzeViews,
    frames: 8,
    artist: 'artist unknown',
    date: 'date tbd',
    title: 'bronze bull',
    place: 'place tbd',
    note: 'placeholder: a line on where this figure comes from and why it is here',
    sources: PLACEHOLDER_SOURCES,
  },
  capital: {
    name: 'Two-headed bull, Persepolis',
    views: bullViews,
    frames: 4,
    artist: 'artist unknown',
    date: 'c. 515–465 bce',
    title: 'two-headed bull',
    place: 'persepolis, iran',
    note: 'crowned the columns of apadana hall, representing strength and stability',
    sources: [
      { key: 'smarthistory', label: 'smarthistory', icon: smarthistoryIcon, href: 'https://smarthistory.org/persepolis-the-audience-hall-of-darius-and-xerxes/' },
      { key: 'met', label: 'the met', icon: metIcon, href: 'https://www.metmuseum.org/essays/ernst-emil-herzfeld-1879-1948-in-persepolis' },
    ],
  },
  vase: {
    name: 'Glazed vase',
    views: vaseViews,
    frames: 8,
    artist: 'artist unknown',
    date: 'date tbd',
    title: 'glazed vase',
    place: 'place tbd',
    note: 'placeholder: a line on where this vase comes from and why it is here',
    sources: PLACEHOLDER_SOURCES,
  },
}

export const artifactCardId = (key: ArtifactKey) => `landing-artifact-${key}`
