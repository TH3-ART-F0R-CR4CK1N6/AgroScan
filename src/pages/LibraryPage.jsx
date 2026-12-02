import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import PestCard from '../components/PestCard'
import { crops, pests, searchPests, TYPES } from '../diagnose'

export default function LibraryPage() {
  const [params, setParams] = useSearchParams()
  const crop = params.get('cultivo') || 'todos'
  const [type, setType] = useState('todos')
  const [query, setQuery] = useState('')

  const results = useMemo(() => searchPests(query, { crop, type }), [query, crop, type])

  const setCrop = (id) => {
    const next = new URLSearchParams(params)
    if (id === 'todos') next.delete('cultivo')
    else next.set('cultivo', id)
    setParams(next, { replace: true })
  }

  const hasFilters = query || crop !== 'todos' || type !== 'todos'

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[24px] font-semibold leading-tight text-[#15301F] md:text-[30px]">
            Biblioteca agrícola
          </h1>
          <p className="mt-1 text-[12.5px] text-[#7A8A7D]">
            {pests.length} fichas de plagas, enfermedades y deficiencias con su tratamiento.
          </p>
        </div>
        <span className="rounded-full bg-[#EEF4E4] px-3 py-1.5 text-[11.5px] font-bold text-[#3E7A46]">
          {results.length} resultado{results.length === 1 ? '' : 's'}
        </span>
      </header>

      <div className="card space-y-3 p-3.5">
        <div className="flex items-center gap-2 rounded-xl border border-[#15301F]/10 bg-[#FAFBF6] px-3">
          <Search size={16} className="shrink-0 text-[#8A9A8D]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca por plaga, cultivo o síntoma (ej. manchas cafés)"
            className="min-h-[44px] w-full bg-transparent text-[13px] text-[#15301F] outline-none placeholder:text-[#A7B3A9]"
            inputMode="search"
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label="Borrar búsqueda" className="p-1 text-[#8A9A8D]">
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="flex shrink-0 items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[#8A9A8D]">
            <SlidersHorizontal size={13} /> Tipo
          </span>
          {[{ id: 'todos', name: 'Todas' }, ...TYPES].map((t) => (
            <button
              key={t.id}
              onClick={() => setType(t.id)}
              className={`chip shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-semibold ${
                type === t.id
                  ? 'border-[#14432A] bg-[#14432A] text-white'
                  : 'border-[#15301F]/10 bg-white text-[#4A5F51] hover:border-[#14432A]/40'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-[#8A9A8D]">Cultivo</span>
          <button
            onClick={() => setCrop('todos')}
            className={`chip shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-semibold ${
              crop === 'todos'
                ? 'border-[#14432A] bg-[#14432A] text-white'
                : 'border-[#15301F]/10 bg-white text-[#4A5F51] hover:border-[#14432A]/40'
            }`}
          >
            Todos
          </button>
          {crops.map((c) => (
            <button
              key={c.id}
              onClick={() => setCrop(c.id)}
              className={`chip shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-semibold ${
                crop === c.id
                  ? 'border-[#14432A] bg-[#14432A] text-white'
                  : 'border-[#15301F]/10 bg-white text-[#4A5F51] hover:border-[#14432A]/40'
              }`}
            >
              <span className="mr-1">{c.emoji}</span>
              {c.name}
            </button>
          ))}
        </div>

        {hasFilters && (
          <button
            onClick={() => {
              setQuery('')
              setType('todos')
              setCrop('todos')
            }}
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#8A5A12] hover:underline"
          >
            <X size={12} /> Limpiar filtros
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
          <span className="text-4xl">🌾</span>
          <p className="font-display text-lg font-semibold text-[#15301F]">Nada con esos filtros</p>
          <p className="max-w-sm text-[12.5px] leading-relaxed text-[#7A8A7D]">
            Prueba con otra palabra —por ejemplo «pulgón», «roya» o «manchas amarillas»— o quita el filtro de cultivo.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((pest, i) => (
            <PestCard key={pest.id} pest={pest} delay={Math.min(i * 40, 240)} />
          ))}
        </div>
      )}

      <p className="pb-2 text-[10.5px] leading-relaxed text-[#A7B3A9]">
        Fotografías de referencia: Unsplash (el autor se indica sobre cada imagen). El catálogo se amplía desde el{' '}
        <Link to="/admin" className="font-semibold text-[#3E7A46] hover:underline">
          panel de administración
        </Link>
        : las fichas nuevas aparecen aquí y en el identificador.
      </p>
    </div>
  )
}
