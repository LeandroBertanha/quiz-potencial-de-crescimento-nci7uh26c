import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Check,
  Clipboard,
  ExternalLink,
  Frown,
  Loader2,
  Medal,
  RefreshCw,
  Trophy,
  Users,
} from 'lucide-react'
import QRCode from 'qrcode'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { AutlogLogo } from '@/components/AutlogLogo'
import { CompanyAverageBars } from '@/components/panel/CompanyAverageBars'
import { EmptyPeriodMessage, PeriodFilter, type PeriodValue } from '@/components/panel/PeriodFilter'
import { PresenterLogoutButton } from '@/components/PresenterLogoutButton'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useRealtime } from '@/hooks/use-realtime'
import {
  COMPANIES,
  formatScore,
  INDICATORS,
  isCompany,
  type Company,
  type IndicatorKey,
} from '@/lib/quiz'
import { barChartColors, rankSummaries, rankedWithTies, summarizeResponses } from '@/lib/quiz-panel'
import { isInstantInRange, todayInBrasilia } from '@/lib/quiz-period'
import { cn } from '@/lib/utils'
import {
  listQuizResponses,
  QUIZ_RESPONSES_COLLECTION,
  type QuizResponse,
} from '@/services/quiz-responses'

const COMPANY_COLORS: Record<Company, string> = {
  Mundial: 'hsl(var(--chart-1))',
  Zenatur: 'hsl(var(--chart-2))',
  PierServ: 'hsl(var(--chart-3))',
  Autlog: 'hsl(var(--chart-4))',
}

function PresenterSkeleton() {
  return (
    <div className="space-y-6" aria-label="Carregando resultados">
      <div className="grid gap-5 md:grid-cols-3">
        <Skeleton className="h-52 rounded-3xl md:col-span-2" />
        <Skeleton className="h-52 rounded-3xl" />
        <Skeleton className="h-40 rounded-3xl md:col-span-2" />
      </div>
      <Skeleton className="h-80 rounded-3xl" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COMPANIES.map((company) => (
          <Skeleton key={company} className="h-40 rounded-3xl" />
        ))}
      </div>
    </div>
  )
}

function GrowthPotentialCard({ summaries }: { summaries: ReturnType<typeof summarizeResponses> }) {
  const ranked = rankSummaries(summaries)
  const leaders = ranked.filter(
    (summary) =>
      summary.count > 0 && Math.abs(summary.totalAverage - ranked[0].totalAverage) < 0.05,
  )
  const hasLeader = leaders.length > 0

  return (
    <Card className="rounded-3xl border-border/80 bg-card shadow-subtle">
      <CardContent className="flex h-full flex-col justify-center p-6 sm:p-8">
        <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
          <Trophy aria-hidden="true" />
        </span>
        <p className="mt-5 text-sm font-extrabold uppercase tracking-[0.15em] text-primary">
          Potencial de Crescimento
        </p>
        {hasLeader ? (
          <>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-foreground">
              {leaders.map((summary) => summary.company).join(' e ')}
            </h2>
            {leaders.length > 1 && (
              <p className="mt-1 text-sm font-bold uppercase tracking-[0.12em] text-amber-700">
                Empate na liderança
              </p>
            )}
            <p className="mt-2 text-muted-foreground">
              Empresa com a maior pontuação total no período.
            </p>
            <p className="mt-5 text-4xl font-extrabold text-primary">
              {formatScore(leaders[0].totalAverage)}{' '}
              <span className="text-base font-semibold">/ 100</span>
            </p>
          </>
        ) : (
          <>
            <h2 className="mt-2 text-xl font-extrabold">Aguardando respostas</h2>
            <p className="mt-2 text-muted-foreground">
              O destaque aparecerá após a primeira avaliação no período.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export default function Presenter() {
  const [responses, setResponses] = useState<QuizResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [qrCode, setQrCode] = useState('')
  const [copied, setCopied] = useState(false)
  const [period, setPeriod] = useState<PeriodValue>(() => {
    const today = todayInBrasilia()
    return { from: today, to: today }
  })
  const quizUrl = typeof window === 'undefined' ? '' : `${window.location.origin}/`

  const applyRealtimeEvent = useCallback((action: string, record: QuizResponse) => {
    if (!isCompany(String(record.company))) return

    setResponses((current) => {
      if (action === 'delete') {
        return current.filter((response) => response.id !== record.id)
      }

      const index = current.findIndex((response) => response.id === record.id)
      if (index === -1) return [...current, record]
      const next = [...current]
      next[index] = record
      return next
    })
  }, [])

  const loadResponses = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true)
    setError('')
    try {
      setResponses(await listQuizResponses())
    } catch {
      setError('Não foi possível carregar os resultados. Tente novamente.')
    } finally {
      if (!silent) setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    document.title = 'Painel ao vivo | Matriz de Relevância'
    void loadResponses()
  }, [loadResponses])

  useEffect(() => {
    if (!quizUrl) return
    QRCode.toDataURL(quizUrl, {
      width: 512,
      margin: 1,
      color: { dark: '#0052A5', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    })
      .then(setQrCode)
      .catch(() => setQrCode(''))
  }, [quizUrl])

  const handleRealtimeEvent = useCallback(
    (event: { action: string; record: QuizResponse }) => {
      applyRealtimeEvent(event.action, event.record)
    },
    [applyRealtimeEvent],
  )

  useRealtime<QuizResponse>(QUIZ_RESPONSES_COLLECTION, handleRealtimeEvent)

  const periodResponses = useMemo(
    () =>
      responses.filter((response) => isInstantInRange(response.created, period.from, period.to)),
    [responses, period],
  )

  const summaries = useMemo(() => summarizeResponses(periodResponses), [periodResponses])
  const ranked = useMemo(() => rankedWithTies(summaries), [summaries])
  const hasScored = summaries.some((summary) => summary.count > 0)

  const topRank = ranked[0]?.summary
  const bottomRank = ranked[ranked.length - 1]?.summary
  const lastPlace = useMemo(() => {
    const scored = ranked.filter((entry) => entry.summary.count > 0)
    if (scored.length === 0) return null
    const last = scored[scored.length - 1]
    // Últimas empatadas: todas com a mesma pontuação da última colocação.
    return {
      companies: scored
        .filter((entry) => Math.abs(entry.summary.totalAverage - last.summary.totalAverage) < 0.05)
        .map((entry) => entry.summary.company),
      score: last.summary.totalAverage,
    }
  }, [ranked])

  const tieCountOfTop = ranked[0]?.positionTieCount ?? 1
  const totalResponses = periodResponses.length
  // Um participante avalia as quatro empresas: contamos pessoas distintas pelo nome.
  const totalParticipants = new Set(
    periodResponses.map((response) =>
      (response.participant_name ?? response.id).trim().toLocaleLowerCase('pt-BR'),
    ),
  ).size

  const chartData = INDICATORS.map((indicator) => ({
    indicator: indicator.shortLabel,
    ...Object.fromEntries(
      summaries.map((summary) => [
        summary.company,
        Number(summary.averages[indicator.key].toFixed(1)),
      ]),
    ),
  }))

  async function copyQuizLink() {
    try {
      await navigator.clipboard.writeText(quizUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="soft-grid min-h-[calc(100dvh-5rem)]">
      <section className="hero-glow text-primary-foreground">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-9 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:py-11">
          <div>
            <div className="mb-4 hidden lg:block">
              <AutlogLogo inverse />
            </div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-white/75">
              Apresentador · atualização em tempo real
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Resultados ao vivo
            </h1>
            <p className="mt-3 max-w-2xl text-white/85">
              Médias das avaliações de Mundial, Zenatur, PierServ e Autlog nos cinco indicadores da
              matriz de relevância.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 backdrop-blur">
            <span className="relative flex size-3" aria-hidden="true">
              <span className="absolute inline-flex size-full rounded-full bg-emerald-300 opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex size-3 rounded-full bg-emerald-300" />
            </span>
            <div>
              <span className="block text-xs font-bold uppercase tracking-[0.14em] text-white/70">
                Painel conectado
              </span>
              <strong>
                {totalParticipants} {totalParticipants === 1 ? 'participante' : 'participantes'}
              </strong>
            </div>
          </div>
          <PresenterLogoutButton />
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
        {isLoading ? (
          <PresenterSkeleton />
        ) : error ? (
          <Card className="rounded-3xl border-destructive/30 bg-card">
            <CardContent className="flex min-h-64 flex-col items-center justify-center p-8 text-center">
              <AlertCircle className="size-10 text-destructive" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-extrabold">Resultados indisponíveis</h2>
              <p role="alert" className="mt-2 text-muted-foreground">
                {error}
              </p>
              <Button
                type="button"
                className="mt-6 rounded-xl"
                onClick={() => void loadResponses()}
              >
                <RefreshCw aria-hidden="true" />
                Tentar novamente
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card className="rounded-3xl border-border/80 bg-card shadow-subtle">
              <CardContent className="p-5 sm:p-6">
                <PeriodFilter value={period} onChange={setPeriod} />
                <p className="mt-3 text-sm text-muted-foreground">
                  O período aplica-se à Matriz de Relevância, ao ranking e ao gráfico de médias.
                </p>
                {!hasScored && (
                  <p role="status" className="mt-2 text-sm font-semibold text-amber-700">
                    Nenhuma avaliação concluída no período selecionado
                  </p>
                )}
              </CardContent>
            </Card>
            <div className="grid gap-5 lg:grid-cols-[1fr_21rem]">
              <Card className="overflow-hidden rounded-3xl border-border/80 bg-card shadow-subtle">
                <CardContent className="grid h-full gap-6 p-6 sm:grid-cols-[1fr_auto] sm:p-8">
                  <div className="flex flex-col justify-center">
                    <div className="flex items-center gap-2 text-primary">
                      <Users className="size-5" aria-hidden="true" />
                      <p className="text-sm font-extrabold uppercase tracking-[0.16em]">
                        Participe agora
                      </p>
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                      Escaneie o QR Code ou acesse o link
                    </h2>
                    <p className="mt-2 text-muted-foreground">
                      Abra no celular, escolha uma empresa e envie sua avaliação.
                    </p>
                    <div className="mt-6 flex min-w-0 flex-col gap-3 sm:flex-row">
                      <div className="min-w-0 flex-1 rounded-xl border bg-background px-4 py-3 font-mono text-sm font-semibold text-foreground break-all">
                        {quizUrl}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="min-h-11 rounded-xl"
                        onClick={copyQuizLink}
                      >
                        {copied ? <Check aria-hidden="true" /> : <Clipboard aria-hidden="true" />}
                        {copied ? 'Link copiado' : 'Copiar link'}
                      </Button>
                      <Button asChild className="min-h-11 rounded-xl">
                        <a href={quizUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink aria-hidden="true" />
                          Abrir quiz <span className="sr-only">(abre em nova aba)</span>
                        </a>
                      </Button>
                    </div>
                  </div>
                  <div className="mx-auto grid size-48 place-items-center rounded-2xl border bg-white p-3 shadow-sm sm:mx-0">
                    {qrCode ? (
                      <img
                        src={qrCode}
                        alt={`QR Code para acessar ${quizUrl}`}
                        width={512}
                        height={512}
                        className="size-full"
                      />
                    ) : (
                      <Loader2
                        className="size-8 animate-spin text-primary"
                        aria-label="Gerando QR Code"
                      />
                    )}
                  </div>
                </CardContent>
              </Card>

              <GrowthPotentialCard summaries={summaries} />
            </div>

            {!hasScored ? (
              <EmptyPeriodMessage />
            ) : (
              <>
                <Card className="rounded-3xl border-border/80 bg-card shadow-subtle">
                  <CardContent className="p-5 sm:p-8">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary">
                          Matriz de Relevância no período
                        </p>
                        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight">
                          Média por empresa
                        </h2>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Barras da maior para a menor média (0 a 100)
                      </p>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                      {totalResponses === 0
                        ? 'Ainda não há respostas no período.'
                        : `${totalResponses} avaliações no período; a barra mostra a média de pontos de cada empresa.`}
                    </p>
                    <div className="mt-6">
                      <CompanyAverageBars
                        summaries={summaries}
                        colors={barChartColors(summaries)}
                      />
                    </div>
                  </CardContent>
                </Card>

                <section aria-labelledby="ranking-title">
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary">
                        Ranking ao vivo
                      </p>
                      <h2
                        id="ranking-title"
                        className="mt-1 font-display text-2xl font-extrabold tracking-tight"
                      >
                        Pontuação total
                      </h2>
                    </div>
                    <span className="rounded-full bg-secondary px-4 py-2 text-sm font-bold text-secondary-foreground">
                      {totalResponses} {totalResponses === 1 ? 'resposta' : 'respostas'}
                    </span>
                  </div>

                  <ol role="list" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {ranked.map((entry) => {
                      const { summary, position, positionTieCount } = entry
                      const isTop = position === 1 && summary.count > 0
                      const isSilver = position === 2 && summary.count > 0
                      const isBronze = position === 3 && summary.count > 0
                      // Última(s) colocada(s): mesmo valor da pior pontuação com respostas.
                      const isInLastGroup =
                        lastPlace !== null &&
                        lastPlace.companies.includes(summary.company) &&
                        !isTop
                      return (
                        <li key={summary.company} className={cn(isInLastGroup && 'relative')}>
                          <Card
                            className={cn(
                              'h-full rounded-3xl border-border/80 bg-card shadow-subtle',
                              isInLastGroup && 'border-red-300 bg-red-50',
                            )}
                          >
                            <CardContent className="p-6">
                              <div className="flex items-center justify-between">
                                <span
                                  className={cn(
                                    'grid size-9 place-items-center rounded-xl bg-secondary font-extrabold text-primary',
                                    isTop && 'bg-primary text-primary-foreground',
                                  )}
                                >
                                  {position}º
                                  {positionTieCount > 1 && (
                                    <span className="sr-only"> (empatada)</span>
                                  )}
                                </span>
                                {isTop ? (
                                  <Trophy
                                    className="size-5 text-amber-600"
                                    aria-label={
                                      positionTieCount > 1
                                        ? 'Liderança empatada'
                                        : 'Maior pontuação'
                                    }
                                  />
                                ) : (
                                  <span className="flex items-center gap-1">
                                    {isSilver && (
                                      <Medal
                                        className="size-5 text-slate-400"
                                        aria-label={
                                          positionTieCount > 1
                                            ? 'Empatada em 2º lugar: medalha de prata'
                                            : 'Medalha de prata'
                                        }
                                      />
                                    )}
                                    {isBronze && (
                                      <>
                                        <Medal
                                          className="size-5 text-amber-700"
                                          aria-label={
                                            positionTieCount > 1
                                              ? 'Empatada em 3º lugar: medalha de bronze'
                                              : 'Medalha de bronze'
                                          }
                                        />
                                        <Frown
                                          className="size-5 text-red-500"
                                          aria-label="Carinha triste: risco de perda"
                                        />
                                      </>
                                    )}
                                  </span>
                                )}
                              </div>
                              <h3 className="mt-5 text-xl font-extrabold">{summary.company}</h3>
                              <p className="mt-3">
                                <strong className="font-display text-4xl text-primary">
                                  {formatScore(summary.totalAverage)}
                                </strong>
                                <span className="text-muted-foreground"> / 100</span>
                              </p>
                              <p className="mt-3 text-sm font-semibold text-muted-foreground">
                                {summary.count}{' '}
                                {summary.count === 1 ? 'participante' : 'participantes'}
                              </p>
                              {isInLastGroup && (
                                <p className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-900">
                                  <Frown className="size-4" aria-hidden="true" />
                                  Maior risco de perda
                                </p>
                              )}
                            </CardContent>
                          </Card>
                        </li>
                      )
                    })}
                  </ol>
                </section>

                <Card className="rounded-3xl border-border/80 bg-card shadow-subtle">
                  <CardContent className="p-5 sm:p-8">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-primary">
                          Comparativo por indicador
                        </p>
                        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight">
                          Médias das empresas
                        </h2>
                      </div>
                      <p className="text-sm text-muted-foreground">Escala de 0 a 20 pontos</p>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                      {totalResponses === 0
                        ? 'Ainda não há respostas. As linhas serão exibidas assim que uma avaliação chegar.'
                        : `${totalResponses} avaliações recebidas; as linhas mostram a média em cada indicador.`}
                    </p>
                    <div
                      className="mt-6 h-[26rem] w-full"
                      role="img"
                      aria-label="Gráfico de linha com a média de cada indicador por empresa"
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={chartData}
                          margin={{ top: 16, right: 8, left: -12, bottom: 56 }}
                        >
                          <CartesianGrid
                            stroke="hsl(var(--border))"
                            strokeDasharray="4 4"
                            vertical={false}
                          />
                          <XAxis
                            dataKey="indicator"
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                            interval={0}
                            angle={-18}
                            textAnchor="end"
                          />
                          <YAxis
                            domain={[0, 20]}
                            ticks={[0, 5, 10, 15, 20]}
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            cursor={{ stroke: 'hsl(var(--border))', strokeWidth: 1 }}
                            contentStyle={{
                              borderRadius: '12px',
                              borderColor: 'hsl(var(--border))',
                            }}
                            formatter={(value) => [`${formatScore(Number(value))} / 20`, 'Média']}
                          />
                          <Legend
                            verticalAlign="top"
                            align="right"
                            wrapperStyle={{ paddingBottom: 20 }}
                          />
                          {COMPANIES.map((company) => (
                            <Line
                              key={company}
                              type="monotone"
                              dataKey={company}
                              stroke={COMPANY_COLORS[company]}
                              strokeWidth={2.5}
                              dot={{ r: 3, strokeWidth: 2 }}
                              activeDot={{ r: 5 }}
                            />
                          ))}
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            <Card className="rounded-3xl border-border/80 bg-card shadow-subtle">
              <CardContent className="p-5 sm:p-8">
                <h2 className="font-display text-2xl font-extrabold tracking-tight">
                  Detalhamento das médias
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Os mesmos valores do gráfico em formato de tabela, ordenados da maior para a menor
                  média total.
                </p>
                <div className="mt-5 overflow-x-auto rounded-2xl border">
                  <table className="w-full min-w-[46rem] border-collapse text-sm">
                    <caption className="sr-only">
                      Média dos cinco indicadores e total por empresa
                    </caption>
                    <thead className="bg-secondary/70">
                      <tr>
                        <th scope="col" className="px-4 py-3 text-left font-extrabold">
                          Empresa
                        </th>
                        {INDICATORS.map((indicator) => (
                          <th
                            key={indicator.key}
                            scope="col"
                            className="px-3 py-3 text-center font-extrabold"
                          >
                            {indicator.shortLabel}
                          </th>
                        ))}
                        <th scope="col" className="px-4 py-3 text-center font-extrabold">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {rankSummaries(summaries).map((summary) => (
                        <tr
                          key={summary.company}
                          className={cn(
                            lastPlace?.companies.includes(summary.company) && 'bg-red-50',
                          )}
                        >
                          <th scope="row" className="px-4 py-3 text-left font-extrabold">
                            {summary.company}
                          </th>
                          {INDICATORS.map((indicator) => (
                            <td key={indicator.key} className="px-3 py-3 text-center">
                              {formatScore(summary.averages[indicator.key])}
                            </td>
                          ))}
                          <td className="px-4 py-3 text-center font-extrabold text-primary">
                            {formatScore(summary.totalAverage)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
        <p role="status" className="sr-only">
          {copied ? 'Link copiado.' : ''}{' '}
          {!isLoading && !error && !hasScored
            ? 'Nenhuma avaliação concluída no período selecionado'
            : ''}
        </p>
        <p role="status" className="sr-only"></p>
      </div>
    </div>
  )
}
