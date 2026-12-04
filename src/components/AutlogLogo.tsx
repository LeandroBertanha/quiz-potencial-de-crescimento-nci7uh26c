import autlogLogo from '@/assets/autlog-dark-d5b5c.png'

interface AutlogLogoProps {
  compact?: boolean
  inverse?: boolean
}

export function AutlogLogo({ compact = false, inverse = false }: AutlogLogoProps) {
  return (
    <span
      className={
        inverse
          ? 'inline-flex w-fit items-center rounded-xl bg-white px-3 py-2 shadow-sm'
          : 'inline-flex w-fit items-center'
      }
    >
      <img
        src={autlogLogo}
        alt="Autlog — Logística Promocional"
        width={compact ? 120 : 180}
        height={compact ? 36 : 54}
        fetchPriority="high"
        className={`w-auto object-contain ${compact ? 'h-8 sm:h-9' : 'h-10 sm:h-12'}`}
      />
    </span>
  )
}
