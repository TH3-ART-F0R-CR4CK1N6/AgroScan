import { useState } from 'react'

export default function Photo({ src, alt = '', credit = null, className = '', imgClassName = '' }) {
  const [status, setStatus] = useState(src ? 'loading' : 'error')

  return (
    <div className={`relative overflow-hidden bg-[#E6ECDD] ${className}`}>
      {src && status !== 'error' && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setStatus('ok')}
          onError={() => setStatus('error')}
          className={`h-full w-full object-cover transition-opacity duration-500 ${
            status === 'ok' ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      )}
      {status === 'loading' && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#E6ECDD] via-[#DEE7D3] to-[#D3E0C6]" />
      )}
      {status === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#DDE8D4] to-[#C6D8BA]">
          <span className="text-3xl opacity-70">🌿</span>
        </div>
      )}
      {credit && status === 'ok' && (
        <span className="absolute bottom-1.5 right-1.5 rounded-full bg-black/50 px-2 py-0.5 text-[9px] font-medium text-white/95 backdrop-blur-sm">
          📷 {credit}
        </span>
      )}
    </div>
  )
}
