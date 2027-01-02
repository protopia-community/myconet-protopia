import { NextRequest, NextResponse } from 'next/server'
import { sameSecret } from '@/core/lib/secret'
import { check, postizOn } from '@/modules/marketing/postiz-server'

/** The hourly look at what waits in Postiz, should a notice have been missed. Called by the Worker's Cron Trigger (web/worker.ts) with the same key as Stays' jobs */
export async function POST(req: NextRequest) {
  if (!sameSecret(req.headers.get('x-stays-key'), process.env.STAYS_DAILY_SECRET)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  if (!postizOn()) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  await check()
  return NextResponse.json({ ok: true })
}
