import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, ArrowRight, Camera, Check, RefreshCw, ScanLine, SwitchCamera, X } from 'lucide-react'
import { drawFrame, metricsLine, suggestSymptoms, STRENGTH_LABEL } from '../photoAnalysis'
import { symptomLabel } from '../diagnose'

function cameraMessage(err) {
  const name = err?.name || ''
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'No hay permiso para usar la cámara. Actívalo en los ajustes del navegador y vuelve a intentar. En la vista previa del editor puede estar bloqueada: pruébalo en la app publicada.'
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return 'Este dispositivo no tiene una cámara disponible.'
  }
  if (name === 'NotReadableError') return 'La cámara está ocupada por otra aplicación.'
  return 'No pude abrir la cámara. Puedes marcar los síntomas a mano.'
}

export default function CameraScan({ open, part, allowed = [], onClose, onApply }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const runRef = useRef(0)

  const [phase, setPhase] = useState('starting')
  const [error, setError] = useState('')
  const [facing, setFacing] = useState('environment')
  const [shot, setShot] = useState(null)
  const [chosen, setChosen] = useState([])
  const [busy, setBusy] = useState(false)

  const stopStream = useCallback(() => {
    const stream = streamRef.current
    if (stream) {
      stream.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [])

  const start = useCallback(
    async (mode) => {
      const run = ++runRef.current
      setError('')
      setPhase('starting')
      stopStream()
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported')
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: mode }, width: { ideal: 1280 }, height: { ideal: 1280 } }
        })
        if (run !== runRef.current) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => {})
        }
        setPhase('live')
      } catch (err) {
        if (run !== runRef.current) return
        stopStream()
        setPhase('error')
        setError(cameraMessage(err))
      }
    },
    [stopStream]
  )

  useEffect(() => {
    if (!open) {
      runRef.current++
      stopStream()
      setPhase('starting')
      setShot(null)
      setChosen([])
      setError('')
      return
    }
    setShot(null)
    setChosen([])
    start(facing)
    return () => {
      runRef.current++
      stopStream()
    }
  }, [open, facing, start, stopStream])

  const capture = () => {
    const video = videoRef.current
    if (!video || !video.videoWidth) return
    setBusy(true)
    try {
      const frame = drawFrame(video, { crop: 0.88, maxSide: 720 })
      if (!frame) return
      const suggestions = suggestSymptoms(frame.metrics, {
        part,
        allowed: allowed.map((s) => s.id)
      })
      const pre = suggestions.filter((s) => s.strength >= 2).slice(0, 3).map((s) => s.id)
      setShot({ ...frame, suggestions })
      setChosen(pre.length ? pre : suggestions.slice(0, 2).map((s) => s.id))
      setPhase('result')
    } finally {
      setBusy(false)
    }
  }

  const retake = () => {
    setShot(null)
    setChosen([])
    setPhase('live')
  }

  const close = () => {
    stopStream()
    onClose()
  }

  const apply = () => {
    if (!shot) return
    onApply({
      symptomIds: chosen,
      photo: shot.photo,
      thumb: shot.thumb,
      metrics: shot.metrics,
      summary: shot.suggestions.map((s) => ({ id: s.id, evidence: s.evidence, strength: s.strength }))
    })
    stopStream()
    onClose()
  }

  const toggle = (id) => {
    setChosen((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  if (!open) return null
  const host = document.getElementById('app-shell') || document.body
  const lowCoverage = shot && shot.metrics.coverage < 0.2
  const noHits = shot && shot.suggestions.length === 0

  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col bg-[#08160F] text-white">
      {/* Cabecera */}
      <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)]">
        <button
          onClick={close}
          aria-label="Cerrar cámara"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <X size={19} />
        </button>
        <div className="min-w-0 text-center">
          <p className="text-[13px] font-bold leading-none">Análisis con cámara</p>
          <p className="mt-1 text-[10.5px] text-white/55">Medición de color en tu dispositivo · sin IA</p>
        </div>
        <button
          onClick={() => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))}
          aria-label="Cambiar cámara"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <SwitchCamera size={18} />
        </button>
      </div>

      {/* Visor */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 h-full w-full object-cover ${phase === 'live' || phase === 'starting' ? '' : 'invisible'}`}
        />

        {phase === 'result' && shot && (
          <img src={shot.photo} alt="Foto analizada" className="absolute inset-0 h-full w-full object-cover" />
        )}

        {(phase === 'live' || phase === 'starting') && (
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-4 rounded-[26px] border-2 border-dashed border-white/45" />
            <div className="absolute inset-x-0 top-6 flex justify-center">
              <span className="rounded-full bg-black/45 px-3 py-1.5 text-[11px] font-medium text-white/85 backdrop-blur">
                Llena el recuadro con la parte afectada · buena luz
              </span>
            </div>
          </div>
        )}

        {phase === 'starting' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="animate-pulse text-[12.5px] text-white/70">Abriendo la cámara…</p>
          </div>
        )}

        {phase === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-7 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#B7D954]">
              <AlertTriangle size={24} />
            </span>
            <p className="text-[13px] leading-relaxed text-white/80">{error}</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => start(facing)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#B7D954] px-4 text-[13px] font-bold text-[#12351F]"
              >
                <RefreshCw size={15} /> Reintentar
              </button>
              <button
                onClick={close}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 px-4 text-[13px] font-semibold text-white"
              >
                Marcar a mano
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controles / resultados */}
      {phase !== 'result' && (
        <div className="shrink-0 px-4 pb-[calc(env(safe-area-inset-bottom,0px)+1.1rem)] pt-3">
          <div className="flex items-center justify-center">
            <button
              onClick={capture}
              disabled={phase !== 'live' || busy}
              aria-label="Analizar foto"
              className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-4 border-white/25 transition active:scale-95 disabled:opacity-40"
            >
              <span className="flex h-[58px] w-[58px] items-center justify-center rounded-full bg-[#B7D954] text-[#12351F]">
                <Camera size={24} strokeWidth={2.4} />
              </span>
            </button>
          </div>
          <p className="mt-2.5 text-center text-[11px] text-white/55">
            Se analiza el color de la foto aquí mismo. Nada se sube a internet.
          </p>
        </div>
      )}

      {phase === 'result' && shot && (
        <div
          className="shrink-0 overflow-y-auto rounded-t-3xl bg-[#FAF8F1] px-4 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)] pt-3.5 text-[#15301F]"
          style={{ maxHeight: 'calc(var(--visual-height, 100dvh) * 0.68)' }}
        >
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#15301F]/15" />

          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-[17px] font-semibold leading-tight">Lo que mide la foto</h3>
              <p className="mt-0.5 text-[11.5px] text-[#7A8A7D]">{metricsLine(shot.metrics)}</p>
            </div>
            <span className="shrink-0 rounded-full bg-[#14432A] px-2.5 py-1 text-[10.5px] font-bold text-white">
              {chosen.length} marcados
            </span>
          </div>

          {lowCoverage && (
            <div className="mt-3 rounded-xl border border-[#E9D8AE] bg-[#FCF5E4] p-2.5 text-[11.5px] leading-relaxed text-[#8A5A12]">
              Casi no se ve tejido vegetal en la foto: acerca la cámara a la hoja y evita el fondo.
            </div>
          )}

          {noHits ? (
            <div className="mt-3 rounded-xl border border-[#15301F]/10 bg-white p-3 text-[12px] leading-relaxed text-[#5C6F60]">
              No reconozco manchas, amarilleo ni puntos oscuros claros en esta parte. Puedes repetir la foto con
              más luz o marcar los síntomas a mano en la lista.
            </div>
          ) : (
            <>
              <p className="mt-3 text-[11.5px] leading-relaxed text-[#5C6F60]">
                Estos son los síntomas que la medición apoya. Confirma los que de verdad ves en tu planta:
              </p>
              <div className="mt-2 space-y-1.5">
                {shot.suggestions.map((s) => {
                  const on = chosen.includes(s.id)
                  return (
                    <button
                      key={s.id}
                      onClick={() => toggle(s.id)}
                      className={`chip flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left ${
                        on
                          ? 'border-[#14432A] bg-[#F1F6E8]'
                          : 'border-[#15301F]/10 bg-white hover:border-[#14432A]/40'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          on ? 'border-[#14432A] bg-[#14432A] text-white' : 'border-[#15301F]/20 bg-white'
                        }`}
                      >
                        {on && <Check size={12} strokeWidth={3.5} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12.5px] font-semibold leading-snug text-[#15301F]">
                          {symptomLabel(s.id)}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-[#7A8A7D]">
                          {s.evidence} · {STRENGTH_LABEL[s.strength]}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </>
          )}

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <button
              onClick={apply}
              disabled={chosen.length === 0}
              className={`inline-flex min-h-[46px] items-center gap-1.5 rounded-full px-5 text-[13.5px] font-bold transition ${
                chosen.length === 0
                  ? 'cursor-not-allowed bg-[#DDE6D2] text-[#8A9A8D]'
                  : 'bg-[#14432A] text-white hover:bg-[#1B5335] active:scale-[0.98]'
              }`}
            >
              <ScanLine size={16} strokeWidth={2.4} />
              {chosen.length === 0 ? 'Marca al menos un síntoma' : `Usar ${chosen.length} síntoma${chosen.length === 1 ? '' : 's'}`}
              <ArrowRight size={15} />
            </button>
            <button
              onClick={retake}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-[#15301F]/10 bg-white px-4 text-[13px] font-semibold text-[#4A5F51] hover:bg-[#F1F6E8]"
            >
              <RefreshCw size={15} /> Repetir foto
            </button>
          </div>

          <p className="mt-2.5 pb-1 text-[10.5px] leading-relaxed text-[#A7B3A9]">
            La cámara mide color y contraste, no identifica la especie ni el patógeno. El diagnóstico final sale de
            tus respuestas confirmadas.
          </p>
        </div>
      )}
    </div>,
    host
  )
}
