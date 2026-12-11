import { NextResponse } from 'next/server'
import { fetchMedia, WhatsAppError } from '@/modules/whatsapp/api'
import { whatsappAdmin } from '@/modules/whatsapp/gate'

/**
 * GET /api/admin/whatsapp/media/<message id>: the voice note, photo, video, sticker or file a WhatsApp message carried
 * (admins only), so Admin › WhatsApp can play or show it.
 *
 * The webhook stores only WhatsApp's media id. The file comes from the website (GET /api/public/whatsapp/media/<id>,
 * through Lovable's WhatsApp connection) and is kept in the private Storage bucket `whatsapp-media` once fetched, if
 * that bucket exists, because WhatsApp deletes media after about 30 days.
 */

const BUCKET = 'whatsapp-media'

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const gate = await whatsappAdmin()
  if (gate instanceof NextResponse) return gate
  const { db } = gate

  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return fail('No such message.', 404)

  const { data: row } = await db.from('whatsapp_messages').select('message_type, media_id, media_mime_type, raw').eq('id', id).maybeSingle()
  if (!row) return fail('No such message.', 404)

  const type: string = row.message_type ?? ''
  const mediaId: string | undefined = row.media_id ?? row.raw?.[type]?.id
  if (!mediaId) return fail('This message has no media.', 404)

  const headers = (mime: string) => ({ 'Content-Type': mime || 'application/octet-stream', 'Cache-Control': 'private, max-age=86400' })

  // Kept already?
  const kept = await db.storage.from(BUCKET).download(id).catch(() => null)
  if (kept?.data) return new NextResponse(kept.data, { headers: headers(kept.data.type || row.media_mime_type) })

  try {
    const { bytes, mime: got } = await fetchMedia(mediaId)
    const mime = row.media_mime_type || got
    // Keep it, if the bucket exists; playing it doesn't depend on that
    await db.storage.from(BUCKET).upload(id, bytes, { contentType: mime, upsert: true }).catch(() => null)
    return new NextResponse(bytes, { headers: headers(mime) })
  } catch (e) {
    return fail(e instanceof Error ? e.message : 'Could not fetch the file.', e instanceof WhatsAppError ? e.status : 502)
  }
}
