import './Play.css'
import SidebarPage from '../components/SidebarPage'
import PixelDSLite from '../components/PixelDSLite'

// Play (Figma Side Navbar Variant4, 2373:4546): the sidebar title and bio, and the Pixel DS Lite centred in Main
export default function Play() {
  return (
    <SidebarPage
      title={'play\n<3'}
      mainTop={0}
      bio={
        <>
          <p className="sidebar-tagline">
            having grown up playing games, i wanted my portfolio to reflect a part of my identity that was so formative.
          </p>
          <p className="sidebar-tagline">
            so inspired by my very first console, i put together some “games” i hope you find fun!
          </p>
        </>
      }
    >
      <section className="play-stage">
        <PixelDSLite />
      </section>
    </SidebarPage>
  )
}
