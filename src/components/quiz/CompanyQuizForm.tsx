import { useId, useState, type FormEvent, type RefObject } from 'react'
import { ArrowLeft, Loader2, Send } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import {
  calculateTotal,
  COMPANIES,
  DEFAULT_SCORES,
  INDICATORS,
  type Company,
  type ScoreValues,
} from '@/lib/quiz'

interface CompanyQuizFormProps {
  participantName: string
  company: Company
  evaluatedCount: number
  isSubmitting: boolean
  submitError: string
  backLabel: string
  onSubmit: (scores: ScoreValues) => void
  onBack: () => void
  headingRef: RefObject<HTMLHeadingElement>
}

export function CompanyQuizForm({
  participantName,
  company,
  evaluatedCount,
  isSubmitting,
  submitError,
  backLabel,
  onSubmit,
  onBack,
  headingRef,
}: CompanyQuizFormProps) {
  const [scores, setScores] = useState<ScoreValues>(DEFAULT_SCORES)
  const headingId = useId()

  function changeScore(key: keyof ScoreValues, value: number[]) {
    setScores((current) => ({ ...current, [key]: value[0] ?? 0 }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    onSubmit({ ...scores })
  }

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-7 flex flex-col gap-5 rounded-[1.75rem] bg-primary p-6 text-primary-foreground shadow-elevation sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-white/75">
            Empresa {evaluatedCount + 1} de {COMPANIES.length}
          </p>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="mt-2 font-display text-3xl font-extrabold tracking-tight focus:outline-none sm:text-4xl"
          >
            {company}
          </h1>
          <p className="mt-2 text-white/85">Olá, {participantName}. Ajuste cada nota de 0 a 20.</p>
        </div>
        <div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 backdrop-blur">
          <span className="block text-xs font-bold uppercase tracking-[0.15em] text-white/75">
            Total atual
          </span>
          <strong className="text-3xl">{calculateTotal(scores)}</strong>
          <span className="ml-1 text-white/75">/ 100</span>
        </div>
      </div>

      <form noValidate onSubmit={handleSubmit} aria-labelledby={headingId}>
        <h2 id={headingId} className="sr-only">
          Notas dos cinco indicadores
        </h2>
        <ol role="list" className="space-y-4">
          {INDICATORS.map((indicator, index) => {
            const value = scores[indicator.key]
            return (
              <li key={indicator.key}>
                <Card className="rounded-2xl border-border/80 bg-card shadow-subtle transition-transform duration-200 motion-safe:hover:-translate-y-0.5">
                  <CardContent className="p-5 sm:p-6">
                    <div className="flex items-start gap-4">
                      <span
                        className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary text-sm font-extrabold text-primary"
                        aria-hidden="true"
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <label
                              htmlFor={`score-${indicator.key}`}
                              className="text-base font-extrabold text-foreground sm:text-lg"
                            >
                              {indicator.label}
                            </label>
                            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                              {indicator.description}
                            </p>
                          </div>
                          <output
                            htmlFor={`score-${indicator.key}`}
                            className="flex w-fit shrink-0 items-baseline rounded-xl bg-primary px-3 py-2 font-extrabold text-primary-foreground"
                            aria-live="polite"
                          >
                            <span className="text-2xl">{value}</span>
                            <span className="ml-1 text-xs text-white/80">/ 20</span>
                          </output>
                        </div>
                        <Slider
                          id={`score-${indicator.key}`}
                          name={indicator.key}
                          min={0}
                          max={20}
                          step={1}
                          value={[value]}
                          onValueChange={(nextValue) => changeScore(indicator.key, nextValue)}
                          aria-label={`${indicator.label}: ${value} de 20`}
                          className="mt-7 py-2"
                        />
                        <div
                          className="mt-1 flex justify-between text-xs font-semibold text-muted-foreground"
                          aria-hidden="true"
                        >
                          <span>0 · precisa evoluir</span>
                          <span>20 · excelente</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ol>

        {submitError && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-semibold text-destructive"
          >
            {submitError}
          </p>
        )}

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button type="button" variant="ghost" className="min-h-11 rounded-xl" onClick={onBack}>
            <ArrowLeft aria-hidden="true" />
            {backLabel}
          </Button>
          <Button
            type="submit"
            size="lg"
            aria-disabled={isSubmitting}
            className="min-h-12 rounded-xl px-7 text-base font-bold"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Enviando avaliação…
              </>
            ) : (
              <>
                <Send aria-hidden="true" />
                Enviar avaliação de {company}
              </>
            )}
          </Button>
        </div>
      </form>
    </section>
  )
}
