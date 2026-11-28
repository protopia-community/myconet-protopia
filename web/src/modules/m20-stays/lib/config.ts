/**
 * The community's stay settings, from instance/config.jsonc › "stayRequests" (scripts/instance.mjs passes the public
 * part as NEXT_PUBLIC_STAY_REQUESTS, only when "on" is true). Empty = the Stays module is off: its pages answer 404
 * and nothing in the menu mentions it.
 *
 * What the database needs to decide (the hospitality circle, the reference prefix, the general managers) lives in
 * public.stay_settings instead, set by the community's own migration.
 */

export interface StayDetail { label: string; value: string }

export interface StaySettings {
  /** A Google Meet booking page, for when there's more to talk about */
  meetLink: string
  /** The deposit: `max`, or `percent` of the total, whichever is less */
  deposit: { max: number; percent: number }
  /** Days a confirmed stay holds its room for Finish booking */
  holdDays: number
  /** How to pay: each line gets a copy button; payLink opens the bank (and is the QR code) */
  wise: { details: StayDetail[]; payLink: string }
  /** Cloudflare Turnstile site key for the public booking link; empty = no bot check (local dev) */
  turnstileSiteKey: string
  /** What a guest agrees to before paying: the community's values (from the Blueprint) and this document. The version
   *  is kept with each stay; empty = "draft" */
  agreements: { version: string; url: string; title: string }
}

function read(): StaySettings | null {
  const raw = process.env.NEXT_PUBLIC_STAY_REQUESTS
  if (!raw) return null
  try {
    const v = JSON.parse(raw) as Partial<StaySettings>
    const max = Number(v.deposit?.max), percent = Number(v.deposit?.percent)
    return {
      meetLink: typeof v.meetLink === 'string' ? v.meetLink : '',
      deposit: { max: max >= 0 ? max : 500, percent: percent >= 0 && percent <= 100 ? percent : 50 },
      holdDays: Number(v.holdDays) >= 1 ? Math.round(Number(v.holdDays)) : 3,
      wise: {
        details: Array.isArray(v.wise?.details) ? v.wise.details.filter(d => d && typeof d.label === 'string').map(d => ({ label: d.label, value: String(d.value ?? '') })) : [],
        payLink: typeof v.wise?.payLink === 'string' ? v.wise.payLink : '',
      },
      turnstileSiteKey: typeof v.turnstileSiteKey === 'string' ? v.turnstileSiteKey : '',
      agreements: {
        version: typeof v.agreements?.version === 'string' && v.agreements.version.trim() ? v.agreements.version.trim().slice(0, 40) : 'draft',
        url: typeof v.agreements?.url === 'string' ? v.agreements.url : '',
        title: typeof v.agreements?.title === 'string' && v.agreements.title ? v.agreements.title : 'Community Agreements',
      },
    }
  } catch {
    return null
  }
}

export const STAY_SETTINGS: StaySettings | null = read()

/** The Stays module is on for this community */
export const STAYS_ON = STAY_SETTINGS !== null

/** Payment details are set up when at least one line has a value */
export const paymentReady = (s: StaySettings | null = STAY_SETTINGS) => !!s && s.wise.details.some(d => d.value.trim())
