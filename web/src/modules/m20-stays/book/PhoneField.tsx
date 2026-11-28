'use client'

/**
 * WhatsApp as two fields (Sonia, 28 Nov: "country code, then number"): the country's code, Costa Rica first, then the
 * number. Saved as one string, "+50688887777", so everything that reads the stay's phone keeps working. A number typed
 * with its own "+" (or "00") wins over the list, so a country that isn't listed still works.
 */
import { useState } from 'react'
import { Icon } from '@/core/components/v4'

/** Name, calling code (digits only). The common ones first, then A to Z */
const FIRST: [string, string][] = [
  ['Costa Rica', '506'], ['United States / Canada', '1'], ['Mexico', '52'], ['Panama', '507'], ['Nicaragua', '505'],
  ['Germany', '49'], ['United Kingdom', '44'], ['France', '33'], ['Spain', '34'], ['Netherlands', '31'], ['Israel', '972'],
]
const REST: [string, string][] = [
  ['Argentina', '54'], ['Australia', '61'], ['Austria', '43'], ['Belgium', '32'], ['Belize', '501'], ['Bolivia', '591'],
  ['Brazil', '55'], ['Bulgaria', '359'], ['Chile', '56'], ['China', '86'], ['Colombia', '57'], ['Croatia', '385'],
  ['Cuba', '53'], ['Czechia', '420'], ['Denmark', '45'], ['Dominican Republic', '1'], ['Ecuador', '593'], ['Egypt', '20'],
  ['El Salvador', '503'], ['Estonia', '372'], ['Finland', '358'], ['Greece', '30'], ['Guatemala', '502'], ['Honduras', '504'],
  ['Hungary', '36'], ['Iceland', '354'], ['India', '91'], ['Indonesia', '62'], ['Ireland', '353'], ['Italy', '39'],
  ['Japan', '81'], ['Kenya', '254'], ['Latvia', '371'], ['Lithuania', '370'], ['Luxembourg', '352'], ['Malaysia', '60'],
  ['Morocco', '212'], ['New Zealand', '64'], ['Nigeria', '234'], ['Norway', '47'], ['Paraguay', '595'], ['Peru', '51'],
  ['Philippines', '63'], ['Poland', '48'], ['Portugal', '351'], ['Puerto Rico', '1'], ['Romania', '40'], ['Russia', '7'],
  ['Serbia', '381'], ['Singapore', '65'], ['Slovakia', '421'], ['Slovenia', '386'], ['South Africa', '27'],
  ['South Korea', '82'], ['Sweden', '46'], ['Switzerland', '41'], ['Taiwan', '886'], ['Thailand', '66'], ['Turkey', '90'],
  ['Ukraine', '380'], ['United Arab Emirates', '971'], ['Uruguay', '598'], ['Venezuela', '58'], ['Vietnam', '84'],
]
const ALL = [...FIRST, ...REST]
const CODES = [...new Set(ALL.map(([, c]) => c))].sort((a, b) => b.length - a.length)
const DEFAULT = '506'

/** "+50688887777" → ["506", "88887777"]; the longest listed code that fits, or the default with the whole number */
export function splitPhone(v: string): [string, string] {
  const d = v.replace(/[^\d+]/g, '')
  if (!d.startsWith('+')) return [DEFAULT, d]
  const digits = d.slice(1)
  const code = CODES.find(c => digits.startsWith(c))
  return code ? [code, digits.slice(code.length)] : [DEFAULT, d]
}

/** "+50688887777" → "+506 8888 7777", for reading back */
export function showPhone(v: string): string {
  if (!/^\+\d+$/.test(v)) return v
  const [code, rest] = splitPhone(v)
  if (rest.startsWith('+')) return v
  return `+${code} ${rest.replace(/(\d{4})(?=\d)/g, '$1 ')}`
}

/** The code and the number, as one "+…" string; a number with its own "+" or "00" keeps it */
export function joinPhone(code: string, number: string): string {
  const n = number.replace(/[\s().-]/g, '')
  if (/^(\+|00)/.test(n)) return n.replace(/^00/, '+')
  const local = n.replace(/\D/g, '').replace(/^0+/, '')
  return local ? `+${code}${local}` : ''
}

export function PhoneField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  // The list's choice is kept here: "+1" is shared by several countries, so the name picked stays picked
  const [start] = useState(() => splitPhone(value))
  const [pick, setPick] = useState(() => ALL.find(([, c]) => c === start[0])?.[0] ?? FIRST[0][0])
  const [number, setNumber] = useState(start[1])
  const code = ALL.find(([n]) => n === pick)?.[1] ?? DEFAULT
  const own = /^(\+|00)/.test(number.trim())
  return (
    <div className="sb-phone">
      <label className="sb-phone__cc">
        <select className="v4-input" value={pick} disabled={own} aria-label="Country code"
          onChange={e => { setPick(e.target.value); onChange(joinPhone(ALL.find(([n]) => n === e.target.value)?.[1] ?? DEFAULT, number)) }}>
          <optgroup label="Common">
            {FIRST.map(([n, c]) => <option key={n} value={n}>{n} +{c}</option>)}
          </optgroup>
          <optgroup label="All countries">
            {REST.map(([n, c]) => <option key={n} value={n}>{n} +{c}</option>)}
          </optgroup>
        </select>
        <b className="sb-phone__code" aria-hidden="true">{own ? '+' : `+${code}`}<Icon name="down" size={16} /></b>
      </label>
      <label className="sb-phone__num">
        <input className="v4-input" type="tel" inputMode="tel" value={number} autoComplete="tel-national" aria-label="WhatsApp number"
          placeholder={code === '506' ? 'Number, e.g. 8888 7777' : 'Number'}
          onChange={e => { setNumber(e.target.value); onChange(joinPhone(code, e.target.value)) }} />
      </label>
    </div>
  )
}
