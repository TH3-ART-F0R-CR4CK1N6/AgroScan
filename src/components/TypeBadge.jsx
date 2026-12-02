const STYLES = {
  plaga: 'bg-[#FBEED2] text-[#8A5A12] ring-[#E6C88A]',
  enfermedad: 'bg-[#FAE4E1] text-[#8E2F24] ring-[#E9B3AB]',
  deficiencia: 'bg-[#E3EEF7] text-[#1E4F73] ring-[#AECCE2]'
}

const LABELS = {
  plaga: 'Plaga',
  enfermedad: 'Enfermedad',
  deficiencia: 'Nutricional'
}

export default function TypeBadge({ type, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
        STYLES[type] || STYLES.deficiencia
      } ${className}`}
    >
      {LABELS[type] || type}
    </span>
  )
}
