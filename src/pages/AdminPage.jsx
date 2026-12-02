import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  X
} from 'lucide-react'
import {
  builtinPests,
  builtinSymptoms,
  crops,
  symptoms,
  PARTS,
  TYPES,
  slugify,
  typeName
} from '../diagnose'
import {
  PEST_COLLECTION,
  SYMPTOM_COLLECTION,
  loadLibrary,
  normalizePest,
  savePest,
  saveSymptom,
  setPestHidden,
  setSymptomHidden
} from '../library'
import { db } from '../lib/db'
import { checkAdmin, closeAdminSession } from '../libraryAccess'
import { supabase, adminId } from '../lib/supabase'
import PestEditorForm from '../components/PestEditorForm'

const writeError = (err) =>
  err?.code === 'EXPECT_FAILED'
    ? 'Otra persona cambió esta ficha al mismo tiempo. Vuelve a intentarlo.'
    : err?.code === 'RULE_DENIED'
      ? 'El servidor no aceptó este cambio. Avísale al responsable de la app.'
      : 'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.'

const partLabels = (ids = []) =>
  ids.map((id) => PARTS.find((p) => p.id === id)?.name || id).join(' · ')

function Notice({ notice, onClose }) {
  if (!notice) return null
  const ok = notice.tone === 'ok'
  return (
    <div
      className={`flex items-start gap-2 rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-snug ${
        ok ? 'bg-[#F0F7E4] text-[#2C5433]' : 'bg-[#FBF0EE] text-[#8E2F24]'
      }`}
    >
      {ok ? <Check size={15} className="mt-0.5 shrink-0" /> : <AlertTriangle size={15} className="mt-0.5 shrink-0" />}
      <span className="min-w-0 flex-1">{notice.text}</span>
      <button onClick={onClose} aria-label="Cerrar aviso" className="shrink-0 opacity-60 hover:opacity-100">
        <X size={14} />
      </button>
    </div>
  )
}

function AdminLogin({ onOk }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e?.preventDefault()
    setBusy(true)
    setError(null)
    const result = await checkAdmin(username, password)
    setBusy(false)
    if (result.ok) onOk(result.username)
    else setError(result.said)
  }

  const input =
    'w-full rounded-xl border border-[#15301F]/12 bg-[#FAFBF6] px-3 py-2.5 text-[13.5px] text-[#15301F] outline-none placeholder:text-[#A7B3A9] focus:border-[#14432A]/50 focus:bg-white'

  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      <Link
        to="/biblioteca"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-[12.5px] font-semibold text-[#4A5F51] hover:text-[#14432A]"
      >
        <ArrowLeft size={15} /> Volver a la biblioteca
      </Link>

      <div className="card rise overflow-hidden">
        <div className="field-grain border-b border-[#15301F]/8 bg-[#F4F7EC] px-5 py-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#14432A] text-[#B7D954]">
            <Lock size={21} strokeWidth={2.3} />
          </span>
          <h1 className="font-display mt-3 text-[22px] font-semibold leading-tight text-[#15301F]">
            Panel de administración
          </h1>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[#5C6F60]">
            Acceso solo para el administrador de la biblioteca. Ingresa con el correo y la contraseña de tu cuenta de administrador.
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3 p-5">
          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#7A8A7D]">Correo electrónico</span>
            <input
              className={input}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="correo@ejemplo.com"
              type="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="username"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#7A8A7D]">
              Contraseña
            </span>
            <div className="relative">
              <input
                className={`${input} pr-11`}
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#8A9A8D] hover:bg-[#EEF4E4] hover:text-[#14432A]"
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          {error && (
            <p className="flex items-start gap-1.5 rounded-xl bg-[#FBF0EE] px-3 py-2 text-[12.5px] leading-snug text-[#8E2F24]">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" /> {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full text-[13.5px] font-bold transition ${
              busy
                ? 'cursor-not-allowed bg-[#DDE6D2] text-[#8A9A8D]'
                : 'bg-[#14432A] text-white hover:bg-[#1B5335] active:scale-[0.99]'
            }`}
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} strokeWidth={2.4} />}
            {busy ? 'Comprobando…' : 'Entrar al panel'}
          </button>

          <p className="pt-1 text-center text-[10.5px] leading-relaxed text-[#A7B3A9]">
            Tras varios intentos fallidos el acceso se bloquea un minuto.
          </p>
        </form>
      </div>
    </div>
  )
}

function StateChip({ state }) {
  const map = {
    nueva: 'bg-[#E7F0D6] text-[#2C5433]',
    editada: 'bg-[#FCF1DA] text-[#8A5A12]',
    original: 'bg-[#EEF4E4] text-[#5C6F60]',
    oculta: 'bg-[#F1EEF6] text-[#5B4A78]'
  }
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${map[state]}`}>
      {state}
    </span>
  )
}

function AdminPanel({ user, onExit }) {
  const [tab, setTab] = useState('fichas')
  const [pestRows, setPestRows] = useState([])
  const [symptomRows, setSymptomRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [symptomEditing, setSymptomEditing] = useState(null)

  const reload = useCallback(async () => {
    try {
      const [pests, syms] = await Promise.all([
        db.selectShared(PEST_COLLECTION),
        db.selectShared(SYMPTOM_COLLECTION)
      ])
      setPestRows(Array.isArray(pests) ? pests : [])
      setSymptomRows(Array.isArray(syms) ? syms : [])
    } catch {
      setNotice({ tone: 'err', text: 'No pudimos leer la biblioteca guardada. Revisa tu conexión.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const afterWrite = async (message) => {
    await loadLibrary()
    await reload()
    setNotice({ tone: 'ok', text: message })
  }

  // ── Fichas ──
  const pestItems = useMemo(() => {
    const byId = new Map(pestRows.map((r) => [r.id, r]))
    const builtinIds = new Set(builtinPests.map((p) => p.id))
    const items = builtinPests.map((p) => ({ id: p.id, base: p, row: byId.get(p.id) || null, builtin: true }))
    for (const row of pestRows) {
      if (!builtinIds.has(row.id)) items.push({ id: row.id, base: null, row, builtin: false })
    }
    return items.map((item) => {
      const rowUsable = item.row && !item.row.hidden && item.row.name
      const source = rowUsable
        ? normalizePest({ ...item.row, id: item.id })
        : item.base
          ? normalizePest({ ...item.base, id: item.id })
          : item.row
            ? normalizePest({ ...item.row, id: item.id })
            : null
      return {
        ...item,
        hidden: !!item.row?.hidden,
        source,
        name: source?.name || 'Ficha sin nombre',
        sci: source?.sci || '',
        type: source?.type || 'plaga',
        crops: source?.crops || [],
        state: item.row?.hidden ? 'oculta' : !item.builtin ? 'nueva' : rowUsable ? 'editada' : 'original'
      }
    })
  }, [pestRows])

  const filteredPests = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return pestItems
    return pestItems.filter((i) => `${i.name} ${i.sci}`.toLowerCase().includes(q))
  }, [pestItems, query])

  const allPestIds = useMemo(
    () => new Set([...builtinPests.map((p) => p.id), ...pestRows.map((r) => r.id)]),
    [pestRows]
  )

  const startNewPest = () => {
    setEditing({
      id: null,
      initial: {
        name: '',
        sci: '',
        type: 'plaga',
        severity: 'media',
        summary: '',
        signs: [],
        crops: [],
        parts: ['hojas'],
        symptoms: [],
        treatment: { biologico: [], natural: [], quimico: [] },
        prevention: [],
        image: '',
        credit: ''
      }
    })
    setTab('fichas')
  }

  const startEditPest = (item) => setEditing({ id: item.id, initial: item.source || {} })

  const uniqueId = (base, taken) => {
    const root = base || `ficha-${Date.now()}`
    if (!taken.has(root)) return root
    let n = 2
    while (taken.has(`${root}-${n}`)) n += 1
    return `${root}-${n}`
  }

  const handleSavePest = async (data) => {
    setBusy(true)
    try {
      const id = editing?.id || uniqueId(slugify(data.name), allPestIds)
      // Guardar siempre deja la ficha visible; para retirarla está «Ocultar».
      await savePest(id, { ...data, hidden: false })
      setEditing(null)
      await afterWrite('Ficha guardada. Ya está visible en la biblioteca y en el identificador.')
    } catch (err) {
      setNotice({ tone: 'err', text: writeError(err) })
    } finally {
      setBusy(false)
    }
  }

  const togglePestHidden = async (item) => {
    setBusy(true)
    try {
      await setPestHidden(item.id, !item.hidden)
      await afterWrite(item.hidden ? 'Ficha visible otra vez.' : 'Ficha oculta de la biblioteca.')
    } catch (err) {
      setNotice({ tone: 'err', text: writeError(err) })
    } finally {
      setBusy(false)
    }
  }

  // ── Síntomas ──
  const symptomItems = useMemo(() => {
    const byId = new Map(symptomRows.map((r) => [r.id, r]))
    const builtinIds = new Set(builtinSymptoms.map((s) => s.id))
    const items = builtinSymptoms.map((s) => ({ id: s.id, base: s, row: byId.get(s.id) || null, builtin: true }))
    for (const row of symptomRows) {
      if (!builtinIds.has(row.id)) items.push({ id: row.id, base: null, row, builtin: false })
    }
    return items.map((item) => {
      const rowUsable = item.row && !item.row.hidden && item.row.label
      return {
        ...item,
        hidden: !!item.row?.hidden,
        label: rowUsable ? item.row.label : item.base?.label || 'Síntoma sin nombre',
        parts: rowUsable ? item.row.parts || [] : item.base?.parts || [],
        state: item.row?.hidden ? 'oculta' : !item.builtin ? 'nueva' : rowUsable ? 'editada' : 'original'
      }
    })
  }, [symptomRows])

  const allSymptomIds = useMemo(
    () => new Set([...builtinSymptoms.map((s) => s.id), ...symptomRows.map((r) => r.id)]),
    [symptomRows]
  )

  const handleSaveSymptom = async () => {
    if (!symptomEditing) return
    const label = (symptomEditing.label || '').trim()
    if (label.length < 4 || !symptomEditing.parts.length) {
      setNotice({ tone: 'err', text: 'El síntoma necesita un nombre y al menos una parte de la planta.' })
      return
    }
    setBusy(true)
    try {
      const id = symptomEditing.id || uniqueId(slugify(label), allSymptomIds)
      await saveSymptom(id, { label, parts: symptomEditing.parts })
      setSymptomEditing(null)
      await afterWrite('Síntoma guardado. Ya se puede usar en las fichas.')
    } catch (err) {
      setNotice({ tone: 'err', text: writeError(err) })
    } finally {
      setBusy(false)
    }
  }

  const toggleSymptomHidden = async (item) => {
    setBusy(true)
    try {
      await setSymptomHidden(item.id, !item.hidden)
      await afterWrite(item.hidden ? 'Síntoma visible otra vez.' : 'Síntoma oculto del cuestionario.')
    } catch (err) {
      setNotice({ tone: 'err', text: writeError(err) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#14432A] text-[#B7D954]">
              <ShieldCheck size={16} strokeWidth={2.6} />
            </span>
            <h1 className="font-display text-[24px] font-semibold leading-tight text-[#15301F] md:text-[30px]">
              Panel de administración
            </h1>
          </div>
          <p className="mt-1 text-[12.5px] text-[#7A8A7D]">
            Sesión de <span className="font-semibold text-[#3E5445]">{user}</span> · edita la biblioteca agrícola de
            toda la app.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/biblioteca"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#15301F]/10 bg-white px-3 text-[12px] font-semibold text-[#4A5F51] hover:border-[#14432A]/40 hover:text-[#14432A]"
          >
            <BookOpen size={14} /> Ver biblioteca
          </Link>
          <button
            onClick={onExit}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#14432A] px-3 text-[12px] font-semibold text-white hover:bg-[#1B5335]"
          >
            <LogOut size={14} /> Salir
          </button>
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'fichas', label: `Fichas (${pestItems.length})` },
          { id: 'sintomas', label: `Síntomas (${symptomItems.length})` }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`chip rounded-full border px-3.5 py-2 text-[12.5px] font-semibold ${
              tab === t.id
                ? 'border-[#14432A] bg-[#14432A] text-white'
                : 'border-[#15301F]/10 bg-white text-[#4A5F51] hover:border-[#14432A]/40'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Notice notice={notice} onClose={() => setNotice(null)} />

      {tab === 'fichas' && editing && (
        <PestEditorForm
          key={editing.id || 'nueva'}
          initial={editing.initial}
          crops={crops}
          symptoms={symptoms}
          saving={busy}
          onCancel={() => setEditing(null)}
          onSave={handleSavePest}
        />
      )}

      {tab === 'fichas' && !editing && (
        <section className="space-y-3">
          <div className="card flex flex-wrap items-center gap-2 p-3">
            <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-[#15301F]/10 bg-[#FAFBF6] px-3">
              <Search size={15} className="shrink-0 text-[#8A9A8D]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar ficha por nombre"
                inputMode="search"
                className="min-h-[42px] w-full bg-transparent text-[13px] text-[#15301F] outline-none placeholder:text-[#A7B3A9]"
              />
            </div>
            <button
              onClick={startNewPest}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#B7D954] px-4 text-[13px] font-bold text-[#12351F] hover:bg-[#C6E462] active:scale-[0.98]"
            >
              <Plus size={16} strokeWidth={2.8} /> Nueva ficha
            </button>
          </div>

          {loading ? (
            <div className="card flex items-center justify-center gap-2 py-10 text-[12.5px] text-[#8A9A8D]">
              <Loader2 size={16} className="animate-spin" /> Leyendo la biblioteca…
            </div>
          ) : (
            <div className="grid gap-2 md:grid-cols-2">
              {filteredPests.map((item) => (
                <div key={item.id} className="card flex items-start gap-3 p-3.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StateChip state={item.state} />
                      <span className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8A9A8D]">
                        {typeName(item.type)}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[13.5px] font-semibold text-[#15301F]">{item.name}</p>
                    {item.sci && <p className="truncate text-[11px] italic text-[#8A9A8D]">{item.sci}</p>}
                    <p className="mt-1 text-[10.5px] text-[#A7B3A9]">
                      {item.crops.length ? `${item.crops.length} cultivos` : 'Sin cultivos'}
                      {item.source?.symptoms?.length ? ` · ${item.source.symptoms.length} síntomas` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1.5">
                    <button
                      onClick={() => startEditPest(item)}
                      disabled={busy}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#15301F]/10 bg-white px-2.5 text-[11.5px] font-semibold text-[#14432A] hover:border-[#14432A]/40 disabled:opacity-50"
                    >
                      <Pencil size={12} /> Editar
                    </button>
                    <button
                      onClick={() => togglePestHidden(item)}
                      disabled={busy}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#15301F]/10 bg-white px-2.5 text-[11.5px] font-semibold text-[#5C6F60] hover:border-[#8E2F24]/40 hover:text-[#8E2F24] disabled:opacity-50"
                    >
                      {item.hidden ? <Eye size={12} /> : <EyeOff size={12} />}
                      {item.hidden ? 'Mostrar' : 'Ocultar'}
                    </button>
                  </div>
                </div>
              ))}
              {!filteredPests.length && (
                <p className="card px-4 py-8 text-center text-[12.5px] text-[#8A9A8D] md:col-span-2">
                  Ninguna ficha con ese nombre.
                </p>
              )}
            </div>
          )}

          <p className="text-[10.5px] leading-relaxed text-[#A7B3A9]">
            Ocultar una ficha la quita de la biblioteca y del identificador sin borrar su información: puedes
            mostrarla otra vez cuando quieras.
          </p>
        </section>
      )}

      {tab === 'sintomas' && (
        <section className="space-y-3">
          {symptomEditing ? (
            <div className="card space-y-3 p-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[18px] font-semibold text-[#15301F]">
                  {symptomEditing.id ? 'Editar síntoma' : 'Nuevo síntoma'}
                </h2>
                <button
                  onClick={() => setSymptomEditing(null)}
                  aria-label="Cerrar"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#7A8A7D] hover:bg-[#F4F8EC]"
                >
                  <X size={15} />
                </button>
              </div>
              <label className="block">
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#7A8A7D]">
                  Cómo se describe el síntoma
                </span>
                <input
                  value={symptomEditing.label}
                  onChange={(e) => setSymptomEditing({ ...symptomEditing, label: e.target.value })}
                  placeholder="Ej. Manchas con borde acuoso"
                  className="w-full rounded-xl border border-[#15301F]/12 bg-[#FAFBF6] px-3 py-2.5 text-[13px] outline-none focus:border-[#14432A]/50 focus:bg-white"
                />
              </label>
              <div>
                <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-[#7A8A7D]">
                  Partes donde se puede marcar
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PARTS.map((p) => {
                    const on = symptomEditing.parts.includes(p.id)
                    return (
                      <button
                        key={p.id}
                        onClick={() =>
                          setSymptomEditing({
                            ...symptomEditing,
                            parts: on
                              ? symptomEditing.parts.filter((x) => x !== p.id)
                              : [...symptomEditing.parts, p.id]
                          })
                        }
                        className={`chip inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[12px] font-medium ${
                          on
                            ? 'border-[#14432A] bg-[#14432A] text-white'
                            : 'border-[#15301F]/10 bg-white text-[#26402F] hover:border-[#14432A]/40'
                        }`}
                      >
                        <span>{p.emoji}</span> {p.name}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-[#15301F]/5 pt-3">
                <button
                  onClick={handleSaveSymptom}
                  disabled={busy}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-[13px] font-bold ${
                    busy ? 'bg-[#DDE6D2] text-[#8A9A8D]' : 'bg-[#14432A] text-white hover:bg-[#1B5335]'
                  }`}
                >
                  {busy ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} Guardar síntoma
                </button>
                <button
                  onClick={() => setSymptomEditing(null)}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[#15301F]/10 px-4 text-[13px] font-semibold text-[#4A5F51] hover:bg-[#F4F8EC]"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="card flex flex-wrap items-center justify-between gap-2 p-3">
              <p className="text-[12px] text-[#7A8A7D]">
                Los síntomas son las opciones que ve la persona en el cuestionario. Puedes editarlos y agregar los
                que falten para tus cultivos.
              </p>
              <button
                onClick={() => setSymptomEditing({ id: null, label: '', parts: ['hojas'] })}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#B7D954] px-4 text-[13px] font-bold text-[#12351F] hover:bg-[#C6E462]"
              >
                <Plus size={16} strokeWidth={2.8} /> Nuevo síntoma
              </button>
            </div>
          )}

          <div className="grid gap-2 md:grid-cols-2">
            {symptomItems.map((item) => (
              <div key={item.id} className="card flex items-start gap-2 p-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StateChip state={item.state} />
                  </div>
                  <p className="mt-1 text-[12.5px] font-semibold leading-snug text-[#15301F]">{item.label}</p>
                  <p className="text-[10.5px] text-[#A7B3A9]">{partLabels(item.parts) || 'Sin partes'}</p>
                </div>
                <div className="flex shrink-0 flex-col gap-1.5">
                  <button
                    onClick={() =>
                      setSymptomEditing({ id: item.id, label: item.label, parts: [...item.parts] })
                    }
                    disabled={busy}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#15301F]/10 bg-white px-2.5 text-[11px] font-semibold text-[#14432A] hover:border-[#14432A]/40 disabled:opacity-50"
                  >
                    <Pencil size={11} /> Editar
                  </button>
                  <button
                    onClick={() => toggleSymptomHidden(item)}
                    disabled={busy}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#15301F]/10 bg-white px-2.5 text-[11px] font-semibold text-[#5C6F60] hover:border-[#8E2F24]/40 hover:text-[#8E2F24] disabled:opacity-50"
                  >
                    {item.hidden ? <Eye size={11} /> : <EyeOff size={11} />}
                    {item.hidden ? 'Mostrar' : 'Ocultar'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <p className="pb-2 text-[10.5px] leading-relaxed text-[#A7B3A9]">
        Las fichas y síntomas del panel se guardan en el servidor de la app: todos los usuarios ven la misma
        biblioteca actualizada.
      </p>
    </div>
  )
}

export default function AdminPage() {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!supabase)
  useEffect(() => {
    if (!supabase) return
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(adminId && session?.user?.id === adminId ? session.user.email : null)
      setReady(true)
    })
    return () => subscription.unsubscribe()
  }, [])
  if (!ready) return <p>Cargando sesión…</p>
  if (!user) return <AdminLogin onOk={setUser} />
  return <AdminPanel user={user} onExit={async () => {
    try { await closeAdminSession(); setUser(null) }
    catch { window.alert('No se pudo cerrar la sesión. Inténtalo de nuevo.') }
  }} />
}
