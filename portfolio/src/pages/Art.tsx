import './Art.css'
import SidebarPage from '../components/SidebarPage'
import PhotoCard, { type Photo } from '../components/PhotoCard'
import { AmLMProvider } from '../components/AskAmLM'
import { registerPageImages } from '../lib/pageAssets'

import artNoOtherChoice from '../assets/images/art-no-other-choice.jpg'
import artOnGuitar      from '../assets/images/art-on-guitar.jpg'
import artStrawberry    from '../assets/images/art-strawberry-fennel.jpg'
import artMonet         from '../assets/images/art-monet.jpg'

// Figma Art row (2227:401): four artworks spanning the full 1058 (275 | 238 | 183 | 255, gap 36), top-aligned.
// Figma's crops are baked into the image files. (The frame's second row, 2227:426, is hidden in Figma.)
const ARTWORKS: Photo[] = [
  { id: 'art-no-other-choice', src: artNoOtherChoice, caption: 'no other choice', meta: 'film', frame: [275, 392.86] },
  { id: 'art-on-guitar', src: artOnGuitar, caption: 'on guitar', meta: 'album', frame: [238, 241] },
  { id: 'art-strawberry-fennel', src: artStrawberry, caption: 'strawberry + fennel', meta: 'food', frame: [183, 181.05] },
  { id: 'art-monet', src: artMonet, caption: 'monet', meta: 'museum', frame: [255, 340] },
]

registerPageImages('/art', ARTWORKS.map(art => art.src))

export default function Art() {
  return (
    <SidebarPage
      title={'art\nas of late'}
      mainTop={116}
      bio={
        <p className="sidebar-tagline">
          I’ve always felt a deep connection to art across all mediums. Whether it’s the food I eat, movies I watch, or scenarios I come across, every piece of art inspires my creativity.
        </p>
      }
    >
      <AmLMProvider>
      <section className="art-row">
        {ARTWORKS.map(art => (
          <div key={art.caption} className="art-row-item" style={{ flexGrow: art.frame[0] }}>
            <PhotoCard photo={art} />
          </div>
        ))}
      </section>
      </AmLMProvider>
    </SidebarPage>
  )
}
