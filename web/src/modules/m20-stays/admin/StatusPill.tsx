import { STATUS_LABEL, type Status } from '../lib/stages'
import '../contacts.css'

/** Pastel status pills (Miro's CRM list): lead and applied (blue), in review (yellow), booked (green), arriving and
 *  staying (violet), departed (grey), declined and cancelled (red) */
const TONE: Record<Status, string> = {
  lead: 'lead', new: 'new', talking: 'talk', call_booked: 'talk', waiting_list: 'wait', confirmed: 'book', deposit_paid: 'book',
  fully_paid: 'book', arriving: 'here', on_site: 'here', left: 'over', not_coming: 'no', declined: 'no',
}

export function StatusPill({ status, missing }: { status: Status | null; missing?: string[] }) {
  return (
    <>
      <span className={`ct-st ct-st--${status ? TONE[status] : 'none'}`}>{status ? STATUS_LABEL[status] : 'No stay'}</span>
      {!!missing?.length && <span className="ct-st ct-st--miss" title={`Missing before arrival: ${missing.join(', ')}`}>Missing items</span>}
    </>
  )
}
