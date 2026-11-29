// TEMPORARY preview with fake data for PR screenshots. Delete before committing.
import { WorkTrade, type WorkTradeRow } from '@/modules/m20-stays/admin/WorkTrade'
import { BookingsHead } from '@/modules/m20-stays/admin/StaysAdminPage'
import { OldWorkTrade } from './Old'
import '@/modules/m20-stays/stays-admin.css'
const R = (id: string, name: string, hours: number, when: WorkTradeRow['when'], room: string, dates: string, stage: string, skills: string[] = [], role: string | null = null): WorkTradeRow =>
  ({ stayId: id, name, ref: 'PROTO-' + id, room, dates, option: hours >= 20 ? 'Volunteer' : 'Guest', hours, skills, role, stage, when })
const rows = [R('0001', 'Test Guest', 25, 'here', 'Private room 3', '9 Nov – 30 Nov', 'Staying', ['Garden'], 'Garden'), R('0002', 'Demo Person', 25, 'here', 'Private room 3', '9 Nov – 9 Dec', 'Staying', ['Kitchen']),
  R('0003', 'Sample Visitor', 10, 'coming', 'Glass house 1', '14 Dec – 21 Dec', 'Approved', ['Building']), R('0004', 'Example Traveller', 15, 'asking', 'Female dorm bed 2', '5 Jan – 5 Feb', 'Applied')]
const others = [{ stayId: 'x1', label: 'Fake Stayer · 2 Nov – 8 Dec' }, { stayId: 'x2', label: 'Mock Person · 10 Nov – 10 Dec' }]
export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { v } = await searchParams
  return (
    <div className="v4-page sty">
      <BookingsHead on="work-trade" counts={{ arrivals: 7, 'work-trade': 4 }} />
      {v === 'before' ? <OldWorkTrade rows={rows.slice(0, 3)} canSet /> : <WorkTrade rows={rows} others={others} canSet canSetHours />}
    </div>
  )
}
