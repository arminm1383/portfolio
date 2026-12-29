import './UwGraphic.css'
import uwW from '../assets/archive/d4a-uw-w.png'
import accessComputing from '../assets/archive/d4a-accesscomputing-lockup.svg'

// Design 4 Access card art (Figma "Hero Graphic" 2594:78502): the UW W | AccessComputing lockup on UW purple, drawn
// live (the W is a 4x raster, the lockup a vector, the divider CSS) and sized from the card's width, so it fits the
// landing slide and the Up Next box alike
export default function UwGraphic({ label }: { label?: string }) {
  return (
    <div className="uw-graphic" role="img" aria-label={label}>
      <div className="uw-graphic-row">
        <img className="uw-graphic-w" src={uwW} alt="" draggable={false} />
        <span className="uw-graphic-divider" />
        <img className="uw-graphic-lockup" src={accessComputing} alt="" draggable={false} />
      </div>
    </div>
  )
}
