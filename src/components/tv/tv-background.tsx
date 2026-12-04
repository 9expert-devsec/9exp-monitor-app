'use client'

import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react'

import LetterGlitch from '@/components/vendor/react-bits/letter-glitch'
import { autoFontSize, glitchColorsOf, TV_TUNING_DEFAULTS, type TvTuning } from '@/lib/tv-tuning'

/**
 * Optional calm background for /tv: React Bits' LetterGlitch (vendored,
 * unmodified — see its header for licence terms), wrapped here.
 *
 *  - On by default for /tv (`enabled`); `?bg=off` turns it off (weak TV boxes).
 *  - Fixed, full-viewport, behind the wall, no pointer events.
 *  - Steps aside when something is wrong: while any site is Down or Degraded
 *    (`calm` false) it fades out over 600 ms and is then unmounted, so the GPU
 *    stops; when all is well again it mounts and fades back in.
 *  - prefers-reduced-motion: renders nothing.
 *  - No WebGL2: LetterGlitch returns quietly (an empty transparent canvas).
 */

const FADE_MS = 600
const REDUCED = '(prefers-reduced-motion: reduce)'

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(REDUCED)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

// TUNING (temporary, round 12): viewport width for `bgFont=auto`, recomputed on resize.
function subscribeResize(onChange: () => void) {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

export function TvBackground({
  enabled,
  calm,
  tuning = TV_TUNING_DEFAULTS,
  style,
}: {
  enabled: boolean
  calm: boolean
  // TUNING (temporary, round 12): props passed to LetterGlitch; defaults = round 11b values.
  tuning?: TvTuning
  // TUNING (temporary, round 12): carries the `page` colour override.
  style?: CSSProperties
}) {
  const viewportWidth = useSyncExternalStore(subscribeResize, () => window.innerWidth, () => 1920)
  const fontSize = tuning.bgFont === 'auto' ? autoFontSize(viewportWidth) : tuning.bgFont
  // Server / hydration: treat as reduced → nothing rendered until the client knows.
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => true)
  const want = enabled && calm && !reduced

  const [mounted, setMounted] = useState(false)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (want) {
      const mount = setTimeout(() => setMounted(true), 0)
      const fadeIn = setTimeout(() => setShown(true), 50) // one frame mounted at 0, then fade
      return () => {
        clearTimeout(mount)
        clearTimeout(fadeIn)
      }
    }
    const fadeOut = setTimeout(() => setShown(false), 0)
    const unmount = setTimeout(() => setMounted(false), FADE_MS)
    return () => {
      clearTimeout(fadeOut)
      clearTimeout(unmount)
    }
  }, [want])

  if (!enabled || reduced || !mounted) return null

  return (
    <div
      aria-hidden="true"
      className="tv-background"
      style={{ ...style, opacity: shown ? 1 : 0, transition: `opacity ${FADE_MS}ms ease` }}
    >
      <LetterGlitch
        glitchColors={glitchColorsOf(tuning)}
        baseColor="#ffffff"
        baseOpacity={tuning.bgOpacity}
        glitchAmount={tuning.bgAmount}
        speed={tuning.bgSpeed}
        fontSize={fontSize}
        flow={0.5}
        density={0.9}
        interactive={false}
        clickEffect="none"
        intro={false}
        edgeFade={0}
        centerFade={tuning.bgCenter}
        dpr={1}
        characters="9EXPERTMONITOR!@#$&*()-_+=/[]{};:<>.,012345678"
      />
    </div>
  )
}
