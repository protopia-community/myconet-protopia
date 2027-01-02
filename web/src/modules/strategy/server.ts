import type { SupabaseClient } from '@supabase/supabase-js'

export type StrategyKey = 'sales' | 'marketing'
export interface Strategy { id: number; summary: string | null; body: string; saved_at: string; by: string | null }

/** The newest text and up to 20 before it. Null when it can't be read; no texts yet is an empty list */
export async function loadStrategy(db: unknown, key: StrategyKey, most = 20): Promise<Strategy[] | null> {
  const { data, error } = await (db as SupabaseClient).from('strategy_texts').select('id, summary, body, saved_at, by:user_profiles(first_name)').eq('key', key).order('id', { ascending: false }).limit(most)
  if (error) return null
  return (data as unknown as (Omit<Strategy, 'by'> & { by: { first_name: string | null } | null })[]).map(r => ({ ...r, by: r.by?.first_name ?? null }))
}
