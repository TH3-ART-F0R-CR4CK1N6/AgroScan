import { useEffect, useState } from 'react'
import { Sprout } from 'lucide-react'
import { loadLibrary } from '../library'

/**
 * Carga el catálogo guardado (fichas del panel + base) una vez al abrir la app,
 * para que el motor de identificación trabaje con el catálogo completo.
 */
export default function LibraryProvider({ children }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    loadLibrary().finally(() => {
      if (alive) setReady(true)
    })
    return () => {
      alive = false
    }
  }, [])

  if (!ready) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#FAF8F1]">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#14432A] text-[#B7D954] shadow-[0_12px_26px_-14px_rgba(20,67,42,0.9)]">
          <Sprout size={26} strokeWidth={2.3} />
        </div>
        <p className="font-display text-[19px] font-semibold text-[#15301F]">AgroScan</p>
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8A9A8D]">
          Cargando biblioteca
        </p>
        <span className="mt-1 h-1 w-24 overflow-hidden rounded-full bg-[#E4EBD8]">
          <span className="block h-full w-1/2 animate-pulse rounded-full bg-[#B7D954]" />
        </span>
      </div>
    )
  }

  return children
}
