// The landing's work clips (one looping clip per project, no pixel reveal), shared with the Up Next cards on every
// case study
import { type LoopVideoSource } from '../components/LoopVideo'
// Streets and Memento play as video (5-26x smaller than their old GIFs, no dithering)
import streetsMp4     from '../assets/images/streets-work.mp4'
import streetsWebm    from '../assets/images/streets-work.webm'
import streetsPoster  from '../assets/images/streets-work-poster.jpg'
import mementoMp4     from '../assets/images/memento-work.mp4'
import mementoWebm    from '../assets/images/memento-work.webm'
import mementoPoster  from '../assets/images/memento-work-poster.jpg'
// Aura: the glowing wordmark, 1088×634 (cover-cropped from 2682×1562), 30fps, 5.6s, tagged BT.709
import auraMp4           from '../assets/images/aura-work.mp4'
import auraWebm          from '../assets/images/aura-work.webm'
import auraPoster        from '../assets/images/aura-work-poster.jpg'
// Streets Brand System (card disabled): the halftone sky scrolling slowly, 1100×614, 30fps, 60s, tagged BT.709
import streetsBrandMp4         from '../assets/images/streets-brand-work.mp4'
import streetsBrandWebm        from '../assets/images/streets-brand-work.webm'
import streetsBrandPoster      from '../assets/images/streets-brand-work-poster.jpg'
// Findy's landing-carousel clip (Figma 2509:1412): the cyan/periwinkle gradient loop with the Apple | accessibility
// lockup baked in. 1038×584 = 2x the 393×292 box after cover, 30fps, 8s, tagged BT.709
import findyLoopMp4    from '../assets/images/findy-work-loop.mp4'
import findyLoopWebm   from '../assets/images/findy-work-loop.webm'
import findyLoopPoster from '../assets/images/findy-work-loop-poster.jpg'
// Rocket Copilot summary (Figma 2522:77657, the carousel's 473×292 slot): 946×584 = 2x the box, 30fps, 13.27s
import rocketSummaryMp4    from '../assets/images/rocket-work-summary.mp4'
import rocketSummaryWebm   from '../assets/images/rocket-work-summary.webm'
import rocketSummaryPoster from '../assets/images/rocket-work-summary-poster.jpg'
// Design 4 Access: the UW + AccessComputing lockup animating in on #502c88, 1026×634, 30fps, 3.2s, tagged BT.709
import d4aMp4    from '../assets/images/d4a-work.mp4'
import d4aWebm   from '../assets/images/d4a-work.webm'
import d4aPoster from '../assets/images/d4a-work-poster.jpg'

export const STREETS_VIDEO: LoopVideoSource = { webm: streetsWebm, mp4: streetsMp4, poster: streetsPoster }
export const MEMENTO_VIDEO: LoopVideoSource = { webm: mementoWebm, mp4: mementoMp4, poster: mementoPoster }
export const AURA_VIDEO: LoopVideoSource = { webm: auraWebm, mp4: auraMp4, poster: auraPoster }
export const STREETS_BRAND_VIDEO: LoopVideoSource = { webm: streetsBrandWebm, mp4: streetsBrandMp4, poster: streetsBrandPoster }
export const FINDY_LOOP_VIDEO: LoopVideoSource = { webm: findyLoopWebm, mp4: findyLoopMp4, poster: findyLoopPoster }
export const ROCKET_SUMMARY_VIDEO: LoopVideoSource = { webm: rocketSummaryWebm, mp4: rocketSummaryMp4, poster: rocketSummaryPoster }
export const D4A_VIDEO: LoopVideoSource = { webm: d4aWebm, mp4: d4aMp4, poster: d4aPoster }

export const ALL_WORK_POSTERS = [
  streetsPoster, mementoPoster, findyLoopPoster, rocketSummaryPoster, d4aPoster, // Aura is off the landing for now
]
