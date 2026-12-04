'use client'

// TUNING (temporary, round 12) — the /tv?tune=1 panel. Delete with src/lib/tv-tuning.ts.

import { useState } from 'react'

import { parseTvTuning, TUNING_RANGES, TV_TUNING_DEFAULTS, tuningSearch, type TvTuning } from '@/lib/tv-tuning'

type NumKey = keyof typeof TUNING_RANGES

const LABEL: Record<NumKey, string> = {
  bgOpacity: 'Opacity',
  bgFont: 'Font px',
  bgAmount: 'Glitch',
  bgSpeed: 'Speed',
  bgCenter: 'Center fade',
}

const rowClass = 'grid grid-cols-[5.5rem_1fr_3.5rem] items-center gap-2'
const fieldClass = 'rounded border border-(--border-strong) bg-(--surface-raised) px-1.5 py-0.5 text-(--text-primary)'

export function TvTuningPanel({ value, onChange }: { value: TvTuning; onChange: (next: TvTuning) => void }) {
  const [copied, setCopied] = useState(false)
  const set = (patch: Partial<TvTuning>) => onChange({ ...value, ...patch })

  const colorsText = typeof value.bgColors === 'string' ? '' : value.bgColors.join(',')
  const pageText = value.page === 'navy' || value.page === 'charcoal' ? '' : value.page

  async function copy() {
    const url = `${window.location.origin}${window.location.pathname}${tuningSearch(value)}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      window.prompt('Copy this URL', url)
    }
  }

  return (
    <div
      className="tv-tuning fixed z-50 flex w-80 flex-col gap-1.5 rounded-lg border border-(--border-strong) bg-(--surface-card) p-3 text-xs text-(--text-secondary) shadow-xl"
      style={{ left: 16, bottom: 56 }}
      onPointerMove={(event) => event.stopPropagation()}
    >
      <div className="flex items-center justify-between text-(--text-primary)">
        <strong>Tuning (temporary)</strong>
        <label className="flex items-center gap-1.5">
          Background
          <input type="checkbox" checked={value.bg} onChange={(e) => set({ bg: e.target.checked })} />
        </label>
      </div>

      {(Object.keys(TUNING_RANGES) as NumKey[]).map((key) => {
        const { min, max, step } = TUNING_RANGES[key]
        const auto = key === 'bgFont' && value.bgFont === 'auto'
        const current = auto ? 18 : (value[key] as number)
        return (
          <div key={key} className={rowClass}>
            <span>{LABEL[key]}</span>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={current}
              disabled={auto}
              onChange={(e) => set({ [key]: Number(e.target.value) } as Partial<TvTuning>)}
            />
            {key === 'bgFont' ? (
              <label className="flex items-center gap-1 tabular-nums">
                <input type="checkbox" checked={auto} onChange={(e) => set({ bgFont: e.target.checked ? 'auto' : 14 })} />
                {auto ? 'auto' : current}
              </label>
            ) : (
              <span className="text-right tabular-nums">{current}</span>
            )}
          </div>
        )
      })}

      <div className={rowClass}>
        <span>Colours</span>
        <select
          className={fieldClass}
          value={typeof value.bgColors === 'string' ? value.bgColors : 'custom'}
          onChange={(e) => set({ bgColors: e.target.value === 'custom' ? ['ffffff', '48b0ff'] : (e.target.value as 'brand' | 'air') })}
        >
          <option value="brand">brand</option>
          <option value="air">air</option>
          <option value="custom">custom</option>
        </select>
        <span />
      </div>
      {typeof value.bgColors !== 'string' && (
        <HexInput
          initial={colorsText}
          placeholder="ffffff,48b0ff"
          onValid={(text) => {
            const parsed = parseTvTuning({ bgColors: text }).bgColors
            if (typeof parsed !== 'string') set({ bgColors: parsed })
          }}
        />
      )}

      <div className={rowClass}>
        <span>Page</span>
        <select
          className={fieldClass}
          value={pageText ? 'custom' : value.page}
          onChange={(e) => set({ page: e.target.value === 'custom' ? '111418' : e.target.value })}
        >
          <option value="navy">navy</option>
          <option value="charcoal">charcoal</option>
          <option value="custom">custom</option>
        </select>
        <span />
      </div>
      {pageText && (
        <HexInput
          initial={pageText}
          placeholder="111418"
          onValid={(text) => {
            const parsed = parseTvTuning({ page: text }).page
            if (parsed !== 'navy') set({ page: parsed })
          }}
        />
      )}

      <div className={rowClass}>
        <span>Card hover</span>
        <input type="checkbox" className="justify-self-start" checked={value.hover} onChange={(e) => set({ hover: e.target.checked })} />
        <span />
      </div>

      <code className="mt-1 break-all text-[10px] text-(--text-muted)">{tuningSearch(value) || '(defaults)'}</code>
      <div className="flex gap-2">
        <button type="button" className={`${fieldClass} flex-1`} onClick={copy}>
          {copied ? 'Copied' : 'Copy URL'}
        </button>
        <button type="button" className={`${fieldClass} flex-1`} onClick={() => onChange({ ...TV_TUNING_DEFAULTS, tune: true })}>
          Reset
        </button>
      </div>
    </div>
  )
}

/** Free text; applied only once it parses (comma-separated 6-digit hex, no '#'). */
function HexInput({ initial, placeholder, onValid }: { initial: string; placeholder: string; onValid: (text: string) => void }) {
  const [text, setText] = useState(initial)
  return (
    <input
      className={`${fieldClass} ml-[6rem] font-mono`}
      value={text}
      placeholder={placeholder}
      spellCheck={false}
      onChange={(e) => {
        setText(e.target.value)
        onValid(e.target.value.trim())
      }}
    />
  )
}
