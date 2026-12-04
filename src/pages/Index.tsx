import { useEffect, useId, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Loader2,
  Send,
  Sparkles,
  Target,
} from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { AutlogLogo } from '@/components/AutlogLogo'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import {
  calculateTotal,
  COMPANIES,
  DEFAULT_SCORES,
  INDICATORS,
  type Company,
  type ScoreValues,
} from '@/lib/quiz'
import { cn } from '@/lib/utils'
import { createQuizResponse } from '@/services/quiz-responses'

const participantSchema = z.object({
  participantName: z
    .string()
    .trim()
    .min(2, 'Informe seu nome com pelo menos 2 caracteres')
    .max(80, 'Informe um nome com até 80 caracteres'),
  company: z.enum(COMPANIES, { error: 'Escolha a empresa que você vai avaliar' }),
})

type ParticipantValues = z.infer<typeof participantSchema>
type Step = 'welcome' | 'quiz' | 'confirmation'

const COMPANY_DETAILS: Record<Company, string> = {
  Mundial: 'Avaliar a empresa Mundial',
  Zenatur: 'Avaliar a empresa Zenatur',
  PierServ: 'Avaliar a empresa PierServ',
  Autlog: 'Avaliar a empresa Autlog',
}

export default function Index() {
  const [step, setStep] = useState<Step>('welcome')
  const [participant, setParticipant] = useState<ParticipantValues | null>(null)
  const [scores, setScores] = useState<ScoreValues>(DEFAULT_SCORES)
  const [submittedScores, setSubmittedScores] = useState<ScoreValues | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)
  const headingId = useId()

  const form = useForm<ParticipantValues>({
    resolver: zodResolver(participantSchema),
    mode: 'onTouched',
    defaultValues: {
      participantName: '',
      company: undefined,
    },
  })

  useEffect(() => {
    document.title = 'Responder | Potencial de Crescimento'
  }, [])

  useEffect(() => {
    if (step === 'welcome') return
    stepHeadingRef.current?.focus({ preventScroll: true })
  }, [step])

  function startQuiz(values: ParticipantValues) {
    setParticipant({ ...values, participantName: values.participantName.trim() })
    setStep('quiz')
  }

  function changeScore(key: keyof ScoreValues, value: number[]) {
    setScores((current) => ({ ...current, [key]: value[0] ?? 0 }))
  }

  async function submitQuiz(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!participant || isSubmitting) return

    setSubmitError('')
    setIsSubmitting(true)
    try {
      await createQuizResponse({
        participantName: participant.participantName,
        company: participant.company,
        scores,
      })
      setSubmittedScores({ ...scores })
      setStep('confirmation')
    } catch {
      setSubmitError(
        'Não foi possível enviar sua avaliação. Confira sua conexão e tente novamente.',
      )
      toast.error('Sua avaliação ainda não foi enviada.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function restartQuiz() {
    form.reset({ participantName: '', company: undefined })
    setParticipant(null)
    setScores(DEFAULT_SCORES)
    setSubmittedScores(null)
    setSubmitError('')
    setStep('welcome')
  }

  return (
    <div className="soft-grid relative isolate overflow-hidden">
      <div className="pointer-events-none absolute -left-32 top-28 -z-10 size-80 rounded-full bg-accent/70 blur-3xl" />
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {step === 'welcome' && (
          <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
            <section className="hero-glow relative overflow-hidden rounded-[2rem] p-7 text-primary-foreground shadow-elevation sm:p-10 lg:min-h-[42rem] lg:p-12">
              <div className="absolute -right-16 -top-16 size-56 rounded-full border border-white/15" />
              <div className="absolute -right-5 -top-5 size-36 rounded-full border border-white/15" />
              <AutlogLogo inverse />
              <div className="mt-16 max-w-xl sm:mt-24">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-sm font-bold backdrop-blur">
                  <Sparkles className="size-4" aria-hidden="true" />
                  Quiz interativo
                </div>
                <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                  Potencial de Crescimento
                </h1>
                <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/90">
                  Sua percepção ajuda a identificar oportunidades e construir o próximo passo de
                  cada empresa.
                </p>
              </div>
              <div className="mt-12 grid gap-3 border-t border-white/20 pt-6 text-sm text-white/85 sm:grid-cols-3">
                <div>
                  <strong className="block text-2xl text-white">5</strong>
                  indicadores
                </div>
                <div>
                  <strong className="block text-2xl text-white">0–20</strong>
                  pontos cada
                </div>
                <div>
                  <strong className="block text-2xl text-white">2 min</strong>
                  para responder
                </div>
              </div>
            </section>

            <Card className="flex rounded-[2rem] border-border/80 bg-card shadow-elevation">
              <CardContent className="flex w-full flex-col justify-center p-6 sm:p-9 lg:p-11">
                <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary">
                  Vamos começar
                </p>
                <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Conte-nos quem vai avaliar
                </h2>
                <p className="mt-3 text-muted-foreground">
                  Você avaliará uma empresa. Campos com <span aria-hidden="true">*</span> são
                  obrigatórios.
                </p>

                <Form {...form}>
                  <form
                    noValidate
                    onSubmit={form.handleSubmit(startQuiz)}
                    className="mt-8 space-y-7"
                  >
                    <FormField
                      control={form.control}
                      name="participantName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Seu nome <span aria-hidden="true">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="text"
                              autoComplete="name"
                              enterKeyHint="next"
                              placeholder="Como podemos chamar você?"
                              className="min-h-12 rounded-xl bg-background px-4 text-base"
                              required
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="company"
                      render={({ field }) => (
                        <FormItem>
                          <fieldset>
                            <legend className="mb-3 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                              Empresa que você vai avaliar <span aria-hidden="true">*</span>
                            </legend>
                            <FormControl>
                              <RadioGroup
                                name={field.name}
                                value={field.value}
                                onValueChange={field.onChange}
                                ref={field.ref}
                                aria-required="true"
                                className="grid gap-3 sm:grid-cols-2"
                              >
                                {COMPANIES.map((company) => (
                                  <FormLabel
                                    key={company}
                                    htmlFor={`company-${company}`}
                                    className={cn(
                                      'relative flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border bg-background p-4 text-base font-bold transition-colors duration-200 hover:border-primary/60 hover:bg-secondary/60',
                                      field.value === company &&
                                        'border-primary bg-secondary ring-2 ring-primary/15',
                                    )}
                                  >
                                    <RadioGroupItem
                                      id={`company-${company}`}
                                      value={company}
                                      aria-label={COMPANY_DETAILS[company]}
                                    />
                                    <Building2 className="size-5 text-primary" aria-hidden="true" />
                                    {company}
                                    {field.value === company && (
                                      <Check
                                        className="ml-auto size-4 text-primary"
                                        aria-hidden="true"
                                      />
                                    )}
                                  </FormLabel>
                                ))}
                              </RadioGroup>
                            </FormControl>
                          </fieldset>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      size="lg"
                      className="min-h-12 w-full rounded-xl text-base font-bold"
                    >
                      Começar avaliação
                      <ArrowRight aria-hidden="true" />
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        )}

        {step === 'quiz' && participant && (
          <section className="mx-auto max-w-4xl">
            <div className="mb-7 flex flex-col gap-5 rounded-[1.75rem] bg-primary p-6 text-primary-foreground shadow-elevation sm:flex-row sm:items-end sm:justify-between sm:p-8">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-white/75">
                  Sua avaliação
                </p>
                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="mt-2 font-display text-3xl font-extrabold tracking-tight focus:outline-none sm:text-4xl"
                >
                  {participant.company}
                </h1>
                <p className="mt-2 text-white/85">
                  Olá, {participant.participantName}. Ajuste cada nota de 0 a 20.
                </p>
              </div>
              <div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 backdrop-blur">
                <span className="block text-xs font-bold uppercase tracking-[0.15em] text-white/75">
                  Total atual
                </span>
                <strong className="text-3xl">{calculateTotal(scores)}</strong>
                <span className="ml-1 text-white/75">/ 100</span>
              </div>
            </div>

            <form noValidate onSubmit={submitQuiz} aria-labelledby={headingId}>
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
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11 rounded-xl"
                  onClick={() => setStep('welcome')}
                >
                  <ArrowLeft aria-hidden="true" />
                  Voltar e ajustar dados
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
                      Enviar avaliação
                    </>
                  )}
                </Button>
              </div>
            </form>
          </section>
        )}

        {step === 'confirmation' && participant && submittedScores && (
          <section className="mx-auto max-w-3xl">
            <Card className="overflow-hidden rounded-[2rem] border-border/80 bg-card shadow-elevation">
              <div className="hero-glow px-6 py-10 text-center text-primary-foreground sm:px-10 sm:py-12">
                <span className="mx-auto grid size-16 place-items-center rounded-full border border-white/25 bg-white/15">
                  <CheckCircle2 className="size-9" aria-hidden="true" />
                </span>
                <p className="mt-5 text-sm font-bold uppercase tracking-[0.18em] text-white/75">
                  Resposta registrada
                </p>
                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="mt-2 font-display text-3xl font-extrabold tracking-tight focus:outline-none sm:text-4xl"
                >
                  Obrigado, {participant.participantName}!
                </h1>
                <p className="mx-auto mt-3 max-w-xl text-white/85">
                  Sua avaliação da {participant.company} já foi enviada e entrou no painel ao vivo.
                </p>
              </div>

              <CardContent className="p-6 sm:p-9">
                <div className="flex items-center justify-between rounded-2xl bg-secondary p-5">
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground">Pontuação total</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-primary">
                      {participant.company}
                    </p>
                  </div>
                  <div className="text-right">
                    <strong className="font-display text-4xl text-primary">
                      {calculateTotal(submittedScores)}
                    </strong>
                    <span className="text-muted-foreground"> / 100</span>
                  </div>
                </div>

                <h2 className="mt-8 font-display text-xl font-extrabold">Resumo das suas notas</h2>
                <ul role="list" className="mt-4 divide-y rounded-2xl border bg-background px-5">
                  {INDICATORS.map((indicator) => (
                    <li
                      key={indicator.key}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <span className="text-sm font-semibold sm:text-base">{indicator.label}</span>
                      <span className="shrink-0 rounded-lg bg-secondary px-3 py-1.5 font-extrabold text-primary">
                        {submittedScores[indicator.key]} / 20
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="min-h-12 rounded-xl"
                    onClick={restartQuiz}
                  >
                    <Target aria-hidden="true" />
                    Fazer uma nova avaliação
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>
        )}
      </div>
    </div>
  )
}
