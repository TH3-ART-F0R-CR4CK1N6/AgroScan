import cropsData from './data/crops.json'
import symptomsData from './data/symptoms.json'
import pestsData from './data/pests.json'

// Catálogo base (el que viene incluido en la app).
export const builtinCrops = cropsData
export const builtinSymptoms = symptomsData
export const builtinPests = pestsData

// Catálogo activo: base + las fichas y síntomas creados o editados
// desde el panel de administración. Se reemplaza con setLibraryData()
// cuando la app carga el catálogo guardado en el servidor.
export let crops = cropsData
export let symptoms = symptomsData
export let pests = pestsData

let symptomMap = {}
let cropMap = {}
let pestMap = {}

function rebuildMaps() {
  symptomMap = Object.fromEntries(symptoms.map((s) => [s.id, s]))
  cropMap = Object.fromEntries(crops.map((c) => [c.id, c]))
  pestMap = Object.fromEntries(pests.map((p) => [p.id, p]))
}
rebuildMaps()

export function setLibraryData(next = {}) {
  if (Array.isArray(next.crops)) crops = next.crops
  if (Array.isArray(next.symptoms)) symptoms = next.symptoms
  if (Array.isArray(next.pests)) pests = next.pests
  rebuildMaps()
}

export const PARTS = [
  { id: 'hojas', name: 'Hojas', emoji: '🍃', desc: 'Manchas, color, caída' },
  { id: 'tallo', name: 'Tallo', emoji: '🌿', desc: 'Lesiones, pudrición' },
  { id: 'raices', name: 'Raíces', emoji: '🌱', desc: 'Agallas, pudrición' },
  { id: 'frutos', name: 'Frutos', emoji: '🍅', desc: 'Manchas, perforaciones' }
]

export const TYPES = [
  { id: 'plaga', name: 'Plaga', tone: 'amber' },
  { id: 'enfermedad', name: 'Enfermedad', tone: 'rose' },
  { id: 'deficiencia', name: 'Nutricional', tone: 'sky' }
]

export const symptomLabel = (id) => symptomMap[id]?.label ?? id
export const cropName = (id) => cropMap[id]?.name ?? id
export const cropEmoji = (id) => cropMap[id]?.emoji ?? '🌾'
export const getPest = (id) => pestMap[id] ?? null
export const partName = (id) => PARTS.find((p) => p.id === id)?.name ?? id
export const typeName = (id) => TYPES.find((t) => t.id === id)?.name ?? id

export function symptomsForPart(part) {
  return symptoms.filter((s) => s.parts.includes(part))
}

export function poolFor(cropId, part) {
  return pests.filter((p) => p.crops.includes(cropId) && p.parts.includes(part))
}

/** Preguntas de afinación: síntomas aún no elegidos que aparecen en varias hipótesis. */
export function refinementQuestions(cropId, part, selected = []) {
  const counts = new Map()
  for (const pest of poolFor(cropId, part)) {
    for (const s of pest.symptoms) {
      if (selected.includes(s)) continue
      counts.set(s, (counts.get(s) || 0) + 1)
    }
  }
  return [...counts.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id]) => ({ id, label: symptomLabel(id) }))
}

/**
 * Motor de reglas: puntúa plagas/enfermedades candidatas comparando
 * los síntomas observados con los síntomas característicos de cada ficha.
 * No hay IA ni servicios externos: todo se calcula en el dispositivo.
 */
export function diagnose({ cropId, part, symptomIds = [] }) {
  const selected = [...new Set(symptomIds)]
  const pool = poolFor(cropId, part)
  const scored = []

  for (const pest of pool) {
    const matched = pest.symptoms.filter((s) => selected.includes(s))
    if (!matched.length) continue
    const precision = matched.length / selected.length
    const recall = matched.length / pest.symptoms.length
    const score = Math.min(0.98, 0.72 * precision + 0.28 * recall)
    scored.push({ pest, score, confidence: Math.round(score * 100), matched })
  }

  scored.sort((a, b) => b.score - a.score)
  const top = scored[0]
  const second = scored[1]

  let level = 'baja'
  if (top) {
    if (top.confidence >= 70 && (!second || top.confidence - second.confidence >= 12)) level = 'alta'
    else if (top.confidence >= 48) level = 'media'
  }

  const results = scored.filter((r) => r.confidence >= 30).slice(0, 4)
  return { results, level, poolSize: pool.length }
}

const norm = (str = '') =>
  str
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

export function searchPests(query = '', { crop = 'todos', type = 'todos' } = {}) {
  const q = norm(query).trim()
  const terms = q.split(/\s+/).filter(Boolean)
  return pests.filter((pest) => {
    if (type !== 'todos' && pest.type !== type) return false
    if (crop !== 'todos' && !pest.crops.includes(crop)) return false
    if (!terms.length) return true
    const haystack = norm(
      [
        pest.name,
        pest.sci,
        pest.summary,
        ...pest.crops.map(cropName),
        ...pest.symptoms.map(symptomLabel),
        ...pest.signs
      ].join(' ')
    )
    return terms.every((t) => haystack.includes(t))
  })
}

export const slugify = (value = '') =>
  value
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
