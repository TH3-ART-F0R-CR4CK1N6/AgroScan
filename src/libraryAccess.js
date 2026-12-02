import { supabase, adminId } from './lib/supabase'
export async function checkAdmin(username, password) {
  if (!supabase || !adminId) return { ok: false, said: 'Configura Supabase antes de ingresar.' }
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email: username.trim(), password })
    if (error || data.user?.id !== adminId) {
      if (!error) await supabase.auth.signOut({ scope: 'local' })
      return { ok: false, said: 'Correo o contraseña incorrectos, o acceso no autorizado.' }
    }
    return { ok: true, username: data.user.email }
  } catch { return { ok: false, said: 'No se pudo iniciar sesión. Revisa tu conexión.' } }
}
export async function closeAdminSession() { if (supabase) { const { error } = await supabase.auth.signOut({ scope: 'local' }); if (error) throw error } }
