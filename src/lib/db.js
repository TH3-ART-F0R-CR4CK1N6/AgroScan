import { requireClient } from './supabase'
const allowed = new Set(['library_pests', 'library_symptoms'])
function table(name) { if (!allowed.has(name)) throw new Error('Colección inválida'); return requireClient().from(name) }
export const db = {
  async selectShared(name) {
    const rows = []
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await table(name).select('id,data').order('id').range(offset, offset + 499)
      if (error) throw error
      rows.push(...data.map(row => ({ ...row.data, id: row.id })))
      if (data.length < 500) return rows
    }
  },
  async upsertShared(name, data, id) {
    const { error } = await requireClient().rpc('save_library_entry', { collection_name: name, entry_id: id, patch: data })
    if (error) throw error
  }
}
