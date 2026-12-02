import { createClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const adminId = import.meta.env.VITE_ADMIN_USER_ID
export const supabase = url && key ? createClient(url, key, { auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }) : null
export function requireClient() { if (!supabase) throw new Error('Supabase no configurado'); return supabase }
