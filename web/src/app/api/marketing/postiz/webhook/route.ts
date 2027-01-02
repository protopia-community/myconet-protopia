import { NextResponse, type NextRequest } from 'next/server'
import { noticed } from '@/modules/marketing/postiz'
import { heard, postizOn } from '@/modules/marketing/postiz-server'

const answer = (body: object, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/**
 * Postiz says that a post went out (Settings › Webhooks there). It doesn't sign its notices, so nothing in one is believed: when it
 * names a post of ours that still waits, Postiz itself is asked with our key, and only that answer is written down. Other brands'
 * posts and the test notice only get an answer. Postiz never tries a notice again; the hourly look (../run) catches a missed one.
 */
export async function POST(req: NextRequest) {
  const body = await req.text()
  if (body.length > 500_000) return answer({ error: 'Too long' }, 413)
  let ids: string[]
  try { ids = noticed(JSON.parse(body)) } catch { return answer({ error: 'Not JSON' }, 400) }
  if (!postizOn() || !ids.length) return answer({ ok: true, ours: 0 })
  try {
    return answer({ ok: true, ours: await heard(ids) })
  } catch (e) {
    console.error('postiz webhook', e instanceof Error ? e.message : e)
    return answer({ error: 'Could not look it up.' }, 502)
  }
}
