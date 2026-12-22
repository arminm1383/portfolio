// Landing tabs (Figma About 2542:962, Play 2542:1107): content for components/LandingTab.tsx
import photoAnteater    from '../assets/images/about-photo-anteater.jpg'
import photoFilet       from '../assets/images/about-photo-filet.jpg'
import photoLucas       from '../assets/images/about-photo-lucas.jpg'
import photoYosemite    from '../assets/images/about-photo-yosemite.jpg'
import photoHuntington  from '../assets/images/about-photo-huntington.jpg'
import photoJapan       from '../assets/images/about-photo-japan.jpg'
import photoDesignathon from '../assets/images/about-photo-designathon.jpg'
import photoFruit       from '../assets/images/about-photo-fruit.jpg'
import photoMonet       from '../assets/images/about-photo-monet.jpg'


export type TabKey = 'about' | 'play'

// The navbar icon each tab opens from and closes back into (LandingNavbar's `landing-navbar-icon--<key>`)
export const ICON_FOR: Record<TabKey, string> = { about: 'user-star', play: 'dices' }

// Figma About (2542:962) and Play (2542:1107): a breadcrumb, a short bio and (About) three photo columns
export const TABS: Record<TabKey, { label: string; bio: string }> = {
  about: {
    label: 'About Me',
    bio: 'From the stories 6-year-old me used to doodle in my journal to the design stories I now inspire my audience to connect with, I’ve always been a storyteller; I carry that with me in every conversation, moment, and thoughts that define my story.',
  },
  play: { label: 'Play', bio: 'just some of the little sparks of curiosity i’ve been imagining and building' },
}

// `h`: the photo's Figma height (columns are 228 / 326 / 264 wide); `gap`: photo to caption; `focus`: the Figma crop
export type TabPhoto = { src: string; caption: string; date: string; h: number; gap: number; focus?: string }
export const ABOUT_COLUMNS: { w: number; photos: TabPhoto[] }[] = [
  { w: 228, photos: [
    { src: photoAnteater, caption: 'me + peter the anteater', date: '06.2026', h: 158, gap: 10 },
    { src: photoFilet, caption: 'reimagining the filet-o-fish', date: '06.2026', h: 158, gap: 10, focus: '0% 64%' },
    { src: photoLucas, caption: 'the lucas museum', date: '09.2026', h: 390, gap: 9, focus: '4% 0%' },
  ] },
  { w: 326, photos: [
    { src: photoYosemite, caption: 'bouldering in Yosemite', date: '09.2026', h: 346, gap: 9 },
    { src: photoHuntington, caption: 'the huntington library', date: '05.2026', h: 196, gap: 11, focus: '75% 40%' },
    { src: photoJapan, caption: 'jumping in japan', date: '01.2025', h: 152, gap: 9, focus: '44.5% 60%' },
  ] },
  { w: 264, photos: [
    { src: photoDesignathon, caption: 'reaching the design-a-thon finals', date: '04.2026', h: 202, gap: 10, focus: '100% 0%' },
    { src: photoFruit, caption: 'fruit in the middle of nowhere', date: '10.2025', h: 308, gap: 9, focus: '50% 100%' },
    { src: photoMonet, caption: 'monet at the getty', date: '09.2025', h: 202, gap: 10, focus: '50% 53%' },
  ] },
]

// Warm the photos once the landing is idle, so the About tab never opens onto half-loaded images
export function preloadTabImages() {
  for (const col of ABOUT_COLUMNS) for (const p of col.photos) new Image().src = p.src
}
