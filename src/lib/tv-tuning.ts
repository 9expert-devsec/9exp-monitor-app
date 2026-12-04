// TUNING (temporary, round 12) — URL parameters to compare the /tv background,
// page colour and card hover on the real screen. A later round locks the chosen
// values as defaults and deletes this file plus every `TUNING (temporary, round 12)` piece.
//
// Pure: parse → validate → clamp. Anything invalid falls back to the default;
// colours are only ever emitted as validated `#rrggbb`, never as raw input.

export type TvTuning = {
  /** Background layer on (default) or off. */
  bg: boolean
  bgOpacity: number
  /** Letter size in px, or 'auto' (scales with the viewport width). */
  bgFont: number | 'auto'
  bgAmount: number
  bgSpeed: number
  bgCenter: number
  /** 'brand' | 'air' | up to 4 custom colours (lowercase hex, no '#'). */
  bgColors: 'brand' | 'air' | string[]
  /** 'navy' (the app page colour) | 'charcoal' | a lowercase hex without '#'. */
  page: 'navy' | 'charcoal' | string
  hover: boolean
  tune: boolean
}

/** Round 11b values: no parameters → exactly today's /tv. */
export const TV_TUNING_DEFAULTS: TvTuning = {
  bg: true,
  bgOpacity: 0.1,
  bgFont: 14,
  bgAmount: 0.1,
  bgSpeed: 0.3,
  bgCenter: 0.3,
  bgColors: 'brand',
  page: 'navy',
  hover: false,
  tune: false,
}

export const TUNING_RANGES = {
  bgOpacity: { min: 0, max: 0.4, step: 0.01 },
  bgFont: { min: 8, max: 40, step: 1 },
  bgAmount: { min: 0, max: 1, step: 0.01 },
  bgSpeed: { min: 0, max: 2, step: 0.05 },
  bgCenter: { min: 0, max: 1, step: 0.01 },
} as const

type NumKey = keyof typeof TUNING_RANGES

export const COLOR_PRESETS = {
  brand: ['#ffffff', '#2486ff'],
  air: ['#ffffff', '#48b0ff'],
} as const

const PAGE_PRESETS = { charcoal: '#0b0c0e' } as const

const HEX = /^[0-9a-fA-F]{6}$/

type Params = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

function num(raw: string | undefined, key: NumKey): number {
  const fallback = TV_TUNING_DEFAULTS[key] as number
  if (raw === undefined || raw.trim() === '') return fallback
  const value = Number(raw)
  if (!Number.isFinite(value)) return fallback
  const { min, max } = TUNING_RANGES[key]
  return Math.min(max, Math.max(min, value))
}

function parseColors(raw: string | undefined): TvTuning['bgColors'] {
  if (raw === 'brand' || raw === 'air') return raw
  if (!raw) return 'brand'
  const parts = raw.split(',').map((part) => part.trim())
  if (parts.length < 1 || parts.length > 4 || !parts.every((part) => HEX.test(part))) return 'brand'
  return parts.map((part) => part.toLowerCase())
}

function parsePage(raw: string | undefined): TvTuning['page'] {
  if (raw === 'navy' || raw === 'charcoal') return raw
  if (raw && HEX.test(raw)) return raw.toLowerCase()
  return 'navy'
}

export function parseTvTuning(params: Params): TvTuning {
  const bg = first(params.bg)
  const font = first(params.bgFont)
  return {
    bg: bg !== 'off',
    bgOpacity: num(first(params.bgOpacity), 'bgOpacity'),
    bgFont: font === 'auto' ? 'auto' : num(font, 'bgFont'),
    bgAmount: num(first(params.bgAmount), 'bgAmount'),
    bgSpeed: num(first(params.bgSpeed), 'bgSpeed'),
    bgCenter: num(first(params.bgCenter), 'bgCenter'),
    bgColors: parseColors(first(params.bgColors)),
    page: parsePage(first(params.page)),
    hover: first(params.hover) === 'on',
    tune: first(params.tune) === '1',
  }
}

/** The LetterGlitch colours, as `#rrggbb`. */
export function glitchColorsOf(tuning: TvTuning): string[] {
  return typeof tuning.bgColors === 'string' ? [...COLOR_PRESETS[tuning.bgColors]] : tuning.bgColors.map((c) => `#${c}`)
}

/** The page colour override, or null for the app's own navy (no override at all). */
export function pageColorOf(tuning: TvTuning): string | null {
  if (tuning.page === 'navy') return null
  if (tuning.page === 'charcoal') return PAGE_PRESETS.charcoal
  return HEX.test(tuning.page) ? `#${tuning.page}` : null
}

/** `auto` letter size: clamp(14, round(width / 1920 × 18), 28). */
export function autoFontSize(viewportWidth: number): number {
  return Math.min(28, Math.max(14, Math.round((viewportWidth / 1920) * 18)))
}

/** Only the non-default parameters, in a stable order — so a copied URL stays short. */
export function tuningSearch(tuning: TvTuning): string {
  const d = TV_TUNING_DEFAULTS
  const out = new URLSearchParams()
  if (!tuning.bg) out.set('bg', 'off')
  if (tuning.bgOpacity !== d.bgOpacity) out.set('bgOpacity', String(tuning.bgOpacity))
  if (tuning.bgFont !== d.bgFont) out.set('bgFont', String(tuning.bgFont))
  if (tuning.bgAmount !== d.bgAmount) out.set('bgAmount', String(tuning.bgAmount))
  if (tuning.bgSpeed !== d.bgSpeed) out.set('bgSpeed', String(tuning.bgSpeed))
  if (tuning.bgCenter !== d.bgCenter) out.set('bgCenter', String(tuning.bgCenter))
  if (tuning.bgColors !== 'brand') out.set('bgColors', typeof tuning.bgColors === 'string' ? tuning.bgColors : tuning.bgColors.join(','))
  if (tuning.page !== 'navy') out.set('page', tuning.page)
  if (tuning.hover) out.set('hover', 'on')
  if (tuning.tune) out.set('tune', '1')
  const query = out.toString()
  return query ? `?${query}` : ''
}
