import { Link } from 'react-router-dom'
import { ArrowRight, ScanLine, ListChecks, Microscope, ShieldCheck, Sprout } from 'lucide-react'
import PestCard from '../components/PestCard'
import { pests, crops, getPest } from '../diagnose'

const HERO_IMG =
  'https://images.unsplash.com/photo-1551810080-3eb3be72d3f4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1600'

const STEPS = [
  { icon: Sprout, title: 'Elige tu cultivo', text: 'Tomate, papa, maíz, café, frijol, lechuga, cítricos o calabaza.' },
  { icon: ScanLine, title: 'Parte afectada', text: 'Hojas, tallo, raíces o frutos: donde viste el problema primero.' },
  { icon: ListChecks, title: 'Marca síntomas', text: 'Marca lo que ves, o deja que la cámara mida el color de la hoja.' },
  { icon: Microscope, title: 'Posibilidades', text: 'Hasta 4 fichas ordenadas con su nivel de coincidencia y tratamiento.' }
]

export default function HomePage() {
  const featured = ['tizon-temprano', 'pulgon', 'roya-cafe', 'cogollero'].map(getPest).filter(Boolean)

  return (
    <div className="space-y-8 md:space-y-10">
      <section className="rise relative overflow-hidden rounded-[26px] bg-[#14432A] md:rounded-[32px]">
        <img
          src={HERO_IMG}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0C2E1D]/95 via-[#14432A]/85 to-[#1E5535]/60" />
        <div className="relative px-5 py-8 sm:px-8 sm:py-11 lg:px-12 lg:py-14">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#DCEBB2]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B7D954]" /> Motor de reglas · sin IA
          </span>
          <h1 className="font-display mt-4 max-w-[18ch] text-[30px] font-semibold leading-[1.06] text-white sm:text-[42px] lg:text-[52px]">
            Descubre qué está atacando tu cultivo
          </h1>
          <p className="mt-3 max-w-lg text-[13.5px] leading-relaxed text-white/80 sm:text-[15px]">
            Un cuestionario guiado sobre lo que ves en tu planta —o una foto que tu propio teléfono mide en
            color, sin IA— compara tus respuestas con fichas de plagas, enfermedades y deficiencias. Sin adivinar:
            si no hay certeza, te mostramos varias posibilidades.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Link
              to="/identificar"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#B7D954] px-5 text-[14.5px] font-bold text-[#12351F] shadow-[0_14px_30px_-14px_rgba(183,217,84,0.9)] transition hover:bg-[#C6E462] active:scale-[0.98]"
            >
              <ScanLine size={18} strokeWidth={2.4} /> Identificar problema
            </Link>
            <Link
              to="/biblioteca"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/25 px-5 text-[14.5px] font-semibold text-white transition hover:bg-white/10"
            >
              Ver biblioteca <ArrowRight size={16} />
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap gap-x-7 gap-y-3">
            {[
              { n: pests.length, l: 'fichas agrícolas' },
              { n: crops.length, l: 'cultivos' },
              { n: 4, l: 'partes de la planta' }
            ].map((s) => (
              <div key={s.l}>
                <p className="font-display text-2xl font-semibold text-[#B7D954]">{s.n}</p>
                <p className="text-[11px] uppercase tracking-wide text-white/60">{s.l}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-[9.5px] text-white/40">Foto de referencia: Waldemar Brandt (Unsplash)</p>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#15301F] md:text-2xl">Cómo funciona</h2>
            <p className="text-[12.5px] text-[#7A8A7D]">Cuatro pasos, menos de un minuto.</p>
          </div>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div
              key={s.title}
              className="card rise p-4"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF4E4] text-[#14432A]">
                  <s.icon size={17} strokeWidth={2.3} />
                </span>
                <span className="font-display text-[22px] font-semibold text-[#DDE6D2]">0{i + 1}</span>
              </div>
              <h3 className="mt-3 text-[14px] font-semibold text-[#15301F]">{s.title}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#5C6F60]">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#15301F] md:text-2xl">Fichas frecuentes</h2>
            <p className="text-[12.5px] text-[#7A8A7D]">Lo que más se consulta en campo.</p>
          </div>
          <Link
            to="/biblioteca"
            className="inline-flex shrink-0 items-center gap-1 text-[12.5px] font-semibold text-[#14432A] hover:underline"
          >
            Todas <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((pest, i) => (
            <PestCard key={pest.id} pest={pest} delay={i * 60} />
          ))}
        </div>
      </section>

      <section className="card field-grain p-4 md:p-5">
        <h2 className="font-display text-lg font-semibold text-[#15301F]">Explora por cultivo</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {crops.map((c) => (
            <Link
              key={c.id}
              to={`/biblioteca?cultivo=${c.id}`}
              className="chip inline-flex items-center gap-1.5 rounded-full border border-[#15301F]/10 bg-white px-3.5 py-2 text-[13px] font-medium text-[#26402F] hover:border-[#14432A]/40 hover:bg-[#F1F6E8]"
            >
              <span className="text-[15px]">{c.emoji}</span> {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="flex items-start gap-3 rounded-2xl bg-[#F4F7EC] p-4">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-[#3E7A46]" />
        <p className="text-[12px] leading-relaxed text-[#4A5F51]">
          AgroScan es una herramienta de apoyo: sus diagnósticos son orientativos y se basan en síntomas que tú
          observas. Antes de invertir en insumos, confirma con un técnico agrícola o con la oficina de extensión de
          tu zona. Ninguna foto o dato se envía a servicios externos: todo se compara en tu dispositivo.
        </p>
      </section>
    </div>
  )
}
