import { formatScore, type Company } from '@/lib/quiz'
import { barChartColors, rankSummaries, type CompanySummary } from '@/lib/quiz-panel'

/**
 * Gráfico de barras com a pontuação real de cada empresa no período selecionado
 * (mesmo valor `totalAverage` do ranking e do Detalhamento).
 * Barras da maior para a menor pontuação, valor junto de cada barra (escala 0 a 100)
 * e cores por colocação (verde, amarelo, laranja, vermelho; empatadas iguais).
 */
export function CompanyAverageBars({ summaries }: { summaries: CompanySummary[] }) {
  const ordered = rankSummaries(summaries)
  const colors: Record<Company, string> = barChartColors(summaries)

  return (
    <div>
      <p className="text-sm text-muted-foreground">Pontuação real por empresa, de 0 a 100.</p>
      <ol role="list" className="mt-5 space-y-4">
        {ordered.map((summary) => {
          const width = Math.min(Math.max(summary.totalAverage, 0), 100)
          return (
            <li
              key={summary.company}
              className="grid gap-2 sm:grid-cols-[8rem_1fr] sm:items-center"
            >
              <span className="font-extrabold">{summary.company}</span>
              <div
                className="relative h-10 overflow-hidden rounded-xl bg-secondary"
                role="img"
                aria-label={`${summary.company}: pontuação ${formatScore(summary.totalAverage)} de 100`}
              >
                <div
                  className="flex h-full items-center justify-end rounded-xl px-3 transition-[width] duration-500 motion-reduce:transition-none"
                  style={{ width: `${width}%`, backgroundColor: colors[summary.company] }}
                >
                  <span
                    className="font-display text-sm font-extrabold text-white drop-shadow-sm"
                    aria-hidden="true"
                  >
                    {formatScore(summary.totalAverage)}
                  </span>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
