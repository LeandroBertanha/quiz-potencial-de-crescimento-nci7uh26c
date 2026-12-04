import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Check,
  Clipboard,
  ExternalLink,
  Loader2,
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
import { cn } from '@/lib/utils'
import {
  listQuizResponses,
  QUIZ_RESPONSES_COLLECTION,
  type QuizResponse,
} from '@/services/quiz-responses'

interface CompanySummary {
  company: Company
  count: number
  averages: Record<IndicatorKey, number>
  totalAverage: number
}

const COMPANY_COLORS: Record<Company, string> = {
  Mundial: 'hsl(var(--chart-1))',
  Zenatur: 'hsl(var(--chart-2))',
  PierServ: 'hsl(var(--chart-3))',
  Autlog: 'hsl(var(--chart-4))',
}

function summarizeResponses(responses: QuizResponse[]): CompanySummary[] {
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

function PresenterSkeleton() {
  return (
    <div className="space-y-6" aria-label="Carregando resultados">
      <div className="grid gap-5 md:grid-cols-3">
        <Skeleton className="h-52 rounded-3xl md:col-span-2" />
        <Skeleton className="h-52 rounded-3xl" />
      </div>
      <Skeleton className="h-80 rounded-3xl" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {COMPANIES.map((company) => (
          <Skeleton key={company} className="h-40 rounded-3xl" />
        ))}
      </div>
    </div>
  )
}

export default function Presenter() {
  const [responses, setResponses] = useState<QuizResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [qrCode, setQrCode] = useState('')
  const [copied, setCopied] = useState(false)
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
    document.title = 'Painel ao vivo | Potencial de Crescimento'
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

  const summaries = useMemo(() => summarizeResponses(responses), [responses])
  const ranked = useMemo(
    () => [...summaries].sort((a, b) => b.totalAverage - a.totalAverage || b.count - a.count),
    [summaries],
  )
  const scoredCompanies = summaries.filter((summary) => summary.count > 0)
  const needsImprovement =
    scoredCompanies.length === 0
      ? null
      : scoredCompanies.reduce((lowest, company) =>
          company.totalAverage < lowest.totalAverage ? company : lowest,
        )
  const totalResponses = responses.length
  // Um participante avalia as quatro empresas: contamos pessoas distintas pelo nome.
  const totalParticipants = new Set(
    responses.map((response) =>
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
              Médias das avaliações de Mundial, Zenatur, PierServ e Autlog nos cinco indicadores de
              crescimento.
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

              <Card
                className={cn(
                  'rounded-3xl border-border/80 bg-card shadow-subtle',
                  needsImprovement && 'border-amber-400/70 bg-amber-50',
                )}
              >
                <CardContent className="flex h-full flex-col justify-center p-6 sm:p-8">
                  <span className="grid size-11 place-items-center rounded-xl bg-amber-100 text-amber-800">
                    <AlertCircle aria-hidden="true" />
                  </span>
                  <p className="mt-5 text-sm font-extrabold uppercase tracking-[0.15em] text-amber-800">
                    Maior oportunidade
                  </p>
                  {needsImprovement ? (
                    <>
                      <h2 className="mt-2 font-display text-3xl font-extrabold text-foreground">
                        {needsImprovement.company}
                      </h2>
                      <p className="mt-2 text-muted-foreground">
                        É a empresa que mais precisa melhorar neste momento.
                      </p>
                      <p className="mt-5 text-4xl font-extrabold text-amber-800">
                        {formatScore(needsImprovement.totalAverage)}{' '}
                        <span className="text-base font-semibold">/ 100</span>
                      </p>
                    </>
                  ) : (
                    <>
                      <h2 className="mt-2 text-xl font-extrabold">Aguardando respostas</h2>
                      <p className="mt-2 text-muted-foreground">
                        O destaque aparecerá após a primeira avaliação.
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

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
                        contentStyle={{ borderRadius: '12px', borderColor: 'hsl(var(--border))' }}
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
                {ranked.map((summary, index) => {
                  const isLowest = needsImprovement?.company === summary.company
                  return (
                    <li key={summary.company}>
                      <Card
                        className={cn(
                          'h-full rounded-3xl border-border/80 bg-card shadow-subtle',
                          isLowest && 'border-amber-400 bg-amber-50',
                        )}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <span
                              className={cn(
                                'grid size-9 place-items-center rounded-xl bg-secondary font-extrabold text-primary',
                                index === 0 &&
                                  summary.count > 0 &&
                                  'bg-primary text-primary-foreground',
                              )}
                            >
                              {index + 1}º
                            </span>
                            {index === 0 && summary.count > 0 ? (
                              <Trophy
                                className="size-5 text-amber-600"
                                aria-label="Maior pontuação"
                              />
                            ) : isLowest ? (
                              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                                Precisa melhorar
                              </span>
                            ) : null}
                          </div>
                          <h3 className="mt-5 text-xl font-extrabold">{summary.company}</h3>
                          <p className="mt-3">
                            <strong className="font-display text-4xl text-primary">
                              {formatScore(summary.totalAverage)}
                            </strong>
                            <span className="text-muted-foreground"> / 100</span>
                          </p>
                          <p className="mt-3 text-sm font-semibold text-muted-foreground">
                            {summary.count} {summary.count === 1 ? 'participante' : 'participantes'}
                          </p>
                        </CardContent>
                      </Card>
                    </li>
                  )
                })}
              </ol>
            </section>

            <Card className="rounded-3xl border-border/80 bg-card shadow-subtle">
              <CardContent className="p-5 sm:p-8">
                <h2 className="font-display text-2xl font-extrabold tracking-tight">
                  Detalhamento das médias
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Os mesmos valores do gráfico em formato de tabela.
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
                      {summaries.map((summary) => (
                        <tr
                          key={summary.company}
                          className={cn(
                            needsImprovement?.company === summary.company && 'bg-amber-50',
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
          {copied ? 'Link do quiz copiado.' : ''}
        </p>
      </div>
    </div>
  )
}
