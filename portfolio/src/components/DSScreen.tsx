import './DSScreen.css'

export type DSScreenPosition = 'top' | 'bottom'

interface DSScreenProps {
  screen: DSScreenPosition   // which display: the lid's (top) or the base's (bottom)
  children?: React.ReactNode // what the display shows: a placeholder now, gameplay / features / demos later
  className?: string
}

// One display of the Pixel DS Lite (components/PixelDSLite.tsx). It sits over the screen glass of the shell art,
// inside the face it belongs to (lid or base), so it folds with that half. It only owns the display surface:
// position, clipping, a powered-on black background and a size container whose `--ds-u` unit is 1 Figma pixel of
// a 321×241 screen frame. What it shows is entirely `children`.
export default function DSScreen({ screen, children, className }: DSScreenProps) {
  return (
    <div className={`ds-screen ds-screen--${screen}${className ? ` ${className}` : ''}`} data-screen={screen}>
      {children}
    </div>
  )
}
