import { createClient } from '@supabase/supabase-js'

/**
 * Service-role Supabase client for server routes that run WITHOUT a user
 * session — specifically the Fireflies webhook, which writes transcript rows.
 *
 * NEVER import this into a client component. `SUPABASE_SERVICE_ROLE_KEY` is a
 * Cloudflare Worker secret (`wrangler secret put SUPABASE_SERVICE_ROLE_KEY`),
 * mirrored in `web/.dev.vars` for local dev. It bypasses RLS, so only touch
 * the tables these routes own.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Supabase service client not configured (url / SUPABASE_SERVICE_ROLE_KEY)')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}
