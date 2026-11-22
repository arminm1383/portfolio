import './DSScreenPlaceholders.css'

// Placeholder content for the Pixel DS Lite's two screens (Figma "DS Gameplay" 2395:5107), until the screens show
// gameplay, features or demos. Rendered inside a <DSScreen>, sized in its --ds-u (1px of the 321×241 Figma frame).

// Figma "top" (2395:5104): the "..." types itself out (DSScreenPlaceholders.css)
export function DSComingSoonScreen() {
  return (
    <p className="ds-placeholder ds-placeholder--coming-soon">
      games coming soon
      <span className="ds-ellipsis"><span>.</span><span>.</span><span>.</span></span>
    </p>
  )
}

// Figma "bottom" (2395:5105)
export function DSStayTunedScreen() {
  return <p className="ds-placeholder ds-placeholder--stay-tuned">stay tuned for updates to this page.</p>
}
