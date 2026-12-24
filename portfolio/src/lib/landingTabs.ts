// About and Play pages (Figma About 2542:962, Play 2542:1107): content for pages/TabPage.tsx and the breadcrumb
// (components/PageCrumbs.tsx)
import photoAnteater    from '../assets/images/about-photo-anteater.jpg'
import photoFilet       from '../assets/images/about-photo-filet.jpg'
import photoLucas       from '../assets/images/about-photo-lucas.jpg'
import photoYosemite    from '../assets/images/about-photo-yosemite.jpg'
import photoHuntington  from '../assets/images/about-photo-huntington.jpg'
import photoJapan       from '../assets/images/about-photo-japan.jpg'
import photoDesignathon from '../assets/images/about-photo-designathon.jpg'
import photoFruit       from '../assets/images/about-photo-fruit.jpg'
import photoMonet       from '../assets/images/about-photo-monet.jpg'
import sprites          from '../assets/images/landing-sprites.gif'
import starChip         from '../assets/images/landing-tab-star.png'
import lionChip         from '../assets/images/landing-tab-lion.png'
import type { LoopVideoSource } from '../components/LoopVideo'
import ipodWebm         from '../assets/images/play-ipod-widget.webm'
import ipodMp4          from '../assets/images/play-ipod-widget.mp4'
import ipodPoster       from '../assets/images/play-ipod-widget-poster.jpg'
import archivedWebm     from '../assets/images/play-archived-intro.webm'
import archivedMp4      from '../assets/images/play-archived-intro.mp4'
import archivedPoster   from '../assets/images/play-archived-intro-poster.jpg'
import deslopWebm       from '../assets/images/play-streets-deslop.webm'
import deslopMp4        from '../assets/images/play-streets-deslop.mp4'
import deslopPoster     from '../assets/images/play-streets-deslop-poster.jpg'
import internWebm       from '../assets/images/play-intern-insider.webm'
import internMp4        from '../assets/images/play-intern-insider.mp4'
import internPoster     from '../assets/images/play-intern-insider-poster.jpg'
import pitchWebm        from '../assets/images/play-civic-pitch.webm'
import pitchMp4         from '../assets/images/play-civic-pitch.mp4'
import pitchPoster      from '../assets/images/play-civic-pitch-poster.jpg'
import auraWebm         from '../assets/images/play-aura-radar.webm'
import auraMp4          from '../assets/images/play-aura-radar.mp4'
import auraPoster       from '../assets/images/play-aura-radar-poster.jpg'
import findyWebm        from '../assets/images/play-findy-animation.webm'
import findyMp4         from '../assets/images/play-findy-animation.mp4'
import findyPoster      from '../assets/images/play-findy-animation-poster.jpg'


export type TabKey = 'about' | 'play'

// Figma About (2542:962) and Play (2542:1107): a breadcrumb chip, a short bio and three columns of photos / clips.
// Chip icons (2586:61815 / 2586:62025): About the blue evil-eye star, Play the stone lion relief (Figma's crop baked in,
// 72×72 = 4x the 18 box). `bioWidth` / `gridX`: each frame's bio width and photo-grid x (Figma px)
export const TABS: Record<TabKey, { label: string; path: string; bio: string[]; bioWidth: number; gridX: number; icon: string }> = {
  about: {
    label: 'about me',
    path: '/about',
    bio: [
      'from the stories 6-year-old me used to doodle in my journal to the design stories i now inspire my audience to connect with, i’ve always been a storyteller',
      'i carry that with me in every conversation, moment, and thoughts that define my story.',
    ],
    bioWidth: 185,
    gridX: 404,
    icon: starChip,
  },
  play: {
    label: 'play',
    path: '/play',
    bio: ['just some of the little sparks of curiosity i’ve been imagining and building'],
    bioWidth: 286,
    gridX: 454,
    icon: lionChip,
  },
}

export const tabForPath = (pathname: string): TabKey | null =>
  (Object.keys(TABS) as TabKey[]).find(k => TABS[k].path === pathname.replace(/\/+$/, '')) ?? null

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

// Play (2542:1144, photos 2554:1398): the same grid with the columns reversed (264 / 326 / 228), every tile a looping
// clip (WebM + MP4 + poster at 2x its box, Figma's crop baked in), plus the old landing sprite gif in a white card on
// #f7f7f5 (2574:61682, captioned "me x pokemon"). `square`: the clip has no corner radius (Figma's 0-radius "Gif Container")
export type PlayItem =
  | { kind: 'video'; video: LoopVideoSource; caption: string; date: string; h: number; gap: number; square?: boolean }
  | { kind: 'sprite'; src: string; alt: string; caption: string; date: string; gap: number }
export const PLAY_COLUMNS: { w: number; items: PlayItem[] }[] = [
  { w: 264, items: [
    { kind: 'video', video: { webm: ipodWebm, mp4: ipodMp4, poster: ipodPoster }, caption: 'ipod widget', date: '12.2026', h: 202, gap: 10 },
    { kind: 'video', video: { webm: findyWebm, mp4: findyMp4, poster: findyPoster }, caption: 'findy animation', date: '10.2026', h: 128, gap: 10 },
    { kind: 'video', video: { webm: archivedWebm, mp4: archivedMp4, poster: archivedPoster }, caption: 'archived portfolio intro', date: '08.2026', h: 114, gap: 11 },
  ] },
  { w: 326, items: [
    { kind: 'video', video: { webm: deslopWebm, mp4: deslopMp4, poster: deslopPoster }, caption: 'streets composer “deslop”', date: '12.2026', h: 226, gap: 11 },
    { kind: 'video', video: { webm: internWebm, mp4: internMp4, poster: internPoster }, caption: 'intern insider content', date: '11.2026', h: 226, gap: 11 },
  ] },
  { w: 228, items: [
    { kind: 'video', video: { webm: pitchWebm, mp4: pitchMp4, poster: pitchPoster }, caption: 'civic by design designathon', date: '10.2026', h: 128, gap: 10 },
    { kind: 'video', video: { webm: auraWebm, mp4: auraMp4, poster: auraPoster }, caption: 'aura radar chart', date: '04.2026', h: 169, gap: 10, square: true },
    { kind: 'sprite', src: sprites, alt: 'pixel-art me running beside a growlithe', caption: 'me x pokemon', date: '09.2026', gap: 10 },
  ] },
]

// Warm the photos (and the Play clips' posters) once the landing is idle, so a tab never opens onto half-loaded images
export function preloadTabImages() {
  for (const t of Object.values(TABS)) new Image().src = t.icon
  for (const col of ABOUT_COLUMNS) for (const p of col.photos) new Image().src = p.src
  for (const col of PLAY_COLUMNS) for (const it of col.items) new Image().src = it.kind === 'video' ? it.video.poster : it.src
}
