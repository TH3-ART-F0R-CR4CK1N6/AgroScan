import { Link } from 'react-router-dom'
import { Beaker, Leaf, ShieldCheck, FlaskConical, ChevronRight, Eye } from 'lucide-react'
import Photo from './Photo'
import TypeBadge from './TypeBadge'
import { cropEmoji, cropName, symptomLabel } from '../diagnose'

function Bar({ value }) {
  const tone = value >= 70 ? 'bg-[#3E7A46]' : value >= 48 ? 'bg-[#B98A1E]' : 'bg-[#9C6B5A]'
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EDF1E7]">
      <div className={`bar-grow h-full rounded-full ${tone}`} style={{ width: `${Math.max(6, value)}%` }} />
    </div>
  )
}

function Group({ icon: Icon, title, items, tone }) {
  if (!items?.length) return null
  return (
    <div className={`rounded-2xl p-3.5 ${tone}`}>
      <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide">
        <Icon size={13} strokeWidth={2.5} />
        {title}
      </div>
      <ul className="space-y-1.5">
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

export default function ResultCard({ result, rank = 1, matchedLabels = [] }) {
  const { pest, confidence, matched } = result
  const labels = matchedLabels.length ? matchedLabels : matched.map(symptomLabel)

  return (
    <article className="card overflow-hidden rise" style={{ animationDelay: `${rank * 60}ms` }}>
      <div className="flex items-stretch gap-3 p-3.5">
        <Photo src={pest.image} alt={pest.name} credit={pest.credit} className="h-24 w-24 shrink-0 rounded-2xl sm:h-28 sm:w-28" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-[#14432A] px-2 py-0.5 text-[10px] font-bold text-white">#{rank}</span>
            <TypeBadge type={pest.type} />
          </div>
          <h3 className="font-display mt-1 truncate text-lg font-semibold text-[#15301F]">{pest.name}</h3>
          <p className="truncate text-[11px] italic text-[#7A8A7D]">{pest.sci}</p>
          <div className="mt-2 flex items-center gap-2">
            <Bar value={confidence} />
            <span className="shrink-0 text-xs font-bold text-[#14432A]">{confidence}%</span>
          </div>
        </div>
      </div>

      <div className="space-y-3 px-3.5 pb-3.5">
        <p className="text-[13.5px] leading-relaxed text-[#3E5445]">{pest.summary}</p>

        <div>
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-[#7A8A7D]">
            Coincidencias ({labels.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {labels.map((l) => (
              <span
                key={l}
                className="rounded-full bg-[#EEF4E4] px-2.5 py-1 text-[11.5px] font-medium text-[#2C5433] ring-1 ring-[#D8E6C4]"
              >
                {l}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#F6F8F1] p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#5C6F60]">
            <Eye size={13} strokeWidth={2.5} /> Qué observar
          </div>
          <ul className="space-y-1.5">
            {pest.signs.map((s, i) => (
              <li key={i} className="flex gap-2 text-[13px] leading-snug text-[#26402F]">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#7A8A7D]" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <Group icon={Leaf} title="Control biológico" items={pest.treatment.biologico} tone="bg-[#EDF5E4] text-[#3E7A46]" />
          <Group icon={Beaker} title="Alternativas naturales" items={pest.treatment.natural} tone="bg-[#FBF3E2] text-[#8A5A12]" />
          <Group icon={FlaskConical} title="Químico (con criterio)" items={pest.treatment.quimico} tone="bg-[#F3F0F7] text-[#5B4A78]" />
        </div>

        <div className="rounded-2xl bg-[#14432A] p-3.5 text-white">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#B7D954]">
            <ShieldCheck size={13} strokeWidth={2.5} /> Prevención
          </div>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {pest.prevention.map((p, i) => (
              <li key={i} className="flex gap-2 text-[12.5px] leading-snug text-white/90">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#B7D954]" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap gap-1 text-[15px]">
            {pest.crops.map((c) => (
              <span key={c} title={cropName(c)}>
                {cropEmoji(c)}
              </span>
            ))}
          </div>
          <Link
            to={`/biblioteca/${pest.id}`}
            className="inline-flex items-center gap-1 rounded-full border border-[#14432A]/20 px-3 py-1.5 text-[12.5px] font-semibold text-[#14432A] hover:bg-[#EEF4E4]"
          >
            Ficha completa <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  )
}
