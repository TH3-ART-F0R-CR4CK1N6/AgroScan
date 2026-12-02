const KEY = 'agroscan_historial_v1'

export function getHistory() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function addHistory(record) {
  const list = getHistory()
  const entry = { ...record, id: record.id || `h_${Date.now()}`, createdAt: record.createdAt || Date.now() }
  let next = [entry, ...list].slice(0, 60)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Sin espacio para las miniaturas: guardamos las consultas sin foto.
    next = next.map((h) => (h.thumb ? { ...h, thumb: null } : h))
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* almacenamiento bloqueado */
    }
  }
  return next
}

export function removeHistory(id) {
  const next = getHistory().filter((h) => h.id !== id)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* noop */
  }
  return next
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* noop */
  }
  return []
}

export function formatDate(ts) {
  try {
    return new Date(ts).toLocaleString('es', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return ''
  }
}
