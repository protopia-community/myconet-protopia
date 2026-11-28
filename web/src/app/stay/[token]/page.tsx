import { notFound } from 'next/navigation'
import { createClient } from '@/core/lib/supabase/server'
import { createServiceClient } from '@/core/lib/supabase/service'
import { loadBook } from '@/modules/m20-stays/book/book-server'
import { finishExtras, openPrivate } from '@/modules/m20-stays/book/private-server'
import { PrivateStay } from '@/modules/m20-stays/book/PrivateStay'
import { LostLink } from '@/modules/m20-stays/book/LostLink'
import { STAYS_ON } from '@/modules/m20-stays/lib/config'

export const metadata = { title: 'Your stay', robots: { index: false, follow: false }, referrer: 'no-referrer' as const }
export const dynamic = 'force-dynamic'

/** A stay's private link: no account needed. Anyone holding the link can open it, so it shows only what they entered */
export default async function PrivateStayPage({ params }: { params: Promise<{ token: string }> }) {
  if (!STAYS_ON) notFound()
  const { token } = await params
  const service = createServiceClient()
  const v = await openPrivate(service, token)
  if (!v) return <LostLink gone />
  const [book, x] = await Promise.all([loadBook(await createClient(), null, null, {}), finishExtras(service, v)])
  return <PrivateStay v={v} token={token} book={book} x={x} />
}
