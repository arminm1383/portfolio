// Motion shared by the landing's popovers (navbar tabs, the intro's artifact card). The spring is 500/30 sampled from
// a damped oscillator: the same curve as LandingNavbar.css --spring-snappy (0.51s, peaks 5.5%)
export const SPRING = 'linear(0, 0.001, 0.044, 0.130, 0.240, 0.362, 0.484, 0.599, 0.703, 0.793, 0.868, 0.928, 0.974, 1.008, 1.031, 1.045, 1.052, 1.055, 1.053, 1.049, 1.043, 1.036, 1.029, 1.023, 1.017, 1.012, 1.008, 1.005, 1.002, 1.000, 0.999, 0.998, 0.997, 0.997, 0.997, 0.997, 0.998, 0.998, 0.998, 0.999, 0.999, 0.999, 1.000, 1.000, 1.000, 1)'
export const SPRING_MS = 510
export const EASE_OUT = 'cubic-bezier(0.2, 0, 0, 1)'
export const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)'

// The landing's --lu in px (Home.css): one 1648th of the window width, floored at a 900px window's scale
export const luPx = () => Math.max(window.innerWidth / 1648, 0.546)
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
