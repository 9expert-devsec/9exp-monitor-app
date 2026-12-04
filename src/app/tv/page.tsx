import type { Metadata } from 'next'

import { TvWall } from '@/app/tv/tv-wall'
import { requirePageSession } from '@/lib/session'
import { getTvData } from '@/lib/tv-data'
import { parseTvTuning } from '@/lib/tv-tuning'

export const metadata: Metadata = { title: 'TV · 9Expert System Status' }
export const dynamic = 'force-dynamic'

/**
 * Wall display. Same login as the rest of the app; any role. No nav (see NavGate).
 * The LetterGlitch background is on by default; `?bg=off` turns it off (for a
 * weak TV box). `?bg=glitch` — the old opt-in — still means on.
 * TUNING (temporary, round 12): more parameters, see src/lib/tv-tuning.ts.
 */
export default async function TvPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePageSession()
  // TUNING (temporary, round 12): parsed once, validated and clamped; no params → round 11b.
  const tuning = parseTvTuning(await searchParams)
  return <TvWall initial={await getTvData()} tuning={tuning} />
}
