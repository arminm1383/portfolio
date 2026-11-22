import './Play.css'
import SidebarPage from '../components/SidebarPage'
import PixelDSLite from '../components/PixelDSLite'

// Play (Figma Side Navbar Variant4, 2373:4546): the sidebar title only, and the Pixel DS Lite centred in Main
export default function Play() {
  return (
    <SidebarPage title={'play\n<3'} mainTop={0}>
      <section className="play-stage">
        <PixelDSLite />
      </section>
    </SidebarPage>
  )
}
