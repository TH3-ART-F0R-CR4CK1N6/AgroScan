/**
 * Análisis de color de una fotografía, en el propio dispositivo.
 * Sin IA, sin modelos y sin servicios externos: sólo conteo de píxeles
 * agrupados por tono y una traducción a los síntomas del catálogo.
 *
 * Limitación honesta: mide COLOR y algunas formas (puntos, bordes secos).
 * No identifica especies ni patógenos; por eso siempre propone síntomas
 * que la persona confirma antes de diagnosticar.
 */

const C = { GREEN: 0, YELLOW: 1, BROWN: 2, ORANGE: 3, PALE: 4, GRAY: 5, DARK: 6, OTHER: 7 }

/** Clasifica un píxel en un grupo de color. */
function codeFor(r, g, b) {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const v = max
  const d = max - min
  const s = max === 0 ? 0 : d / max

  if (v < 0.17) return C.DARK

  let hue = 0
  if (d > 0) {
    if (max === rn) hue = 60 * (((gn - bn) / d) % 6)
    else if (max === gn) hue = 60 * ((bn - rn) / d + 2)
    else hue = 60 * ((rn - gn) / d + 4)
  }
  if (hue < 0) hue += 360

  // Blancos, grises y pálidos: polvo, moho, reflejos
  if (v > 0.74 && s < 0.14) return C.PALE
  if (s < 0.17 && v > 0.32) return C.GRAY

  // Verdes
  if (hue >= 78 && hue < 175) return s > 0.15 ? C.GREEN : C.GRAY

  // Amarillos (clorosis, manchas amarillas)
  if (hue >= 42 && hue < 78) {
    if (v >= 0.5 && s >= 0.2) return C.YELLOW
    if (v >= 0.22) return C.BROWN
    return C.DARK
  }

  // Naranjas / herrumbre (roya)
  if (hue >= 22 && hue < 42) {
    if (v >= 0.5 && s >= 0.42) return C.ORANGE
    if (v >= 0.2) return C.BROWN
    return C.DARK
  }

  // Pardos y rojizos secos
  if ((hue >= 8 && hue < 22) || hue >= 330) {
    if (v >= 0.5 && s >= 0.55) return C.ORANGE
    if (v >= 0.2) return C.BROWN
    return C.DARK
  }

  // Azules (cielo), morados y resto de fondo
  return C.OTHER
}

const isLeaf = (c) => c === C.GREEN || c === C.YELLOW || c === C.BROWN || c === C.ORANGE || c === C.GRAY

/**
 * Analiza los píxeles (RGBA) de una imagen ya reducida.
 * Devuelve proporciones medidas sobre el tejido vegetal detectado.
 */
export function analyzePixels(data, w, h) {
  const n = w * h
  const codes = new Uint8Array(n)
  const counts = [0, 0, 0, 0, 0, 0, 0, 0]

  for (let i = 0; i < n; i++) {
    const idx = i * 4
    const c = codeFor(data[idx], data[idx + 1], data[idx + 2])
    codes[i] = c
    counts[c]++
  }

  const foliage = counts[C.GREEN] + counts[C.YELLOW] + counts[C.BROWN] + counts[C.ORANGE] + counts[C.GRAY]
  const denom = Math.max(1, foliage)

  const band = Math.max(2, Math.round(Math.min(w, h) * 0.14))
  let darkSpot = 0
  let paleSpot = 0
  let borderTotal = 0
  let borderBrown = 0
  let innerTotal = 0
  let innerBrown = 0

  for (let y = 1; y < h - 1; y++) {
    const bandY = y < band || y >= h - band
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const c = codes[i]

      // Puntos oscuros o claros sólo cuentan si están rodeados de tejido
      // vegetal (así el fondo de tierra o el cielo no ensucian la medida).
      if (c === C.DARK || c === C.PALE) {
        let around = 0
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue
            if (isLeaf(codes[(y + dy) * w + (x + dx)])) around++
          }
        }
        if (around >= 5) {
          if (c === C.DARK) darkSpot++
          else paleSpot++
        }
      }

      const left = isLeaf(c)
      if (!left) continue
      const isBrown = c === C.BROWN || c === C.ORANGE
      const bandX = x < band || x >= w - band
      if (bandY || bandX) {
        borderTotal++
        if (isBrown) borderBrown++
      } else {
        innerTotal++
        if (isBrown) innerBrown++
      }
    }
  }

  return {
    coverage: foliage / n,
    yellow: counts[C.YELLOW] / denom,
    brown: counts[C.BROWN] / denom,
    orange: counts[C.ORANGE] / denom,
    pale: counts[C.PALE] / denom,
    gray: counts[C.GRAY] / denom,
    darkSpot: darkSpot / denom,
    paleSpot: paleSpot / denom,
    borderBrown: borderTotal ? borderBrown / borderTotal : 0,
    innerBrown: innerTotal ? innerBrown / innerTotal : 0
  }
}

export const STRENGTH_LABEL = { 3: 'muy evidente', 2: 'evidente', 1: 'leve' }

/**
 * Traduce las medidas de color a síntomas del catálogo, limitándose a los
 * síntomas posibles para la parte de la planta que se está revisando.
 */
export function suggestSymptoms(metrics, { part, allowed = [] } = {}) {
  const ok = new Set(allowed)
  const m = metrics || {}
  const found = new Map()
  const pct = (v) => `${Math.round((v || 0) * 100)}%`

  const add = (ids, strength, evidence) => {
    const valid = ids.filter((id) => ok.has(id))
    if (!valid.length) return
    for (const id of valid) {
      const prev = found.get(id)
      if (!prev || prev.strength < strength) {
        found.set(id, { id, strength, evidence, fromCamera: true })
      }
    }
  }

  const yellow = m.yellow || 0
  if (yellow >= 0.55) add(['hojas_amarillas'], 3, `${pct(yellow)} de la superficie es amarilla o pálida`)
  else if (yellow >= 0.2) add(['manchas_amarillas'], 2, `Zonas amarillas en ${pct(yellow)} de la superficie`)

  const brown = m.innerBrown || 0
  if (brown >= 0.3) add(['manchas_marrones', 'lesiones_tallo', 'frutos_manchas'], 3, `Tejido pardo en ${pct(brown)} del centro de la foto`)
  else if (brown >= 0.14) add(['manchas_marrones', 'lesiones_tallo', 'frutos_manchas'], 2, `Tejido pardo en ${pct(brown)} del centro de la foto`)

  if ((m.orange || 0) >= 0.05) add(['moho_anaranjado', 'pustulas_marrones'], 2, `Color herrumbre en ${pct(m.orange)} de la superficie`)

  const pale = Math.max(m.paleSpot || 0, (m.pale || 0) * 0.8)
  if (pale >= 0.06) add(['polvo_blanco'], 2, `Áreas claras o blanquecinas: ${pct(pale)}`)

  if ((m.darkSpot || 0) >= 0.012) add(['puntos_negros', 'tallo_negro', 'frutos_negros'], 2, `Puntos oscuros agrupados: ${((m.darkSpot || 0) * 100).toFixed(1)}%`)

  if ((m.borderBrown || 0) >= 0.32 && (m.borderBrown || 0) > (m.innerBrown || 0) * 1.5) {
    add(['bordes_secados'], 2, `Borde seco en ${pct(m.borderBrown)} frente a ${pct(m.innerBrown)} del centro`)
  }

  if ((m.gray || 0) >= 0.14) add(['moho_gris_reves', 'polvo_blanco'], 1, `Tono grisáceo en ${pct(m.gray)} de la superficie`)

  if (part === 'raices' && ((m.innerBrown || 0) >= 0.2 || (m.darkSpot || 0) >= 0.02)) {
    add(['raices_podridas'], 1, 'Raíces oscuras o pardas en la foto')
  }

  return [...found.values()].sort((a, b) => b.strength - a.strength)
}

/** Resume las medidas en una línea legible. */
export function metricsLine(m) {
  if (!m) return ''
  const pct = (v) => `${Math.round((v || 0) * 100)}%`
  return `Amarillo ${pct(m.yellow)} · Pardo ${pct(m.innerBrown)} · Herrumbre ${pct(m.orange)} · Claro ${pct(m.pale)} · Oscuro ${((m.darkSpot || 0) * 100).toFixed(1)}%`
}

/** Recorta el centro del fotograma, que es lo que el usuario encuadra. */
export function drawFrame(video, { crop = 0.88, maxSide = 720 } = {}) {
  const vw = video.videoWidth
  const vh = video.videoHeight
  if (!vw || !vh) return null
  const cw = Math.round(vw * crop)
  const ch = Math.round(vh * crop)
  const sx = Math.round((vw - cw) / 2)
  const sy = Math.round((vh - ch) / 2)

  const frame = document.createElement('canvas')
  const scale = Math.min(1, maxSide / Math.max(cw, ch))
  frame.width = Math.max(1, Math.round(cw * scale))
  frame.height = Math.max(1, Math.round(ch * scale))
  frame.getContext('2d').drawImage(video, sx, sy, cw, ch, 0, 0, frame.width, frame.height)

  const small = document.createElement('canvas')
  const aw = 300
  small.width = aw
  small.height = Math.max(1, Math.round(ch * (aw / cw)))
  const actx = small.getContext('2d', { willReadFrequently: true })
  actx.drawImage(video, sx, sy, cw, ch, 0, 0, small.width, small.height)
  const metrics = analyzePixels(actx.getImageData(0, 0, small.width, small.height).data, small.width, small.height)

  const thumb = document.createElement('canvas')
  const ts = Math.min(1, 200 / Math.max(frame.width, frame.height))
  thumb.width = Math.max(1, Math.round(frame.width * ts))
  thumb.height = Math.max(1, Math.round(frame.height * ts))
  thumb.getContext('2d').drawImage(frame, 0, 0, thumb.width, thumb.height)

  return {
    photo: frame.toDataURL('image/jpeg', 0.72),
    thumb: thumb.toDataURL('image/jpeg', 0.5),
    metrics
  }
}
