import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, History as HistoryIcon, ScanLine, Trash2, X } from 'lucide-react'
import ResultCard from '../components/ResultCard'
import { diagnose, cropEmoji, cropName, partName, symptomLabel } from '../diagnose'
import { clearHistory, formatDate, getHistory, removeHistory } from '../historyStore'

export default function HistoryPage() {
  const [items, setItems] = useState(() => getHistory())
  const [openId, setOpenId] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)

  const expand = (id) => setOpenId((prev) => (prev === id ? null : id))

  const remove = (id) => {
    setItems(removeHistory(id))
    if (openId === id) setOpenId(null)
  }

  const wipe = () => {
    setItems(clearHistory())
    setOpenId(null)
    setConfirmClear(false)
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[24px] font-semibold leading-tight text-[#15301F] md:text-[30px]">
            Historial
          </h1>
          <p className="mt-1 text-[12.5px] text-[#7A8A7D]">
            Tus últimas consultas guardadas en este dispositivo.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#EEF4E4] px-3 py-1.5 text-[11.5px] font-bold text-[#3E7A46]">
            {items.length} consulta{items.length === 1 ? '' : 's'}
          </span>
          {items.length > 0 && (
            <button
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#8E2F24]/20 bg-white px-3 text-[11.5px] font-semibold text-[#8E2F24] hover:bg-[#FBF0EE]"
            >
              <Trash2 size={13} /> Vaciar
            </button>
          )}
        </div>
      </header>

      {confirmClear && (
        <div className="card flex flex-wrap items-center justify-between gap-3 border-[#8E2F24]/20 p-3.5">
          <p className="text-[12.5px] font-medium text-[#8E2F24]">
            ¿Borrar las {items.length} consultas guardadas? No se puede deshacer.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setConfirmClear(false)}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#15301F]/10 px-3.5 text-[12px] font-semibold text-[#4A5F51]"
            >
              Cancelar
            </button>
            <button
              onClick={wipe}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-[#8E2F24] px-3.5 text-[12px] font-bold text-white"
            >
              Sí, borrar
            </button>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF4E4] text-[#3E7A46]">
            <HistoryIcon size={24} strokeWidth={2.2} />
          </span>
          <p className="font-display text-lg font-semibold text-[#15301F]">Todavía no hay consultas</p>
          <p className="max-w-sm text-[12.5px] leading-relaxed text-[#7A8A7D]">
            Cuando hagas tu primer diagnóstico aparecerá aquí, con las respuestas que marcaste, para comparar la
            evolución de tu cultivo unos días después.
          </p>
          <Link
            to="/identificar"
            className="mt-2 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#14432A] px-5 text-[13.5px] font-bold text-white hover:bg-[#1B5335]"
          >
            <ScanLine size={16} strokeWidth={2.4} /> Identificar problema
          </Link>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((h, idx) => {
            const open = openId === h.id
            const outcome = open ? diagnose({ cropId: h.cropId, part: h.part, symptomIds: h.symptomIds }) : null
            return (
              <div key={h.id} className="card overflow-hidden rise" style={{ animationDelay: `${Math.min(idx * 40, 200)}ms` }}>
                <div className="flex items-center gap-3 p-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#F1F6E8] text-[21px]">
                    {h.thumb ? (
                      <img
                        src={h.thumb}
                        alt=""
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                          if (e.currentTarget.parentElement) {
                            e.currentTarget.parentElement.textContent = cropEmoji(h.cropId)
                          }
                        }}
                      />
                    ) : (
                      cropEmoji(h.cropId)
                    )}
                  </span>
                  <button onClick={() => expand(h.id)} className="min-w-0 flex-1 text-left">
                    <p className="truncate text-[13.5px] font-semibold text-[#15301F]">
                      {cropName(h.cropId)} · {partName(h.part)}
                    </p>
                    <p className="truncate text-[11.5px] text-[#7A8A7D]">
                      {h.topName ? `${h.topName} · ${h.topConfidence}% afinidad` : 'Sin coincidencias claras'}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-[#A7B3A9]">{formatDate(h.createdAt)}</p>
                  </button>
                  <button
                    onClick={() => remove(h.id)}
                    aria-label="Borrar consulta"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#A7B3A9] hover:bg-[#FBF0EE] hover:text-[#8E2F24]"
                  >
                    <X size={16} />
                  </button>
                  <button
                    onClick={() => expand(h.id)}
                    aria-label={open ? 'Cerrar' : 'Abrir'}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F1F6E8] text-[#14432A]"
                  >
                    <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {open && (
                  <div className="space-y-3 border-t border-[#15301F]/5 bg-[#FBFCF7] p-3.5">
                    {h.thumb && (
                      <div className="flex gap-3 rounded-2xl border border-[#15301F]/10 bg-white p-2.5">
                        <img src={h.thumb} alt="Foto de la consulta" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="text-[11.5px] font-bold text-[#14432A]">Foto analizada</p>
                          <p className="mt-1 text-[10.5px] leading-snug text-[#5C6F60]">
                            {h.scanLine || 'Medición de color guardada con la consulta.'}
                          </p>
                        </div>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {h.symptomIds.map((s) => (
                        <span
                          key={s}
                          className="rounded-full border border-[#15301F]/10 bg-white px-2.5 py-1 text-[11px] font-medium text-[#5C6F60]"
                        >
                          {symptomLabel(s)}
                        </span>
                      ))}
                    </div>
                    {outcome.results.length === 0 ? (
                      <p className="text-[12.5px] text-[#7A8A7D]">
                        Con esos síntomas no hubo coincidencias. Repite el cuestionario marcando otras señales.
                      </p>
                    ) : (
                      <div className="grid gap-3 lg:grid-cols-2">
                        {outcome.results.map((r, i) => (
                          <ResultCard key={r.pest.id} result={r} rank={i + 1} />
                        ))}
                      </div>
                    )}
                    <Link
                      to="/identificar"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#14432A]/20 bg-white px-4 text-[12.5px] font-semibold text-[#14432A] hover:bg-[#F1F6E8]"
                    >
                      <ScanLine size={14} /> Repetir diagnóstico
                    </Link>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <p className="pb-2 text-[10.5px] leading-relaxed text-[#A7B3A9]">
        El historial se guarda solo en este navegador. Si cambias de teléfono o borras los datos del navegador, esas
        consultas no se recuperan.
      </p>
    </div>
  )
}
