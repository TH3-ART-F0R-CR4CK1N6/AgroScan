import { useMemo, useState } from 'react'
import { AlertTriangle, Check, Save, X } from 'lucide-react'
import { PARTS, TYPES } from '../diagnose'

const toLines = (value) =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

const SEVERITIES = [
  { id: 'alta', name: 'Impacto alto' },
  { id: 'media', name: 'Medio' },
  { id: 'baja', name: 'Bajo' }
]

function Field({ label, hint, children, wide = false }) {
  return (
    <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#7A8A7D]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[10.5px] leading-snug text-[#A7B3A9]">{hint}</span>}
    </label>
  )
}

function Chips({ options, value, onToggle }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const on = value.includes(opt.id)
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onToggle(opt.id)}
            className={`chip inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[12px] font-medium ${
              on
                ? 'border-[#14432A] bg-[#14432A] text-white'
                : 'border-[#15301F]/10 bg-white text-[#26402F] hover:border-[#14432A]/40 hover:bg-[#F4F8EC]'
            }`}
          >
            {on && <Check size={12} strokeWidth={3} />}
            {opt.emoji ? <span>{opt.emoji}</span> : null}
            {opt.label || opt.name}
          </button>
        )
      })}
    </div>
  )
}

export default function PestEditorForm({ initial, crops, symptoms, saving, onCancel, onSave }) {
  const [form, setForm] = useState(() => ({
    name: initial.name || '',
    sci: initial.sci || '',
    type: initial.type || 'plaga',
    severity: initial.severity || 'media',
    summary: initial.summary || '',
    image: initial.image || '',
    credit: initial.credit || '',
    crops: initial.crops || [],
    parts: initial.parts?.length ? initial.parts : ['hojas'],
    symptoms: initial.symptoms || [],
    signs: (initial.signs || []).join('\n'),
    biologico: (initial.treatment?.biologico || []).join('\n'),
    natural: (initial.treatment?.natural || []).join('\n'),
    quimico: (initial.treatment?.quimico || []).join('\n'),
    prevention: (initial.prevention || []).join('\n')
  }))

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))
  const toggle = (key, id) =>
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(id) ? prev[key].filter((x) => x !== id) : [...prev[key], id]
    }))

  const availableSymptoms = useMemo(() => {
    const relevant = symptoms.filter((s) => s.parts.some((p) => form.parts.includes(p)))
    // Los síntomas ya marcados siempre se muestran, aunque se cambie la parte.
    const extra = symptoms.filter(
      (s) => !relevant.includes(s) && form.symptoms.includes(s.id)
    )
    return [...relevant, ...extra].map((s) => ({ id: s.id, label: s.label }))
  }, [symptoms, form.parts, form.symptoms])

  const missing = []
  if (form.name.trim().length < 3) missing.push('nombre')
  if (!form.crops.length) missing.push('al menos un cultivo')
  if (!form.parts.length) missing.push('una parte de la planta')
  if (!form.symptoms.length) missing.push('al menos un síntoma')

  const submit = () => {
    if (missing.length) return
    onSave({
      name: form.name.trim(),
      sci: form.sci.trim(),
      type: form.type,
      severity: form.severity,
      summary: form.summary.trim(),
      image: form.image.trim(),
      credit: form.credit.trim(),
      crops: form.crops,
      parts: form.parts,
      symptoms: form.symptoms,
      signs: toLines(form.signs),
      treatment: {
        biologico: toLines(form.biologico),
        natural: toLines(form.natural),
        quimico: toLines(form.quimico)
      },
      prevention: toLines(form.prevention)
    })
  }

  const input =
    'w-full rounded-xl border border-[#15301F]/12 bg-[#FAFBF6] px-3 py-2.5 text-[13px] text-[#15301F] outline-none placeholder:text-[#A7B3A9] focus:border-[#14432A]/50 focus:bg-white'
  const area = `${input} min-h-[86px] leading-relaxed`

  return (
    <div className="card space-y-4 p-4 md:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[19px] font-semibold text-[#15301F]">
            {initial.name ? 'Editar ficha' : 'Nueva ficha'}
          </h2>
          <p className="mt-0.5 text-[12px] text-[#7A8A7D]">
            Lo que guardes queda en la biblioteca de todos los usuarios de la app.
          </p>
        </div>
        <button
          onClick={onCancel}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#15301F]/10 bg-white text-[#7A8A7D] hover:text-[#8E2F24]"
          aria-label="Cerrar"
        >
          <X size={16} />
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nombre de la plaga o enfermedad" wide>
          <input
            className={input}
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="Ej. Mosca blanca"
          />
        </Field>
        <Field label="Nombre científico (opcional)">
          <input
            className={input}
            value={form.sci}
            onChange={(e) => set('sci', e.target.value)}
            placeholder="Ej. Bemisia tabaci"
          />
        </Field>
        <Field label="Tipo">
          <div className="flex flex-wrap gap-1.5">
            {TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => set('type', t.id)}
                className={`chip rounded-full border px-3 py-1.5 text-[12px] font-semibold ${
                  form.type === t.id
                    ? 'border-[#14432A] bg-[#14432A] text-white'
                    : 'border-[#15301F]/10 bg-white text-[#26402F] hover:border-[#14432A]/40'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Impacto en el cultivo">
          <div className="flex flex-wrap gap-1.5">
            {SEVERITIES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => set('severity', s.id)}
                className={`chip rounded-full border px-3 py-1.5 text-[12px] font-semibold ${
                  form.severity === s.id
                    ? 'border-[#14432A] bg-[#14432A] text-white'
                    : 'border-[#15301F]/10 bg-white text-[#26402F] hover:border-[#14432A]/40'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Cultivos afectados">
          <Chips options={crops} value={form.crops} onToggle={(id) => toggle('crops', id)} />
        </Field>
        <Field label="Partes de la planta">
          <Chips
            options={PARTS.map((p) => ({ id: p.id, name: p.name, emoji: p.emoji }))}
            value={form.parts}
            onToggle={(id) => toggle('parts', id)}
          />
        </Field>

        <Field
          label={`Síntomas que reconoce la ficha (${form.symptoms.length})`}
          hint="El motor compara estos síntomas con lo que marca la persona o detecta la cámara."
          wide
        >
          {availableSymptoms.length ? (
            <Chips options={availableSymptoms} value={form.symptoms} onToggle={(id) => toggle('symptoms', id)} />
          ) : (
            <p className="rounded-xl bg-[#FCF5E4] px-3 py-2 text-[12px] text-[#8A5A12]">
              No hay síntomas para las partes elegidas. Agrega uno en la pestaña Síntomas o marca otra parte.
            </p>
          )}
        </Field>

        <Field label="Descripción breve" wide hint="Dos o tres líneas: qué es y cómo se reconoce.">
          <textarea
            className={area}
            value={form.summary}
            onChange={(e) => set('summary', e.target.value)}
            placeholder="Insecto pequeño que se agrupa en el envés y debilita la planta…"
          />
        </Field>

        <Field label="Qué observar (una línea por punto)" wide>
          <textarea
            className={area}
            value={form.signs}
            onChange={(e) => set('signs', e.target.value)}
            placeholder={'Adultos de 1-2 mm que vuelan al mover la planta\nMelaza pegajosa en las hojas'}
          />
        </Field>

        <Field label="Control biológico (una línea por punto)">
          <textarea
            className={area}
            value={form.biologico}
            onChange={(e) => set('biologico', e.target.value)}
            placeholder={'Encarsia formosa como parasitoides\nBacillus thuringiensis…'}
          />
        </Field>
        <Field label="Alternativas naturales (una línea por punto)">
          <textarea
            className={area}
            value={form.natural}
            onChange={(e) => set('natural', e.target.value)}
            placeholder={'Jabón potásico al 1%\nTrampas amarillas pegantes'}
          />
        </Field>
        <Field label="Control químico con criterio (una línea por punto)">
          <textarea
            className={area}
            value={form.quimico}
            onChange={(e) => set('quimico', e.target.value)}
            placeholder={'Rotar principios activos\nRespetar el periodo de carencia'}
          />
        </Field>
        <Field label="Prevención (una línea por punto)">
          <textarea
            className={area}
            value={form.prevention}
            onChange={(e) => set('prevention', e.target.value)}
            placeholder={'Revisar el envés cada semana\nEvitar exceso de nitrógeno'}
          />
        </Field>

        <Field label="Foto de referencia (dirección web, opcional)">
          <input
            className={input}
            value={form.image}
            onChange={(e) => set('image', e.target.value)}
            placeholder="https://…"
            inputMode="url"
          />
        </Field>
        <Field label="Crédito de la foto (opcional)">
          <input
            className={input}
            value={form.credit}
            onChange={(e) => set('credit', e.target.value)}
            placeholder="Autor de la fotografía"
          />
        </Field>
      </div>

      {missing.length > 0 && (
        <p className="flex items-start gap-1.5 rounded-xl bg-[#FCF5E4] px-3 py-2 text-[12px] leading-snug text-[#8A5A12]">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          Para guardar falta: {missing.join(', ')}.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-[#15301F]/5 pt-3.5">
        <button
          onClick={submit}
          disabled={saving || missing.length > 0}
          className={`inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 text-[13.5px] font-bold transition ${
            saving || missing.length > 0
              ? 'cursor-not-allowed bg-[#DDE6D2] text-[#8A9A8D]'
              : 'bg-[#14432A] text-white hover:bg-[#1B5335] active:scale-[0.98]'
          }`}
        >
          <Save size={16} strokeWidth={2.4} /> {saving ? 'Guardando…' : 'Guardar ficha'}
        </button>
        <button
          onClick={onCancel}
          className="inline-flex min-h-[46px] items-center rounded-full border border-[#15301F]/10 px-4 text-[13px] font-semibold text-[#4A5F51] hover:bg-[#F4F8EC]"
        >
          Cancelar
        </button>
      </div>
    </div>
  )
}
