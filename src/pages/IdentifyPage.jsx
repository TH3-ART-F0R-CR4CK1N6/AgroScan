import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Info,
  RotateCcw,
  ScanLine,
  Sparkles,
  X
} from 'lucide-react'
import {
  crops,
  diagnose,
  cropName,
  partName,
  poolFor,
  refinementQuestions,
  symptomLabel,
  symptomsForPart,
  PARTS
} from '../diagnose'
import ResultCard from '../components/ResultCard'
import CameraScan from '../components/CameraScan'
import { metricsLine } from '../photoAnalysis'
import { addHistory } from '../historyStore'

const STEP_LABELS = ['Cultivo', 'Parte', 'Síntomas', 'Afinar', 'Resultado']

function Banner({ level, empty }) {
  if (empty) {
    return (
      <div className="rounded-2xl border border-[#E9D8AE] bg-[#FCF5E4] p-4">
        <div className="flex items-center gap-2 text-[13px] font-bold text-[#8A5A12]">
          <Info size={15} strokeWidth={2.6} /> Sin coincidencias todavía
        </div>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5C6F60]">
          Ninguna ficha del catálogo comparte los síntomas que marcaste. Prueba revisar otra parte de la planta,
          marcar un síntoma más evidente, o mirar la biblioteca completa.
        </p>
      </div>
    )
  }
  const MAP = {
    alta: {
      wrap: 'border-[#CFE0B4] bg-[#F0F7E4] text-[#2C5433]',
      icon: CheckCircle2,
      title: 'Coincidencia alta',
      text: 'Los síntomas que marcaste encajan con la primera opción. Aun así, confirma en la planta antes de aplicar tratamientos.'
    },
    media: {
      wrap: 'border-[#E9D8AE] bg-[#FCF5E4] text-[#8A5A12]',
      icon: AlertTriangle,
      title: 'Coincidencia media',
      text: 'Hay varios problemas parecidos entre sí. Compara las fichas de abajo fijándote en los detalles de tus plantas.'
    },
    baja: {
      wrap: 'border-[#EFD2CB] bg-[#FBF0EE] text-[#8E2F24]',
      icon: AlertTriangle,
      title: 'Sin certeza suficiente',
      text: 'Tus respuestas coinciden en parte con varias fichas, así que no damos un diagnóstico único. Vuelve a observar en 2 o 3 días y repite el cuestionario.'
    }
  }
  const cfg = MAP[level] || MAP.baja
  const Icon = cfg.icon
  return (
    <div className={`rounded-2xl border p-4 ${cfg.wrap}`}>
      <div className="flex items-center gap-2 text-[13px] font-bold">
        <Icon size={16} strokeWidth={2.6} /> {cfg.title}
      </div>
      <p className="mt-1.5 text-[12.5px] leading-relaxed opacity-80">{cfg.text}</p>
    </div>
  )
}

export default function IdentifyPage() {
  const [step, setStep] = useState(1)
  const [cropId, setCropId] = useState(null)
  const [part, setPart] = useState(null)
  const [selected, setSelected] = useState([])
  const [extra, setExtra] = useState([])
  const [activeQuestions, setActiveQuestions] = useState([])
  const [saved, setSaved] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [photo, setPhoto] = useState(null)
  const savedRef = useRef(false)
  const topRef = useRef(null)

  const checked = useMemo(() => [...selected, ...extra], [selected, extra])
  const partSymptoms = useMemo(() => (part ? symptomsForPart(part) : []), [part])
  const questions = useMemo(
    () => (cropId && part ? refinementQuestions(cropId, part, checked) : []),
    [cropId, part, checked]
  )
  const outcome = useMemo(
    () => (cropId && part ? diagnose({ cropId, part, symptomIds: checked }) : { results: [], level: 'baja', poolSize: 0 }),
    [cropId, part, checked]
  )

  useEffect(() => {
    if (step !== 5 || savedRef.current) return
    savedRef.current = true
    const top = outcome.results[0]
    addHistory({
      cropId,
      part,
      symptomIds: checked,
      topName: top?.pest?.name || null,
      topConfidence: top?.confidence || 0,
      thumb: photo?.thumb || null,
      scanLine: photo ? metricsLine(photo.metrics) : null
    })
    setSaved(true)
    if (topRef.current) topRef.current.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [step, checked, cropId, part, outcome])

  const reset = () => {
    savedRef.current = false
    setSaved(false)
    setStep(1)
    setCropId(null)
    setPart(null)
    setSelected([])
    setExtra([])
    setPhoto(null)
  }

  const handleScan = (result) => {
    const allowed = new Set(partSymptoms.map((s) => s.id))
    const incoming = result.symptomIds.filter((id) => allowed.has(id))
    setSelected((prev) => [...new Set([...prev, ...incoming])])
    setPhoto({
      display: result.photo,
      thumb: result.thumb,
      metrics: result.metrics,
      ids: incoming,
      summary: result.summary
    })
  }

  const pickCrop = (id) => {
    setCropId(id)
    setPart(null)
    setSelected([])
    setExtra([])
    setPhoto(null)
    setStep(2)
  }

  const pickPart = (id) => {
    setPart(id)
    setSelected([])
    setExtra([])
    setPhoto(null)
    setStep(3)
  }

  // Síntomas que la cámara propuso y la persona dejó marcados.
  const scannedIds = photo ? photo.ids.filter((id) => checked.includes(id)) : []

  const toggle = (id, list, setList) => {
    setList((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const goResults = () => {
    if (questions.length > 0) {
      setActiveQuestions(questions)
      setStep(4)
    } else {
      setStep(5)
    }
  }

  return (
    <div className="space-y-4" ref={topRef}>
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[24px] font-semibold leading-tight text-[#15301F] md:text-[30px]">
            {step === 5 ? 'Posibles diagnósticos' : 'Identificar problema'}
          </h1>
          <p className="mt-1 text-[12.5px] text-[#7A8A7D]">
            {step === 5
              ? 'Resultados ordenados por afinidad con tus respuestas.'
              : 'Responde lo que observas. Puedes apoyarte con la cámara o marcar los síntomas a mano.'}
          </p>
        </div>
        {step > 1 && (
          <button
            onClick={reset}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-[#15301F]/10 bg-white px-3 text-[12px] font-semibold text-[#4A5F51] hover:border-[#14432A]/40 hover:text-[#14432A]"
          >
            <RotateCcw size={14} /> Reiniciar
          </button>
        )}
      </header>

      {/* Progreso */}
      <div className="card p-3.5">
        <div className="flex items-center gap-1.5">
          {STEP_LABELS.map((label, i) => {
            const n = i + 1
            const done = step > n
            const active = step === n
            return (
              <div key={label} className="flex flex-1 flex-col gap-1.5">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    done ? 'bg-[#3E7A46]' : active ? 'bg-[#B7D954]' : 'bg-[#E7ECE1]'
                  }`}
                />
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wide ${
                    active ? 'text-[#14432A]' : done ? 'text-[#3E7A46]' : 'text-[#A7B3A9]'
                  } ${i > 2 ? 'hidden sm:block' : ''}`}
                >
                  {label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Paso 1 · Cultivo */}
      {step === 1 && (
        <section className="card rise p-4 md:p-5">
          <h2 className="text-[13.5px] font-bold text-[#15301F]">¿Qué cultivo vas a revisar?</h2>
          <p className="mt-0.5 text-[12px] text-[#7A8A7D]">Cada cultivo tiene su propio grupo de fichas.</p>
          <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {crops.map((c, i) => {
              const count = PARTS.filter((p) => poolFor(c.id, p.id).length > 0).length
              return (
                <button
                  key={c.id}
                  onClick={() => pickCrop(c.id)}
                  className="chip flex flex-col items-start gap-1 rounded-2xl border border-[#15301F]/10 bg-white p-3.5 text-left hover:border-[#14432A]/40 hover:bg-[#F4F8EC]"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <span className="text-[26px] leading-none">{c.emoji}</span>
                  <span className="mt-1 text-[13.5px] font-semibold text-[#15301F]">{c.name}</span>
                  <span className="text-[11px] text-[#8A9A8D]">{count} partes con fichas</span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* Paso 2 · Parte */}
      {step === 2 && (
        <section className="card rise p-4 md:p-5">
          <h2 className="text-[13.5px] font-bold text-[#15301F]">
            ¿En qué parte de la planta está el problema?
          </h2>
          <p className="mt-0.5 text-[12px] text-[#7A8A7D]">
            Cultivo: <span className="font-semibold text-[#3E5445]">{cropName(cropId)}</span>
          </p>
          <div className="mt-3.5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {PARTS.map((p) => {
              const count = poolFor(cropId, p.id).length
              return (
                <button
                  key={p.id}
                  disabled={count === 0}
                  onClick={() => pickPart(p.id)}
                  className={`chip flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left ${
                    count === 0
                      ? 'cursor-not-allowed border-[#15301F]/5 bg-[#F7F8F4] opacity-50'
                      : 'border-[#15301F]/10 bg-white hover:border-[#14432A]/40 hover:bg-[#F4F8EC]'
                  }`}
                >
                  <span className="text-[22px] leading-none">{p.emoji}</span>
                  <span className="mt-1 text-[13.5px] font-semibold text-[#15301F]">{p.name}</span>
                  <span className="text-[11px] text-[#8A9A8D]">
                    {count === 0 ? 'Sin fichas aún' : `${count} fichas`}
                  </span>
                </button>
              )
            })}
          </div>
          <button
            onClick={() => setStep(1)}
            className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 text-[12.5px] font-semibold text-[#4A5F51] hover:text-[#14432A]"
          >
            <ArrowLeft size={14} /> Cambiar cultivo
          </button>
        </section>
      )}

      {/* Paso 3 · Síntomas */}
      {step === 3 && (
        <section className="card rise p-4 md:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[13.5px] font-bold text-[#15301F]">Marca los síntomas que ves</h2>
              <p className="mt-0.5 text-[12px] text-[#7A8A7D]">
                {cropName(cropId)} · {partName(part)}. Elige de 2 a 5 síntomas claros: más precisión en el resultado.
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-[#14432A] px-2.5 py-1 text-[11px] font-bold text-white">
              {selected.length}
            </span>
          </div>

          {!photo && (
            <button
              onClick={() => setCameraOpen(true)}
              className="chip mt-3.5 flex w-full items-center gap-3 rounded-2xl border border-[#14432A]/20 bg-[#F1F6E8] p-3 text-left hover:border-[#14432A]/50"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#14432A] text-[#B7D954]">
                <Camera size={20} strokeWidth={2.4} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-bold text-[#14432A]">Analizar con la cámara</span>
                <span className="mt-0.5 block text-[11.5px] leading-snug text-[#5C6F60]">
                  Mide el color de la parte afectada en tu propio teléfono y marca los síntomas que reconoce.
                </span>
              </span>
              <ArrowRight size={16} className="shrink-0 text-[#3E7A46]" />
            </button>
          )}

          {photo && (
            <div className="mt-3.5 flex gap-3 rounded-2xl border border-[#14432A]/20 bg-[#F1F6E8] p-2.5">
              <img
                src={photo.display}
                alt="Foto analizada"
                className="h-24 w-24 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#14432A]">
                  <Camera size={13} strokeWidth={2.6} /> Foto analizada
                  <button
                    onClick={() => setPhoto(null)}
                    aria-label="Quitar foto"
                    className="ml-auto flex h-7 w-7 items-center justify-center rounded-full text-[#7A8A7D] hover:bg-white hover:text-[#8E2F24]"
                  >
                    <X size={14} />
                  </button>
                </div>
                <p className="mt-1 text-[10.5px] leading-snug text-[#5C6F60]">{metricsLine(photo.metrics)}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {scannedIds.length === 0 ? (
                    <span className="text-[10.5px] text-[#8A9A8D]">Ningún síntoma de la foto quedó marcado.</span>
                  ) : (
                    scannedIds.map((id) => (
                      <span
                        key={id}
                        className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#3E5445]"
                      >
                        {symptomLabel(id)}
                      </span>
                    ))
                  )}
                </div>
                <button
                  onClick={() => setCameraOpen(true)}
                  className="mt-1.5 text-[10.5px] font-bold text-[#3E7A46] hover:underline"
                >
                  Repetir foto
                </button>
              </div>
            </div>
          )}

          <div className="mt-3.5 flex flex-wrap gap-2">
            {partSymptoms.map((s) => {
              const on = selected.includes(s.id)
              return (
                <button
                  key={s.id}
                  onClick={() => toggle(s.id, selected, setSelected)}
                  className={`chip inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-left text-[12.5px] font-medium ${
                    on
                      ? 'border-[#14432A] bg-[#14432A] text-white shadow-[0_8px_18px_-12px_rgba(20,67,42,1)]'
                      : 'border-[#15301F]/10 bg-white text-[#26402F] hover:border-[#14432A]/40 hover:bg-[#F4F8EC]'
                  }`}
                >
                  {on && <Check size={13} strokeWidth={3} />}
                  {scannedIds.includes(s.id) && <Camera size={12} strokeWidth={2.6} className="opacity-70" />}
                  {s.label}
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#15301F]/5 pt-3.5">
            <button
              onClick={() => setStep(2)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#15301F]/10 px-4 text-[13px] font-semibold text-[#4A5F51] hover:bg-[#F4F8EC]"
            >
              <ArrowLeft size={15} /> Atrás
            </button>
            <button
              onClick={goResults}
              disabled={selected.length === 0}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 text-[13.5px] font-bold transition ${
                selected.length === 0
                  ? 'cursor-not-allowed bg-[#DDE6D2] text-[#8A9A8D]'
                  : 'bg-[#14432A] text-white hover:bg-[#1B5335] active:scale-[0.98]'
              }`}
            >
              {questions.length > 0 ? 'Afinar diagnóstico' : 'Ver resultados'}
              <ArrowRight size={15} />
            </button>
          </div>
        </section>
      )}

      {/* Paso 4 · Afinar */}
      {step === 4 && (
        <section className="card rise p-4 md:p-5">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#3E7A46]" />
            <h2 className="text-[13.5px] font-bold text-[#15301F]">Últimas preguntas para afinar</h2>
          </div>
          <p className="mt-0.5 text-[12px] text-[#7A8A7D]">
            Estas señales separan las posibilidades que quedan. Responde solo si estás seguro.
          </p>

          <div className="mt-3.5 space-y-2">
            {activeQuestions.map((q) => {
              const on = extra.includes(q.id)
              return (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#15301F]/10 bg-[#FAFBF6] px-3.5 py-2.5"
                >
                  <p className="text-[12.5px] font-medium leading-snug text-[#26402F]">{q.label}</p>
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      onClick={() => (on ? toggle(q.id, extra, setExtra) : toggle(q.id, extra, setExtra))}
                      className={`h-9 rounded-full px-3 text-[12px] font-bold transition ${
                        on ? 'bg-[#14432A] text-white' : 'border border-[#15301F]/10 bg-white text-[#4A5F51] hover:border-[#14432A]/40'
                      }`}
                    >
                      Sí
                    </button>
                    <button
                      onClick={() => {
                        if (on) toggle(q.id, extra, setExtra)
                      }}
                      className={`h-9 rounded-full px-3 text-[12px] font-bold transition ${
                        !on ? 'bg-[#EEF1E8] text-[#4A5F51]' : 'border border-[#15301F]/10 bg-white text-[#8A9A8D]'
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#15301F]/5 pt-3.5">
            <button
              onClick={() => setStep(3)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#15301F]/10 px-4 text-[13px] font-semibold text-[#4A5F51] hover:bg-[#F4F8EC]"
            >
              <ArrowLeft size={15} /> Atrás
            </button>
            <button
              onClick={() => setStep(5)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#14432A] px-5 text-[13.5px] font-bold text-white hover:bg-[#1B5335] active:scale-[0.98]"
            >
              Ver resultados <ArrowRight size={15} />
            </button>
          </div>
        </section>
      )}

      {/* Paso 5 · Resultados */}
      {step === 5 && (
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#F1F6E8] px-3.5 py-2.5 text-[12px] font-medium text-[#3E5445]">
            <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#14432A]">
              {cropName(cropId)}
            </span>
            <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#14432A]">{partName(part)}</span>
            <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#14432A]">
              {checked.length} síntomas
            </span>
            {saved && (
              <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-[#3E7A46]">
                <Check size={13} strokeWidth={3} /> Guardado en historial
              </span>
            )}
          </div>

          {photo && (
            <div className="flex gap-3 rounded-2xl border border-[#15301F]/10 bg-white p-2.5">
              <img src={photo.display} alt="Foto analizada" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="text-[11.5px] font-bold text-[#14432A]">Medición de la foto</p>
                <p className="mt-1 text-[10.5px] leading-snug text-[#5C6F60]">{metricsLine(photo.metrics)}</p>
                <p className="mt-1 text-[10px] leading-snug text-[#A7B3A9]">
                  Color y contraste medidos en el dispositivo. Los síntomas fueron confirmados por ti.
                </p>
              </div>
            </div>
          )}

          <Banner level={outcome.level} empty={outcome.results.length === 0} />

          {outcome.results.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {checked.map((id) => (
                <span
                  key={id}
                  className="rounded-full border border-[#15301F]/10 bg-white px-2.5 py-1 text-[11px] font-medium text-[#5C6F60]"
                >
                  {symptomLabel(id)}
                </span>
              ))}
            </div>
          )}

          <div className="grid gap-3.5 lg:grid-cols-2">
            {outcome.results.map((r, i) => (
              <ResultCard key={r.pest.id} result={r} rank={i + 1} />
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={reset}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full bg-[#B7D954] px-5 text-[13.5px] font-bold text-[#12351F] hover:bg-[#C6E462] active:scale-[0.98]"
            >
              <ScanLine size={16} strokeWidth={2.4} /> Nuevo diagnóstico
            </button>
            <Link
              to="/historial"
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-[#15301F]/10 bg-white px-5 text-[13px] font-semibold text-[#14432A] hover:bg-[#F4F8EC]"
            >
              Ver historial
            </Link>
            <Link
              to="/biblioteca"
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold text-[#4A5F51] hover:text-[#14432A]"
            >
              Explorar biblioteca <ArrowRight size={15} />
            </Link>
          </div>

          <p className="pb-2 text-[11px] leading-relaxed text-[#8A9A8D]">
            Resultado orientativo generado por reglas de coincidencia de síntomas. Confirma en campo con un técnico
            antes de aplicar productos.
          </p>
        </div>
      )}

      <CameraScan
        open={cameraOpen}
        part={part}
        allowed={partSymptoms}
        onClose={() => setCameraOpen(false)}
        onApply={handleScan}
      />
    </div>
  )
}
