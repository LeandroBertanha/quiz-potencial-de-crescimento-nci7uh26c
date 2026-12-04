interface AutlogLogoProps {
  compact?: boolean
  inverse?: boolean
}

const AUTLOG_ICON_URL = 'https://img.usecurling.com/i?q=autlog&color=blue&shape=fill'

export function AutlogLogo({ compact = false, inverse = false }: AutlogLogoProps) {
  return (
    <span className="inline-flex items-center gap-3">
      <span
        className={`grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl border ${
          inverse ? 'border-white/25 bg-white' : 'border-primary/15 bg-primary/5'
        }`}
        aria-hidden="true"
      >
        <img
          src={AUTLOG_ICON_URL}
          alt=""
          width={44}
          height={44}
          fetchPriority="high"
          className="size-9 object-contain"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-xl font-extrabold tracking-[0.08em] ${inverse ? 'text-white' : 'text-primary'}`}
        >
          AUTLOG
        </span>
        {!compact && (
          <span
            className={`mt-1 text-[0.625rem] font-bold tracking-[0.16em] ${
              inverse ? 'text-white/80' : 'text-muted-foreground'
            }`}
          >
            LOGÍSTICA PROMOCIONAL
          </span>
        )}
      </span>
    </span>
  )
}
