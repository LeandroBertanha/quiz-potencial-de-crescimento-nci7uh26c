import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { formatScore, type Company } from '@/lib/quiz'
import type { CompanySummary } from '@/lib/quiz-panel'
import { rankSummaries } from '@/lib/quiz-panel'

interface CompanyAverageBarsProps {
  summaries: CompanySummary[]
  colors: Record<Company, string>
}

interface BarDatum {
  company: Company
  average: number
}

/**
 * Gráfico de BARRAS com a média real de cada empresa (pontos, 0–100),
 * ordenado da maior para a menor, com o valor junto de cada barra e
 * cores por colocação (verde/amarelo/laranja/vermelho, empates iguais).
 */
export function CompanyAverageBars({ summaries, colors }: CompanyAverageBarsProps) {
  const data: BarDatum[] = rankSummaries(summaries)
    .filter((summary) => summary.count > 0)
    .map((summary) => ({
      company: summary.company,
      average: Number(summary.totalAverage.toFixed(1)),
    }))

  if (data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        As barras serão exibidas assim que uma avaliação chegar no período.
      </p>
    )
  }

  return (
    <div
      className="h-[20rem] w-full"
      role="img"
      aria-label={`Gráfico de barras com a média de cada empresa: ${data
        .map((item) => `${item.company} ${formatScore(item.average)}`)
        .join(', ')}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 24, right: 8, left: -16, bottom: 4 }}
          barCategoryGap="28%"
        >
          <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="4 4" vertical={false} />
          <XAxis
            dataKey="company"
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: 'hsl(var(--secondary))', opacity: 0.5 }}
            contentStyle={{ borderRadius: '12px', borderColor: 'hsl(var(--border))' }}
            formatter={(value) => [`${formatScore(Number(value))} / 100`, 'Média']}
          />
          <Bar dataKey="average" radius={[8, 8, 0, 0]} maxBarSize={72}>
            <LabelList
              dataKey="average"
              position="top"
              formatter={(value: unknown) => formatScore(Number(value))}
              className="fill-foreground text-xs font-extrabold"
            />
            {data.map((item) => (
              <Cell key={item.company} fill={colors[item.company]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
