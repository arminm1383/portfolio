// The landing's work clips (pixel cut + real clip per project), shared with the Up Next cards on every case study
import { type LoopVideoSource } from '../components/LoopVideo'
// Streets, Memento and Rocket play as video (their GIFs stay in the repo, unused): 5-26x smaller, no dithering
import streetsMp4     from '../assets/images/streets-work.mp4'
import streetsWebm    from '../assets/images/streets-work.webm'
import streetsPoster  from '../assets/images/streets-work-poster.jpg'
// Pixel-art cut of the Streets clip (same length and frame rate), shown until the card is hovered
import streetsPixelMp4    from '../assets/images/streets-work-pixel.mp4'
import streetsPixelWebm   from '../assets/images/streets-work-pixel.webm'
import streetsPixelPoster from '../assets/images/streets-work-pixel-poster.jpg'
import mementoMp4     from '../assets/images/memento-work.mp4'
import mementoWebm    from '../assets/images/memento-work.webm'
import mementoPoster  from '../assets/images/memento-work-poster.jpg'
// Pixel-art cut of the Memento clip (same length and frame rate), shown until the card is hovered
import mementoPixelMp4    from '../assets/images/memento-work-pixel-v3.mp4'
import mementoPixelWebm   from '../assets/images/memento-work-pixel.webm'
import mementoPixelPoster from '../assets/images/memento-work-pixel-poster.jpg'
import rocketMp4      from '../assets/images/rocket-work-sparkle.mp4'
import rocketWebm     from '../assets/images/rocket-work-sparkle.webm'
import rocketPoster   from '../assets/images/rocket-work-sparkle-poster.jpg'
// Pixel-art cut of the Rocket clip (same length and frame rate), shown until the card is hovered
import rocketPixelMp4    from '../assets/images/rocket-work-sparkle-pixel.mp4'
import rocketPixelWebm   from '../assets/images/rocket-work-sparkle-pixel.webm'
import rocketPixelPoster from '../assets/images/rocket-work-sparkle-pixel-poster.jpg'
// Findy's phone clips have the card's #fafdff fill baked in (the card is a fixed colour, so no transparency is needed)
import findyMp4          from '../assets/images/findy-work-phone.mp4'
import findyWebm         from '../assets/images/findy-work-phone.webm'
import findyPoster       from '../assets/images/findy-work-phone-poster.jpg'
import findyPixelMp4     from '../assets/images/findy-work-phone-pixel.mp4'
import findyPixelWebm    from '../assets/images/findy-work-phone-pixel.webm'
import findyPixelPoster  from '../assets/images/findy-work-phone-pixel-poster.jpg'
// Design 4 Access (Figma 2391:5067): the UW + AccessComputing panel and its pixel-art cut, both 1026×634 (2x the
// 513×317 box), 30fps, 3.2s. Both tagged BT.709; the pixel cut's source was BT.601, converted through RGB
import d4aMp4            from '../assets/images/d4a-work.mp4'
import d4aWebm           from '../assets/images/d4a-work.webm'
import d4aPoster         from '../assets/images/d4a-work-poster.jpg'
import d4aPixelMp4       from '../assets/images/d4a-work-pixel.mp4'
import d4aPixelWebm      from '../assets/images/d4a-work-pixel.webm'
import d4aPixelPoster    from '../assets/images/d4a-work-pixel-poster.jpg'
// Aura: the glowing wordmark and its pixel-art cut, both 1088×634 (2x the 513×317 box after cover: the 2682×1562
// sources are wider than the card, so it fills the height and trims the sides), 30fps, 5.6s. Tagged BT.709; the pixel
// cut's source was untagged, read as BT.601 and converted through RGB like Design 4 Access
import auraMp4           from '../assets/images/aura-work.mp4'
import auraWebm          from '../assets/images/aura-work.webm'
import auraPoster        from '../assets/images/aura-work-poster.jpg'
import auraPixelMp4      from '../assets/images/aura-work-pixel.mp4'
import auraPixelWebm     from '../assets/images/aura-work-pixel.webm'
import auraPixelPoster   from '../assets/images/aura-work-pixel-poster.jpg'
// Streets Brand System: the halftone sky scrolling slowly, and its soft pixel cut. Both 1100×614 (2x the 513×307 box
// after cover), 30fps, 60s, cropped 8px a side to drop the white corners baked into the 1800×1012 sources. The
// sources were untagged BT.601 renders, converted through RGB to tagged BT.709 like Design 4 Access
import streetsBrandMp4         from '../assets/images/streets-brand-work.mp4'
import streetsBrandWebm        from '../assets/images/streets-brand-work.webm'
import streetsBrandPoster      from '../assets/images/streets-brand-work-poster.jpg'
import streetsBrandPixelMp4    from '../assets/images/streets-brand-work-pixel.mp4'
import streetsBrandPixelWebm   from '../assets/images/streets-brand-work-pixel.webm'
import streetsBrandPixelPoster from '../assets/images/streets-brand-work-pixel-poster.jpg'

export const STREETS_VIDEO: LoopVideoSource = { webm: streetsWebm, mp4: streetsMp4, poster: streetsPoster }
export const STREETS_PIXEL_VIDEO: LoopVideoSource = { webm: streetsPixelWebm, mp4: streetsPixelMp4, poster: streetsPixelPoster }
export const MEMENTO_VIDEO: LoopVideoSource = { webm: mementoWebm, mp4: mementoMp4, poster: mementoPoster }
export const MEMENTO_PIXEL_VIDEO: LoopVideoSource = { webm: mementoPixelWebm, mp4: mementoPixelMp4, poster: mementoPixelPoster }
export const ROCKET_VIDEO: LoopVideoSource = { webm: rocketWebm, mp4: rocketMp4, poster: rocketPoster }
export const ROCKET_PIXEL_VIDEO: LoopVideoSource = { webm: rocketPixelWebm, mp4: rocketPixelMp4, poster: rocketPixelPoster }
export const FINDY_VIDEO: LoopVideoSource = { webm: findyWebm, mp4: findyMp4, poster: findyPoster }
export const FINDY_PIXEL_VIDEO: LoopVideoSource = { webm: findyPixelWebm, mp4: findyPixelMp4, poster: findyPixelPoster }
export const D4A_VIDEO: LoopVideoSource = { webm: d4aWebm, mp4: d4aMp4, poster: d4aPoster }
export const D4A_PIXEL_VIDEO: LoopVideoSource = { webm: d4aPixelWebm, mp4: d4aPixelMp4, poster: d4aPixelPoster }
export const AURA_VIDEO: LoopVideoSource = { webm: auraWebm, mp4: auraMp4, poster: auraPoster }
export const AURA_PIXEL_VIDEO: LoopVideoSource = { webm: auraPixelWebm, mp4: auraPixelMp4, poster: auraPixelPoster }
export const STREETS_BRAND_VIDEO: LoopVideoSource = { webm: streetsBrandWebm, mp4: streetsBrandMp4, poster: streetsBrandPoster }
export const STREETS_BRAND_PIXEL_VIDEO: LoopVideoSource = { webm: streetsBrandPixelWebm, mp4: streetsBrandPixelMp4, poster: streetsBrandPixelPoster }


// Findy's landing-carousel clip (Figma 2509:1412): the cyan/periwinkle gradient loop with the Apple | accessibility
// lockup baked in. 1038×584 = 2x the 393×292 box after cover, 30fps, 8s, tagged BT.709. Used by the carousel and Up Next.
import findyLoopMp4    from '../assets/images/findy-work-loop.mp4'
import findyLoopWebm   from '../assets/images/findy-work-loop.webm'
import findyLoopPoster from '../assets/images/findy-work-loop-poster.jpg'
export const FINDY_LOOP_VIDEO: LoopVideoSource = { webm: findyLoopWebm, mp4: findyLoopMp4, poster: findyLoopPoster }

// Rocket Copilot summary (Figma 2522:77657, the carousel's 473×292 slot): one clip, no pixel reveal.
// 946×584 = 2x the box, 30fps, 13.27s, tagged BT.709. Used by the carousel and Up Next.
import rocketSummaryMp4    from '../assets/images/rocket-work-summary.mp4'
import rocketSummaryWebm   from '../assets/images/rocket-work-summary.webm'
import rocketSummaryPoster from '../assets/images/rocket-work-summary-poster.jpg'
export const ROCKET_SUMMARY_VIDEO: LoopVideoSource = { webm: rocketSummaryWebm, mp4: rocketSummaryMp4, poster: rocketSummaryPoster }

export const ALL_WORK_POSTERS = [
  streetsPixelPoster, rocketPixelPoster, mementoPixelPoster, findyPixelPoster, d4aPixelPoster, auraPixelPoster,
  streetsPoster, mementoPoster, rocketPoster, findyPoster, d4aPoster, auraPoster,
  findyLoopPoster, rocketSummaryPoster,
]
