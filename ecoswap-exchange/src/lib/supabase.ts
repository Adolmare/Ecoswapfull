import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://bxkygxuonqxnvyclvast.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''

if (!supabaseAnonKey) {
  throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY no está configurada en .env')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)