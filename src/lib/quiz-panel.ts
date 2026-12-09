import { COMPANIES, INDICATORS, type Company, type IndicatorKey } from '@/lib/quiz'
import type { QuizResponse } from '@/services/quiz-responses'

export interface CompanySummary {
  company: Company
  count: number
  averages: Record<IndicatorKey, number>
  totalAverage: number
}

export function summarizeResponses(responses: QuizResponse[]): CompanySummary[] {
  return COMPANIES.map((company) => {
    const companyResponses = responses.filter((response) => response.company === company)
    const count = companyResponses.length
    const averages = Object.fromEntries(
      INDICATORS.map((indicator) => [
        indicator.key,
        count === 0
          ? 0
          : companyResponses.reduce(
              (sum, response) => sum + Number(response[indicator.key] ?? 0),
              0,
            ) / count,
      ]),
    ) as Record<IndicatorKey, number>

    return {
      company,
      count,
      averages,
      totalAverage:
        count === 0
          ? 0
          : companyResponses.reduce((sum, response) => sum + Number(response.total ?? 0), 0) /
            count,
    }
  })
}

/**
 * Ranking de pontuação total (média do total por empresa), da maior para a menor.
 * O desempate por count evita ordem instável, mas o "empate" para destaque
 * (troféu/carinha) considera apenas a pontuação, via `rankedWithTies`.
 */
export function rankSummaries(summaries: CompanySummary[]): CompanySummary[] {
  return [...summaries].sort((a, b) => b.totalAverage - a.totalAverage || b.count - a.count)
}

/** Empates consideram apenas a pontuação (com tolerância de arredondamento). */
function isTied(a: number, b: number): boolean {
  return Math.abs(a - b) < 0.05
}

/**
 * Agrupa o ranking por pontuação: empresas com a mesma média total recebem a
 * mesma colocação (1º, 1º, 3º…) e o mesmo destaque.
 */
export interface RankedEntry {
  summary: CompanySummary
  position: number
  positionTieCount: number
  /** Primeira linha do grupo de empatadas nesta colocação. */
  isTieStart: boolean
}

export function rankedWithTies(summaries: CompanySummary[]): RankedEntry[] {
  const ranked = rankSummaries(summaries)
  const output: RankedEntry[] = []
  let position = 0

  for (let index = 0; index < ranked.length; index += 1) {
    const isTieStart =
      index === 0 || !isTied(ranked[index].totalAverage, ranked[index - 1].totalAverage)
    if (isTieStart) {
      position = index + 1
    }
    output.push({ summary: ranked[index], position, positionTieCount: 0, isTieStart })
  }

  // Conta quantas empresas compartilham cada colocação.
  const tieCounts = new Map<number, number>()
  for (const entry of output) {
    tieCounts.set(entry.position, (tieCounts.get(entry.position) ?? 0) + 1)
  }
  for (const entry of output) {
    entry.positionTieCount = tieCounts.get(entry.position) ?? 1
  }

  return output
}

/**
 * Cores do gráfico de barras de média por empresa, por colocação com empate:
 * 1º verde, 2º amarelo, 3º laranja, 4º vermelho; empatadas recebem a mesma cor.
 * Todas iguais → laranja para as quatro.
 */
export function barChartColors(summaries: CompanySummary[]): Record<Company, string> {
  const scored = summaries.filter((summary) => summary.count > 0)
  const allSame =
    scored.length > 1 &&
    scored.every((summary) => isTied(summary.totalAverage, scored[0].totalAverage))
  if (allSame) {
    return Object.fromEntries(COMPANIES.map((company) => [company, '#f97316'])) as Record<
      Company,
      string
    >
  }

  const ordered = rankSummaries(summaries)
  const palette = ['#16a34a', '#eab308', '#f97316', '#dc2626']
  const colors = {} as Record<Company, string>
  let colorIndex = -1

  ordered.forEach((summary, index) => {
    if (
      index === 0 ||
      !isTied(summary.totalAverage, ordered[index - 1].totalAverage) ||
      colorIndex === -1
    ) {
      colorIndex += 1
    }
    colors[summary.company] = palette[Math.min(colorIndex, palette.length - 1)]
  })

  return colors
}
