import { Link } from 'react-router-dom'
import Photo from './Photo'
import TypeBadge from './TypeBadge'
import { cropEmoji } from '../diagnose'

export default function PestCard({ pest, confidence = null, delay = 0 }) {
  return (
    <Link
      to={`/biblioteca/${pest.id}`}
      className="card card-hover group flex flex-col overflow-hidden rise"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="relative">
        <Photo src={pest.image} alt={pest.name} credit={pest.credit} className="h-36 w-full sm:h-40" />
        <div className="absolute left-2.5 top-2.5 flex gap-1.5">
          <TypeBadge type={pest.type} className="shadow-sm" />
        </div>
        {confidence !== null && (
          <div className="absolute right-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#14432A] shadow-sm">
            {confidence}% afinidad
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <h3 className="font-display text-[17px] leading-snug font-semibold text-[#15301F] group-hover:text-[#14432A]">
          {pest.name}
        </h3>
        <p className="text-[11px] font-medium italic text-[#7A8A7D]">{pest.sci}</p>
        <p className="line-clamp-2 text-[13px] leading-relaxed text-[#54655A]">{pest.summary}</p>
        <div className="mt-auto flex flex-wrap items-center gap-1 pt-2 text-[15px]">
          {pest.crops.slice(0, 6).map((c) => (
            <span key={c} title={c} aria-label={c}>
              {cropEmoji(c)}
            </span>
          ))}
        </div>
      </div>
    </Link>
  )
}
