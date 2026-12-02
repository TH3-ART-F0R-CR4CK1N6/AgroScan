import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Beaker,
  ChevronRight,
  FlaskConical,
  Leaf,
  ScanLine,
  ShieldCheck,
  Eye
} from 'lucide-react'
import Photo from '../components/Photo'
import TypeBadge from '../components/TypeBadge'
import { cropEmoji, cropName, getPest, symptomLabel } from '../diagnose'

const SEVERITY = {
  alta: { label: 'Impacto alto', cls: 'bg-[#FBE4E0] text-[#8E2F24]' },
  media: { label: 'Impacto medio', cls: 'bg-[#FCF1DA] text-[#8A5A12]' },
  baja: { label: 'Impacto bajo', cls: 'bg-[#E8F1E1] text-[#3E7A46]' }
}

function Block({ icon: Icon, title, items, tone, text }) {
  if (!items?.length) return null
  return (
    <div className={`rounded-2xl p-4 ${tone.wrap}`}>
      <div className={`mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide ${tone.text}`}>
        <Icon size={14} strokeWidth={2.5} /> {title}
      </div>
      <ul className="space-y-2">
        {items.map((t, i) => (
          <li key={i} className="flex gap-2 text-[13px] leading-snug text-[#26402F]">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current opacity-40" />
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function VisualCompare({ pest }) {
  const [file, setFile] = useState(null)
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    if (!file) { setUrl(''); return }
    const objectUrl = URL.createObjectURL(file)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])
  return <section className="card p-4 space-y-3">
    <h2 className="font-display text-xl font-semibold text-[#15301F]">Comparador visual</h2>
    <p className="text-sm text-[#5C6F60]">Compara tu planta con la fotografía de referencia de {pest.name}. Observa manchas, color y forma de las lesiones.</p>
    <div className="grid grid-cols-2 gap-2">
      <div className="min-w-0"><p className="mb-2 text-xs font-semibold">Referencia</p><Photo src={pest.image} alt={pest.name} credit={pest.credit} className="h-44 w-full rounded-xl sm:h-64"/></div>
      <div className="min-w-0"><p className="mb-2 text-xs font-semibold">Tu planta</p><div className="flex h-44 items-center justify-center overflow-hidden rounded-xl bg-[#EEF4E4] sm:h-64">{url ? <img src={url} alt="Tu planta" className="h-full w-full object-contain" onError={() => setError('No se pudo mostrar esta imagen. Prueba con JPG o PNG.')}/> : <span className="p-3 text-center text-xs text-[#5C6F60]">Selecciona una fotografía</span>}</div></div>
    </div>
    <label className="block text-sm font-semibold">Cargar fotografía<input type="file" accept="image/*" className="mt-2 block w-full text-xs" onChange={e => { const f = e.target.files?.[0]; if (!f) return; if (!f.type.startsWith('image/') || f.size > 20*1024*1024) { setError('Selecciona una imagen de hasta 20 MB.'); return } setError(''); setFile(f); e.target.value = '' }}/></label>
    {error && <p role="alert" className="text-sm">{error}</p>}
    {file && <button type="button" className="rounded-xl border px-3 py-2 text-sm" onClick={() => {setFile(null);setError('')}}>Quitar fotografía</button>}
    <p className="text-xs text-[#5C6F60]">Comparación manual, sin IA. Tu foto permanece en tu dispositivo. No confirma un diagnóstico.</p>
  </section>
}

export default function PestDetailPage() {
  const { pestId } = useParams()
  const pest = getPest(pestId)

  if (!pest) {
    return (
      <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
        <span className="text-4xl">🌱</span>
        <p className="font-display text-lg font-semibold text-[#15301F]">Esta ficha no existe</p>
        <p className="max-w-sm text-[12.5px] text-[#7A8A7D]">
          Puede que el enlace esté incompleto. Vuelve a la biblioteca para ver todas las fichas disponibles.
        </p>
        <Link
          to="/biblioteca"
          className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#14432A] px-5 text-[13px] font-bold text-white"
        >
          Ir a la biblioteca
        </Link>
      </div>
    )
  }

  const sev = SEVERITY[pest.severity] || SEVERITY.media

  return (
    <div className="space-y-4">
      <Link
        to="/biblioteca"
        className="inline-flex min-h-[40px] items-center gap-1.5 text-[12.5px] font-semibold text-[#4A5F51] hover:text-[#14432A]"
      >
        <ArrowLeft size={15} /> Biblioteca
      </Link>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="card overflow-hidden">
          <Photo src={pest.image} alt={pest.name} credit={pest.credit} className="h-52 w-full sm:h-64 lg:h-80" />
          <div className="space-y-2 p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <TypeBadge type={pest.type} />
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${sev.cls}`}>{sev.label}</span>
            </div>
            <h1 className="font-display text-[26px] font-semibold leading-tight text-[#15301F]">{pest.name}</h1>
            <p className="text-[12px] italic text-[#7A8A7D]">{pest.sci}</p>
            <p className="pt-1 text-[13.5px] leading-relaxed text-[#3E5445]">{pest.summary}</p>
            <div>
              <p className="mt-2 mb-1.5 text-[11px] font-bold uppercase tracking-wide text-[#8A9A8D]">
                Cultivos afectados
              </p>
              <div className="flex flex-wrap gap-1.5">
                {pest.crops.map((c) => (
                  <Link
                    key={c}
                    to={`/biblioteca?cultivo=${c}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[#15301F]/10 bg-[#F7F9F2] px-2.5 py-1 text-[11.5px] font-medium text-[#26402F] hover:border-[#14432A]/40"
                  >
                    <span>{cropEmoji(c)}</span> {cropName(c)}
                  </Link>
                ))}
              </div>
            </div>
            <Link
              to="/identificar"
              className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#14432A] text-[13.5px] font-bold text-white hover:bg-[#1B5335]"
            >
              <ScanLine size={16} strokeWidth={2.4} /> Identificar problema en mi cultivo
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          <VisualCompare key={pestId} pest={pest} />
          <div className="card p-4">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#5C6F60]">
              <Eye size={14} strokeWidth={2.5} /> Síntomas típicos
            </div>
            <div className="flex flex-wrap gap-1.5">
              {pest.symptoms.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-[#EEF4E4] px-2.5 py-1 text-[11.5px] font-medium text-[#2C5433] ring-1 ring-[#D8E6C4]"
                >
                  {symptomLabel(s)}
                </span>
              ))}
            </div>
            <div className="mt-3.5 border-t border-[#15301F]/5 pt-3">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#5C6F60]">Qué observar</p>
              <ul className="space-y-1.5">
                {pest.signs.map((s, i) => (
                  <li key={i} className="flex gap-2 text-[13px] leading-snug text-[#26402F]">
                    <span className="mt-1 font-mono text-[10px] font-bold text-[#3E7A46]">0{i + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Block
            icon={Leaf}
            title="Control biológico"
            items={pest.treatment.biologico}
            tone={{ wrap: 'bg-[#EDF5E4]', text: 'text-[#3E7A46]' }}
          />
          <Block
            icon={Beaker}
            title="Alternativas naturales"
            items={pest.treatment.natural}
            tone={{ wrap: 'bg-[#FBF3E2]', text: 'text-[#8A5A12]' }}
          />
          <Block
            icon={FlaskConical}
            title="Control químico (con criterio)"
            items={pest.treatment.quimico}
            tone={{ wrap: 'bg-[#F3F0F7]', text: 'text-[#5B4A78]' }}
          />

          <div className="rounded-2xl bg-[#14432A] p-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#B7D954]">
              <ShieldCheck size={14} strokeWidth={2.5} /> Prevención
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {pest.prevention.map((p, i) => (
                <li key={i} className="flex gap-2 text-[12.5px] leading-snug text-white/90">
                  <ChevronRight size={14} className="mt-0.5 shrink-0 text-[#B7D954]" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
