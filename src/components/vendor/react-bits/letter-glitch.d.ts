// Types for the vendored, untyped React Bits LetterGlitch (letter-glitch.jsx).
// Only exists because TypeScript infers every un-defaulted prop of the .jsx as
// required; the component itself is unchanged. Props as documented upstream.
import type { CSSProperties, HTMLAttributes, JSX } from 'react'

export interface LetterGlitchProps extends Omit<HTMLAttributes<HTMLDivElement>, 'style' | 'className'> {
  glitchColors?: string[]
  baseColor?: string
  characters?: string
  fontFamily?: string
  fontSize?: number
  spacing?: number
  density?: number
  baseOpacity?: number
  glitchAmount?: number
  speed?: number
  smooth?: boolean
  interactive?: boolean
  cursorRadius?: number
  clickEffect?: 'tear' | 'burst' | 'none'
  flow?: number
  edgeFade?: number
  centerFade?: number
  intro?: boolean
  lightMode?: boolean
  backgroundColor?: string
  dpr?: number
  className?: string
  style?: CSSProperties
}

declare const LetterGlitch: (props: LetterGlitchProps) => JSX.Element
export default LetterGlitch
