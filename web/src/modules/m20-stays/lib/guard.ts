/**
 * The public booking link makes profiles and sends emails, so it is guarded (proposal › End to end):
 * Cloudflare Turnstile (when the community set it up) and limits per email and per address. Server only.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { STAY_SETTINGS } from './config'

const LIMITS = {
  request: { ipHour: 5, ipDay: 15, emailDay: 3 },
  lost_link: { ipHour: 10, ipDay: 30, emailDay: 3 },
} as const

async function sha(v: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`myconet-stays:${v}`))
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('')
}

export const clientIp = (req: Request) =>
  req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || ''

/**
 * Turnstile's answer (https://developers.cloudflare.com/turnstile/get-started/server-side-validation/): required once
 * the community has a site key and the TURNSTILE_SECRET_KEY secret. Without a site key the check is off (local dev,
 * or a community that hasn't set it up yet: the limits below still apply).
 */
export async function turnstileOk(token: unknown, ip: string): Promise<boolean> {
  if (!STAY_SETTINGS?.turnstileSiteKey) return true
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return false
  if (typeof token !== 'string' || !token || token.length > 2048) return false
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret, response: token, ...(ip ? { remoteip: ip } : {}) }),
    })
    const out = await res.json() as { success?: boolean }
    return out.success === true
  } catch {
    return false
  }
}

/** Counts this request against the limits and records it. Returns words for the person when they're over */
export async function withinLimits(service: SupabaseClient, kind: 'request' | 'lost_link', ip: string, email: string | null): Promise<string | null> {
  const L = LIMITS[kind]
  const ipHash = ip ? await sha(`ip:${ip}`) : null
  const emailHash = email ? await sha(`email:${email.trim().toLowerCase()}`) : null
  const hourAgo = new Date(Date.now() - 3600e3).toISOString()
  const dayAgo = new Date(Date.now() - 86400e3).toISOString()
  const count = async (col: 'ip_hash' | 'email_hash', v: string, since: string) => {
    const { count: n } = await service.from('stay_request_log').select('id', { count: 'exact', head: true }).eq('kind', kind).eq(col, v).gte('at', since)
    return n ?? 0
  }
  if (ipHash && (await count('ip_hash', ipHash, hourAgo) >= L.ipHour || await count('ip_hash', ipHash, dayAgo) >= L.ipDay)) {
    return 'Too many requests from here today. Please try again tomorrow, or write to us on WhatsApp.'
  }
  if (emailHash && await count('email_hash', emailHash, dayAgo) >= L.emailDay) {
    return 'We already have requests from this email today. Open the link we sent you to see or change them.'
  }
  await service.from('stay_request_log').insert({ kind, ip_hash: ipHash, email_hash: emailHash })
  return null
}
