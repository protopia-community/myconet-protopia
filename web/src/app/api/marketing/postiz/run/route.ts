import { NextRequest, NextResponse } from 'next/server'
import { sameSecret } from '@/core/lib/secret'
import { check, postingOn, postizOn, readNumbers, takeAllOut } from '@/modules/marketing/postiz-server'

/** The hourly look at Postiz: what became of what waits, should a notice have been missed, and likes and views of what went out. Called by the Worker's Cron Trigger (web/worker.ts) with the same key as Stays' jobs */
export async function POST(req: NextRequest) {
  if (!sameSecret(req.headers.get('x-stays-key'), process.env.STAYS_DAILY_SECRET)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  if (!postizOn()) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  // One going wrong doesn't hold up the other
  // While posting is off nothing of ours waits in Postiz
  await (await postingOn() ? check() : takeAllOut()).catch((e: unknown) => console.error('postiz run', e instanceof Error ? e.message : e))
  const numbers = await readNumbers()
  return NextResponse.json({ ok: true, numbers })
}
