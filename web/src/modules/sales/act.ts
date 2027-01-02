'use client'
import { useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/core/lib/supabase/client'

/** Saves through the database's own rules (sales_act); the words of an error are for people */
export function useSales() {
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const act = async (p: Record<string, unknown>) => {
    setBusy(true); setError('')
    const { error: e } = await (createClient() as unknown as SupabaseClient).rpc('sales_act', { p })
    setBusy(false)
    if (e) setError(e.code === 'P0001' || e.code === '42501' ? e.message : 'Something in there isn’t right. Check it and try again.')
    return !e
  }
  return { act, busy, error, setError }
}
