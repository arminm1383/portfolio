import findyIcon from '../assets/images/crumb-findy.png'
import rocketIcon from '../assets/images/crumb-rocket-lawyer.svg'
import streetsIcon from '../assets/images/crumb-streets.svg'
import d4aIcon from '../assets/images/crumb-d4a.svg'

export type CaseCrumbKey = 'findy' | 'rocket' | 'streets' | 'd4a'

// Case-study chips (Figma "nav_head" 2594:75884): findy's crop baked in at 4x; design 4 access's lockup sits in a
// 42-wide icon box instead of the square 18 (`wide`)
export const CASE_CRUMBS: Record<CaseCrumbKey, { label: string; path: string; icon: string; wide?: boolean }> = {
  findy: { label: 'findy', path: '/work/findy', icon: findyIcon },
  rocket: { label: 'rocket lawyer', path: '/work/rocket-lawyer', icon: rocketIcon },
  streets: { label: 'streets', path: '/work/streets', icon: streetsIcon },
  d4a: { label: 'design 4 access', path: '/work/design-4-access', icon: d4aIcon, wide: true },
}
