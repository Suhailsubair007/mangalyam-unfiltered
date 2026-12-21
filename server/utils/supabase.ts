import { createClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'
import type { Database } from '../types/database.types'

/** Supabase client for server routes. The browser never talks to Supabase directly. */
export function useSupabase(event: H3Event) {
  const { supabaseUrl, supabasePublishableKey } = useRuntimeConfig(event)
  if (!supabaseUrl || !supabasePublishableKey) {
    console.error('Set NUXT_SUPABASE_URL and NUXT_SUPABASE_PUBLISHABLE_KEY (see .env.example).')
    throw createError({ statusCode: 503, statusMessage: 'Booking is not configured' })
  }
  return createClient<Database>(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
