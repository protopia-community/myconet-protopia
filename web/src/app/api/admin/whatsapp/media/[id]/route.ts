import { NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createServiceClient } from '@/core/lib/supabase/service'
import { moduleOn } from '@/core/lib/modules'
import { adminUser } from '@/modules/whatsapp/messages'

/**
 * GET /api/admin/whatsapp/media/<message id>: the voice note, photo, video, sticker or file a WhatsApp message carried
 * (admins only), so Admin › WhatsApp can play or show it.
 *
 * The webhook stores only WhatsApp's media id. The file is kept in the private Storage bucket `whatsapp-media` once
 * it has been fetched (if that bucket exists), because WhatsApp deletes media after about 30 days. Otherwise it is
 * fetched from WhatsApp's Cloud API with WHATSAPP_ACCESS_TOKEN (the same token the main website's webhook uses).
 */

const BUCKET = 'whatsapp-media'
const GRAPH = `https://graph.facebook.com/${process.env.WHATSAPP_GRAPH_VERSION || 'v21.0'}`

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!moduleOn('whatsapp')) return fail('Not found', 404)
  const who = await adminUser()
  if (who === 'signed-out') return fail('Sign in first.', 401)
  if (!who) return fail('Only admins read WhatsApp messages.', 403)

  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) return fail('No such message.', 404)

  // The table isn't in the generated types
  const db = createServiceClient() as unknown as SupabaseClient
  const { data: row } = await db.from('whatsapp_messages').select('message_type, media_id, media_mime_type, raw').eq('id', id).maybeSingle()
  if (!row) return fail('No such message.', 404)

  const type: string = row.message_type ?? ''
  const mediaId: string | undefined = row.media_id ?? row.raw?.[type]?.id
  if (!mediaId) return fail('This message has no media.', 404)

  const headers = (mime: string) => ({ 'Content-Type': mime || 'application/octet-stream', 'Cache-Control': 'private, max-age=86400' })

  // Kept already?
  const kept = await db.storage.from(BUCKET).download(id).catch(() => null)
  if (kept?.data) return new NextResponse(kept.data, { headers: headers(kept.data.type || row.media_mime_type) })

  const token = process.env.WHATSAPP_ACCESS_TOKEN
  if (!token) return fail('Set WHATSAPP_ACCESS_TOKEN to play WhatsApp media.', 503)
  const auth = { Authorization: `Bearer ${token}` }

  const meta = await fetch(`${GRAPH}/${encodeURIComponent(mediaId)}`, { headers: auth, cache: 'no-store' })
  if (!meta.ok) return fail(meta.status === 404 ? 'WhatsApp no longer has this file (media is kept about 30 days).' : `WhatsApp refused the media (${meta.status}).`, 502)
  const { url, mime_type } = await meta.json() as { url?: string; mime_type?: string }
  if (!url) return fail('WhatsApp gave no link for this file.', 502)

  const file = await fetch(url, { headers: auth, cache: 'no-store' })
  if (!file.ok) return fail(`Could not download the file from WhatsApp (${file.status}).`, 502)
  const mime = mime_type || row.media_mime_type || file.headers.get('content-type') || ''
  const bytes = await file.arrayBuffer()

  // Keep it, if the bucket exists; playing it doesn't depend on that
  await db.storage.from(BUCKET).upload(id, bytes, { contentType: mime, upsert: true }).catch(() => null)

  return new NextResponse(bytes, { headers: headers(mime) })
}
