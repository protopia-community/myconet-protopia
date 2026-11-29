// Renders every stay email with a made-up guest (Maya Rivers, not a real person) to HTML and text files, for
// screenshots and review. From web/: cp ../instance/scripts/stay-emails-preview.ts ./tmp-preview.ts &&
//   npx tsx --tsconfig tsconfig.json ./tmp-preview.ts <out dir>; rm ./tmp-preview.ts   (tsx resolves @/ from web/)
// Then open the .html files in a browser at 800px and 390px wide; light and dark follow the browser.
process.env.NEXT_PUBLIC_COMMUNITY_NAME = 'Protopia'
process.env.NEXT_PUBLIC_BRAND_MARK = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/mark-spiral.png'
process.env.NEXT_PUBLIC_COMMUNITY_TIME_ZONE = 'America/Costa_Rica'
process.env.COMMUNITY_TIME_ZONE = 'America/Costa_Rica'
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://shekagkenahesvjdktqc.supabase.co'
// Images come through the portal's /email-img/…: PREVIEW_SITE=http://localhost:3000 with `npm run dev` running shows them
const SITE = process.env.PREVIEW_SITE || 'https://myconet-protopia.protopiaregenhood.workers.dev'

async function main() {
  const fs = await import('node:fs')
  const path = await import('node:path')
  const { toGuest, toTeam, toTeamDaily, PORTAL } = await import('@/modules/m20-stays/lib/messages')
  const { renderEmail } = await import('@/modules/m20-stays/lib/email-layout')
  const { NO_FACTS } = await import('@/modules/m20-stays/lib/email-facts')
  type F = typeof NO_FACTS
  const out = process.argv[2]
  fs.mkdirSync(out, { recursive: true })

  const base: F = {
    ...NO_FACTS, ref: 'PROTO-4752', checkIn: '2026-12-14', checkOut: '2026-12-31', nights: 17, place: 'Glass house 1',
    photo: 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-glass-house-outside.jpg',
    people: [{ first: 'Maya', full: 'Maya Rivers', child: false, age: null }, { first: 'Leo', full: 'Leo Rivers', child: true, age: 6 }],
    booker: { first: 'Maya', full: 'Maya Rivers', phone: '+15550100123' }, hours: 15, skills: ['Gardening', 'Cooking'],
    source: 'Instagram (they said)', total: 1190, totalIsQuote: false, deposit: null, currency: 'USD', stage: 'new',
  }
  const confirmed: F = { ...base, stage: 'confirmed', total: 1190, totalIsQuote: true, deposit: 500, holdUntil: '2026-12-02T05:59:00Z' }
  const s = { check_in: base.checkIn, check_out: base.checkOut }
  const link = 'https://myconet-protopia.protopiaregenhood.workers.dev/stay/EXAMPLE-PRIVATE-LINK'
  const admin = 'https://myconet-protopia.protopiaregenhood.workers.dev/admin/stays/EXAMPLE'
  const row = { ...s, hold_until: confirmed.holdUntil, total_amount: 1190, deposit_amount: 500, currency: 'USD' }

  const all: [string, ReturnType<typeof toGuest.requestSent>, F][] = [
    ['01-guest-request-received', toGuest.requestSent(s, link), base],
    ['02-guest-request-received-no-whatsapp', toGuest.requestSent(s, link), { ...base, noWhatsapp: true }],
    ['03-guest-waiting-list', toGuest.waitingList(s, link), { ...base, place: null, photo: null, wish: 'A private room, or a glass house', total: null, stage: 'waiting_list' }],
    ['04-guest-added-by-booker', toGuest.addedBy('Maya', s, link), base],
    ['05-guest-private-link-resent', toGuest.lostLink(link), { ...base, stage: 'talking' }],
    ['06-guest-confirmed-finish-booking', toGuest.confirmed(row, link), confirmed],
    ['07-guest-hold-reminder', toGuest.holdReminder(row, link), confirmed],
    ['08-guest-almost-booked', toGuest.almostBooked(row, 500, link), confirmed],
    ['09-guest-youre-coming', toGuest.coming(s, link), { ...confirmed, stage: 'deposit_paid' }],
    ['10-guest-balance-reminder', toGuest.balanceDue(row, 690, '2026-12-14', link), { ...confirmed, stage: 'deposit_paid' }],
    ['11-guest-declined', toGuest.declined(s, link), { ...base, stage: 'not_coming', closedAs: 'declined' }],
    ['12-guest-cancelled', toGuest.cancelled(s, link), { ...base, stage: 'not_coming', closedAs: 'cancelled' }],
    ['13-team-new-request', toTeam.newRequest('Maya + 1', 'Maya Rivers', s, 'Glass house 1', 15, 'Instagram (they said)', admin), base],
    ['14-team-new-request-no-whatsapp', toTeam.newRequest('Maya + 1', 'Maya Rivers', s, 'Glass house 1', 15, 'Instagram (they said)', admin), { ...base, noWhatsapp: true }],
    ['15-team-wants-changes', toTeam.wantsChanges('Maya', 'other dates: 16–31 Dec', admin), base],
    ['16-team-says-paid', toTeam.paid('Maya', '$500', admin), confirmed],
    ['17-team-wise-received', toTeam.wiseReceived('Maya Rivers + 1', '$500', 'PROTO-4752', admin), confirmed],
    ['18-team-cancelled', toTeam.cancelled('Maya', s, admin), { ...base, stage: 'not_coming', closedAs: 'cancelled' }],
    ['19-team-hold-ran-out', toTeamDaily.holdEnded('Maya Rivers + 1', admin), { ...base, stage: 'talking' }],
    ['20-team-morning-summary', toTeamDaily.morning(['2 applied', '1 payments to check', '3 ready to arrive'], 'https://myconet-protopia.protopiaregenhood.workers.dev/admin/people'), base],
  ]
  const index: string[] = []
  for (const [name, email, f] of all) {
    const msg = typeof email === 'function' ? email(f) : email
    const r = renderEmail(msg, PORTAL, SITE)
    fs.writeFileSync(path.join(out, `${name}.html`), r.html)
    fs.writeFileSync(path.join(out, `${name}.txt`), `Subject: ${r.subject}\n\n${r.text}\n`)
    index.push(`${name}\t${r.subject}`)
  }
  fs.writeFileSync(path.join(out, 'subjects.tsv'), index.join('\n') + '\n')
  console.log(index.join('\n'))
}
main()
