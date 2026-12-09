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

import { Card, CardContent } from '@/components/ui/card'
import { formatScore } from '@/lib/quiz'
import { barChartColors, rankSummaries, type CompanySummary } from '@/lib/quiz-panel'

interface CompanyAverageBarsProps {
  summaries: CompanySummary[]
  totalResponses: number
}

/**
 * Gráfico de barras com a média total de cada empresa no período selecionado.
 * Barras ordenadas da maior para a menor média; cores por colocação (empates iguais).
 */
export function CompanyAverageBars({ summaries, totalResponses }: CompanyAverageBarsProps) {
  const ordered = rankSummaries(summaries)
  const colors = barChartColors(summaries)
  const chartData = ordered.map((summary) => ({
    company: summary.company,
    average: Number(summary.totalAverage.toFixed(1)),
  }))
  const description = ordered
    .map((summary) => `${summary.company} ${formatScore(summary.totalAverage)} de 100`)
    .join(', ')

  return (
    <Card className="rounded-3xl border-border/80 bg-card shadow-subtle">
      <CardContent className="p-5 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary">
              Comparativo geral
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight">
              Média por empresa
            </h2>
          </div>
          <p className="text-sm text-muted-foreground">Escala de 0 a 100 pontos</p>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {totalResponses === 0
            ? 'Ainda não há respostas. As barras serão exibidas assim que uma avaliação chegar.'
            : `${totalResponses} ${totalResponses === 1 ? 'avaliação recebida' : 'avaliações recebidas'}; as barras mostram a média total de cada empresa.`}
        </p>
        <div
          className="mt-6 h-[22rem] w-full"
          role="img"
          aria-label={`Gráfico de barras com a média total por empresa: ${description}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 24, right: 8, left: -12, bottom: 8 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="company"
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 13 }}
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
                cursor={{ fill: 'hsl(var(--muted))' }}
                contentStyle={{ borderRadius: '12px', borderColor: 'hsl(var(--border))' }}
                formatter={(value) => [`${formatScore(Number(value))} / 100`, 'Média total']}
              />
              <Bar dataKey="average" radius={[10, 10, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell key={entry.company} fill={colors[entry.company as keyof typeof colors]} />
                ))}
                <LabelList
                  dataKey="average"
                  position="top"
                  formatter={(value: number) => formatScore(Number(value))}
                  style={{ fill: 'hsl(var(--foreground))', fontWeight: 800, fontSize: 14 }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
