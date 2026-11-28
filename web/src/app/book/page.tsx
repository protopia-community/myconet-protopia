import { notFound } from 'next/navigation'
import { createClient } from '@/core/lib/supabase/server'
import { BookFlow } from '@/modules/m20-stays/book/BookFlow'
import { loadBook } from '@/modules/m20-stays/book/book-server'
import { STAY_SETTINGS, STAYS_ON } from '@/modules/m20-stays/lib/config'

export const metadata = { title: 'Book a stay' }

/**
 * Booking a stay (M20, "stayRequests"): the public booking link, no account needed (?via=instagram, ?via=member:sonia,
 * ?room=<id>&from=YYYY-MM-DD&to=YYYY-MM-DD), and Plan a stay for someone signed in, which skips what's known.
 */
export default async function BookPage({ searchParams }: { searchParams: Promise<{ via?: string; room?: string; from?: string; to?: string }> }) {
  if (!STAYS_ON) notFound()
  const q = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const data = await loadBook(supabase, user?.id ?? null, user?.email ?? null, q)
  return <BookFlow data={data} siteKey={user ? '' : STAY_SETTINGS?.turnstileSiteKey ?? ''} />
}
