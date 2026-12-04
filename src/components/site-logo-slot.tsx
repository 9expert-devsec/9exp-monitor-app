'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { siteInitials } from '@/lib/site-logo'

/**
 * The square logo slot (TV tiles, TV mobile rows, the site drawer's preview).
 *  - plate on + a logo → a near-white plate (#F8FAFD at 92 %, no border, ~4 px
 *    padding at 36 px) with the logo contained inside. Most logos are drawn
 *    for light backgrounds; on navy their dark / blue marks sink. `mono` is
 *    ignored here — a white silhouette on a white plate would vanish.
 *  - plate off + a logo → the raised navy slot with a subtle border, logo at
 *    ~70 %, optionally as a white silhouette (`mono`).
 *  - no logo, or it fails to load → two-letter initials on the raised navy
 *    slot (never initials on a white plate).
 *
 * Logos are ALWAYS drawn with <img>, never inlined (no dangerouslySetInnerHTML):
 * an SVG loaded as an image cannot run scripts or reach the page.
 *
 * `size` / `radius` / `fontSize` are CSS lengths; on the TV they are em of the
 * tile (so the slot scales with the tile's type), elsewhere plain px.
 */
export function SiteLogoSlot({
  url,
  mono,
  plate = false,
  name,
  size,
  radius,
  fontSize,
  className,
}: {
  url: string | null
  mono: boolean
  /** Near-white plate behind the logo (only when a logo shows). */
  plate?: boolean
  name: string
  size: string
  radius: string
  fontSize: string
  className?: string
}) {
  const imgRef = useRef<HTMLImageElement>(null)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = url !== null && failedUrl !== url

  // A server-rendered <img> can fail before hydration, when onError is not
  // attached yet; decode() rejects for an image that did not load.
  useEffect(() => {
    if (!url) return
    imgRef.current?.decode().catch(() => setFailedUrl(url))
  }, [url])

  const onPlate = plate && showImage
  const slot: CSSProperties = onPlate
    ? {
        width: size,
        height: size,
        borderRadius: radius,
        background: 'rgb(248 250 253 / 0.92)', // --brand-cloud-base #F8FAFD at 92 %
        padding: `calc(${size} * 4 / 36)`,
      }
    : {
        width: size,
        height: size,
        borderRadius: radius,
        background: 'var(--surface-raised)',
        boxShadow: 'inset 0 0 0 1px var(--border-subtle)',
      }

  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${className ?? ''}`} style={slot}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- Storage URL, tiny image; next/image adds nothing here.
        <img
          ref={imgRef}
          src={url}
          alt=""
          draggable={false}
          onError={() => setFailedUrl(url)}
          style={
            onPlate
              ? { width: '100%', height: '100%', objectFit: 'contain' }
              : {
                  width: '70%',
                  height: '70%',
                  objectFit: 'contain',
                  ...(mono ? { filter: 'brightness(0) invert(1)', opacity: 0.85 } : {}),
                }
          }
        />
      ) : (
        <span className="font-semibold tracking-wide text-(--text-secondary)" style={{ fontSize, lineHeight: 1 }}>
          {siteInitials(name)}
        </span>
      )}
    </span>
  )
}
