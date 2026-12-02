import { useEffect, useRef, useState } from 'react'
import { HashRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { Home, ScanLine, BookOpen, History as HistoryIcon, Sprout, Lock, Moon, Sun } from 'lucide-react'
import HomePage from './pages/HomePage'
import IdentifyPage from './pages/IdentifyPage'
import LibraryPage from './pages/LibraryPage'
import PestDetailPage from './pages/PestDetailPage'
import HistoryPage from './pages/HistoryPage'
import AdminPage from './pages/AdminPage'
import LibraryProvider from './components/LibraryProvider'

const NAV = [
  { to: '/', label: 'Inicio', icon: Home, end: true },
  { to: '/identificar', label: 'Identificar', icon: ScanLine },
  { to: '/biblioteca', label: 'Biblioteca', icon: BookOpen },
  { to: '/historial', label: 'Historial', icon: HistoryIcon }
]

function Brand({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#14432A] text-[#B7D954] shadow-[0_8px_20px_-10px_rgba(20,67,42,0.9)]">
        <Sprout size={20} strokeWidth={2.4} />
      </div>
      <div className="leading-none">
        <p className="font-display text-[19px] font-semibold tracking-tight text-[#14432A]">AgroScan</p>
        {!compact && <p className="mt-1 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#7A8A7D]">Diagnóstico de cultivos</p>}
      </div>
    </div>
  )
}

function Shell() {
  const location = useLocation()
  const scrollRef = useRef(null)
  const [dark, setDark] = useState(() => { try { return localStorage.getItem('agroscan-theme') === 'dark' } catch { return false } })
  useEffect(() => { document.documentElement.classList.toggle('agro-dark', dark); try { localStorage.setItem('agroscan-theme', dark ? 'dark' : 'light') } catch {} }, [dark])
  const themeButton = (mobile = false) => <button type="button" aria-label={dark ? 'Activar modo claro' : 'Activar modo oscuro'} aria-pressed={dark} onClick={() => setDark(v => !v)} className="agro-theme-button flex min-h-[40px] items-center justify-center gap-2 rounded-xl border px-3 text-[13px] font-semibold">{dark ? <Sun size={18}/> : <Moon size={18}/>} {!mobile && (dark ? 'Modo claro' : 'Modo oscuro')}</button>

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [location.pathname])

  return (
    <div className="flex h-full bg-[#FAF8F1]">
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#15301F]/10 bg-white/60 px-5 py-7 md:flex">
        <div>
          <Brand />
          <nav className="mt-9 space-y-1">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition ${
                    isActive
                      ? 'bg-[#14432A] text-white shadow-[0_10px_24px_-16px_rgba(20,67,42,1)]'
                      : 'text-[#4A5F51] hover:bg-[#EEF4E4] hover:text-[#14432A]'
                  }`
                }
              >
                <Icon size={18} strokeWidth={2.2} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="space-y-3">
          {themeButton()}
          <div className="rounded-2xl bg-[#F4F7EC] p-3.5 text-[11.5px] leading-relaxed text-[#5C6F60]">
            <p className="mb-1 font-semibold text-[#14432A]">Diagnóstico orientativo</p>
            Basado en reglas y síntomas que tú observas. Contrasta en campo antes de aplicar tratamientos costosos.
          </div>
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-xl px-3 py-2.5 text-[12.5px] font-semibold transition ${
                isActive
                  ? 'bg-[#14432A] text-white'
                  : 'text-[#5C6F60] hover:bg-[#EEF4E4] hover:text-[#14432A]'
              }`
            }
          >
            <Lock size={15} strokeWidth={2.3} /> Panel de administración
          </NavLink>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-[#15301F]/10 bg-[#FAF8F1]/95 px-4 py-3 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] backdrop-blur md:hidden">
          <Brand compact />
          <div className="flex items-center gap-2">
            {themeButton(true)}
            <span className="hidden rounded-full bg-[#EEF4E4] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#3E7A46] sm:inline-block">
              reglas + cámara
            </span>
            <NavLink
              to="/admin"
              aria-label="Panel de administración"
              className={({ isActive }) =>
                `flex h-10 w-10 items-center justify-center rounded-full border transition ${
                  isActive
                    ? 'border-[#14432A] bg-[#14432A] text-[#B7D954]'
                    : 'border-[#15301F]/10 bg-white text-[#3E7A46] hover:border-[#14432A]/40'
                }`
              }
            >
              <Lock size={16} strokeWidth={2.3} />
            </NavLink>
          </div>
        </header>

        <main ref={scrollRef} className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-6xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] pt-4 md:px-8 md:pb-12 md:pt-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/identificar" element={<IdentifyPage />} />
              <Route path="/biblioteca" element={<LibraryPage />} />
              <Route path="/biblioteca/:pestId" element={<PestDetailPage />} />
              <Route path="/historial" element={<HistoryPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </div>
        </main>

        <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#15301F]/10 bg-white/95 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur md:hidden">
          <div className="flex items-stretch justify-around">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 px-1 py-2 text-[10.5px] font-semibold transition ${
                    isActive ? 'text-[#14432A]' : 'text-[#8A9A8D]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`flex h-8 w-12 items-center justify-center rounded-full transition ${
                        isActive ? 'bg-[#E7F0D6]' : ''
                      }`}
                    >
                      <Icon size={19} strokeWidth={2.3} />
                    </span>
                    {label}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <LibraryProvider>
        <Shell />
      </LibraryProvider>
    </HashRouter>
  )
}
