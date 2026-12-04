import type { Metadata } from 'next'

import { TvWall } from '@/app/tv/tv-wall'
import { requirePageSession } from '@/lib/session'
import { getTvData } from '@/lib/tv-data'

export const metadata: Metadata = { title: 'TV · 9Expert System Status' }
export const dynamic = 'force-dynamic'

/**
 * Wall display. Same login as the rest of the app; any role. No nav (see NavGate).
 * The LetterGlitch background is on by default; `?bg=off` turns it off (for a
 * weak TV box). `?bg=glitch` — the old opt-in — still means on.
 */
export default async function TvPage({ searchParams }: { searchParams: Promise<{ bg?: string | string[] }> }) {
  await requirePageSession()
  const { bg } = await searchParams
  return <TvWall initial={await getTvData()} background={bg === 'off' ? null : 'glitch'} />
}
