import { db } from './lib/db'
import {
  builtinCrops,
  builtinPests,
  builtinSymptoms,
  setLibraryData
} from './diagnose'

// Colecciones donde vive lo que se agrega o cambia desde el panel.
export const PEST_COLLECTION = 'library_pests'
export const SYMPTOM_COLLECTION = 'library_symptoms'

const TYPES = ['plaga', 'enfermedad', 'deficiencia']
const SEVERITIES = ['alta', 'media', 'baja']

const text = (v) => (typeof v === 'string' ? v.trim() : '')
const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()) : [])

/** Una ficha guardada (o del catálogo base) con la forma que espera la app. */
export function normalizePest(row) {
  const treatment = row.treatment || {}
  return {
    id: row.id,
    name: text(row.name) || 'Ficha sin nombre',
    sci: text(row.sci),
    type: TYPES.includes(row.type) ? row.type : 'plaga',
    severity: SEVERITIES.includes(row.severity) ? row.severity : 'media',
    crops: list(row.crops),
    parts: list(row.parts),
    symptoms: list(row.symptoms),
    summary: text(row.summary),
    signs: list(row.signs),
    treatment: {
      biologico: list(treatment.biologico),
      natural: list(treatment.natural),
      quimico: list(treatment.quimico)
    },
    prevention: list(row.prevention),
    image: text(row.image) || null,
    credit: text(row.credit) || null
  }
}

/**
 * Combina el catálogo base con las fichas del panel:
 * una ficha con el mismo id reemplaza a la base, `hidden` la oculta
 * y un id nuevo se agrega al final del catálogo.
 */
export function mergeLibrary({ pestRows = [], symptomRows = [] } = {}) {
  const builtinPestIds = new Set(builtinPests.map((p) => p.id))
  const pestMap = new Map(builtinPests.map((p) => [p.id, { ...p, builtin: true }]))

  for (const row of pestRows) {
    if (!row || !row.id) continue
    if (row.hidden) {
      pestMap.delete(row.id)
      continue
    }
    // Una fila que solo marca "oculto/no oculto" no trae datos: se ignora.
    if (!text(row.name)) continue
    pestMap.set(row.id, { ...normalizePest(row), builtin: builtinPestIds.has(row.id) })
  }

  const builtinSymptomIds = new Set(builtinSymptoms.map((s) => s.id))
  const symptomMap = new Map(builtinSymptoms.map((s) => [s.id, { ...s, builtin: true }]))

  for (const row of symptomRows) {
    if (!row || !row.id) continue
    if (row.hidden) {
      symptomMap.delete(row.id)
      continue
    }
    if (!text(row.label)) continue
    symptomMap.set(row.id, {
      id: row.id,
      label: text(row.label),
      parts: list(row.parts),
      builtin: builtinSymptomIds.has(row.id)
    })
  }

  return {
    crops: builtinCrops,
    pests: [...pestMap.values()],
    symptoms: [...symptomMap.values()]
  }
}

/** Lee el catálogo guardado y lo deja activo para toda la app. */
export async function loadLibrary() {
  let pestRows = []
  let symptomRows = []
  try {
    const [pests, symptoms] = await Promise.all([
      db.selectShared(PEST_COLLECTION),
      db.selectShared(SYMPTOM_COLLECTION)
    ])
    pestRows = Array.isArray(pests) ? pests : []
    symptomRows = Array.isArray(symptoms) ? symptoms : []
  } catch {
    // Sin conexión: se usa el catálogo base, la app sigue funcionando.
  }
  const merged = mergeLibrary({ pestRows, symptomRows })
  setLibraryData(merged)
  return { ...merged, pestRows, symptomRows }
}



export async function savePest(id, data) {
  await db.upsertShared(PEST_COLLECTION, data, id)
}

export async function saveSymptom(id, data) {
  await db.upsertShared(SYMPTOM_COLLECTION, data, id)
}

/** Oculta o vuelve a mostrar una ficha (reversible, funciona desde cualquier dispositivo). */
export async function setPestHidden(id, hidden) {
  await db.upsertShared(PEST_COLLECTION, { hidden: !!hidden }, id)
}

export async function setSymptomHidden(id, hidden) {
  await db.upsertShared(SYMPTOM_COLLECTION, { hidden: !!hidden }, id)
}
