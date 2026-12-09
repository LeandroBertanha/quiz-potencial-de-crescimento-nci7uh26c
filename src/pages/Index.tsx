import { useEffect, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Building2, Check, Sparkles } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { AutlogLogo } from '@/components/AutlogLogo'
import { CompanyProgress } from '@/components/quiz/CompanyProgress'
import { CompanyQuizForm } from '@/components/quiz/CompanyQuizForm'
import { FinalConfirmation } from '@/components/quiz/FinalConfirmation'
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
import { COMPANIES, type Company, type ScoreValues } from '@/lib/quiz'
import {
  clearQuizSession,
  getQuizStepForSession,
  isQuizComplete,
  loadQuizSession,
  saveQuizSession,
  type QuizSession,
  type QuizSessionStep,
} from '@/lib/quiz-session'
import { cn } from '@/lib/utils'
import { createQuizResponse } from '@/services/quiz-responses'

const participantSchema = z.object({
  participantName: z
    .string()
    .trim()
    .min(2, 'Informe seu nome com pelo menos 2 caracteres')
    .max(80, 'Informe um nome com até 80 caracteres'),
  company: z.enum(COMPANIES, { error: 'Escolha a primeira empresa que você vai avaliar' }),
})

type ParticipantValues = z.infer<typeof participantSchema>

const COMPANY_DETAILS_LABEL: Record<Company, string> = {
  Mundial: 'Avaliar a empresa Mundial',
  Zenatur: 'Avaliar a empresa Zenatur',
  PierServ: 'Avaliar a empresa PierServ',
  Autlog: 'Avaliar a empresa Autlog',
}

export default function Index() {
  const [initialSession] = useState<QuizSession | null>(() => loadQuizSession())
  const [step, setStep] = useState<QuizSessionStep | 'quiz'>(() =>
    getQuizStepForSession(initialSession),
  )
  const [session, setSession] = useState<QuizSession | null>(initialSession)
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)

  const form = useForm<ParticipantValues>({
    resolver: zodResolver(participantSchema),
    mode: 'onTouched',
    defaultValues: {
      participantName: '',
      company: undefined,
    },
  })

  useEffect(() => {
    document.title = 'Responder | Quiz Matriz de Relevância'
  }, [])

  useEffect(() => {
    if (step === 'welcome') return
    stepHeadingRef.current?.focus({ preventScroll: true })
  }, [step, currentCompany])

  function startQuiz(values: ParticipantValues) {
    const nextSession: QuizSession = {
      participantName: values.participantName.trim(),
      results: {},
    }
    saveQuizSession(nextSession)
    setSession(nextSession)
    setCurrentCompany(values.company)
    setSubmitError('')
    setStep('quiz')
  }

  function chooseCompany(company: Company) {
    if (!session || session.results[company]) return
    setCurrentCompany(company)
    setSubmitError('')
    setStep('quiz')
  }

  async function submitCompany(scores: ScoreValues) {
    if (!session || !currentCompany || isSubmitting) return
    if (session.results[currentCompany]) {
      setStep('pick')
      return
    }

    setSubmitError('')
    setIsSubmitting(true)
    try {
      await createQuizResponse({
        participantName: session.participantName,
        company: currentCompany,
        scores,
      })
      const nextSession: QuizSession = {
        participantName: session.participantName,
        results: { ...session.results, [currentCompany]: scores },
      }
      saveQuizSession(nextSession)
      setSession(nextSession)
      setCurrentCompany(null)
      setStep(isQuizComplete(nextSession.results) ? 'confirmation' : 'pick')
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
    clearQuizSession()
    form.reset({ participantName: '', company: undefined })
    setSession(null)
    setCurrentCompany(null)
    setSubmitError('')
    setStep('welcome')
  }

  const evaluatedCount = session ? Object.keys(session.results).length : 0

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
                  Quiz Matriz de Relevância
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
                  <strong className="block text-2xl text-white">4</strong>
                  empresas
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
                  Você avaliará todas as quatro empresas, uma por vez. Campos com{' '}
                  <span aria-hidden="true">*</span> são obrigatórios.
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
                              Primeira empresa a avaliar <span aria-hidden="true">*</span>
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
                                      aria-label={COMPANY_DETAILS_LABEL[company]}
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

        {step === 'pick' && session && (
          <CompanyProgress
            participantName={session.participantName}
            results={session.results}
            onSelect={chooseCompany}
            headingRef={stepHeadingRef}
          />
        )}

        {step === 'quiz' && session && currentCompany && (
          <CompanyQuizForm
            key={currentCompany}
            participantName={session.participantName}
            company={currentCompany}
            evaluatedCount={evaluatedCount}
            isSubmitting={isSubmitting}
            submitError={submitError}
            backLabel={evaluatedCount > 0 ? 'Voltar às empresas' : 'Voltar e ajustar dados'}
            onSubmit={submitCompany}
            onBack={() => {
              setSubmitError('')
              if (evaluatedCount > 0) {
                setCurrentCompany(null)
                setStep('pick')
              } else {
                restartQuiz()
              }
            }}
            headingRef={stepHeadingRef}
          />
        )}

        {step === 'confirmation' && session && isQuizComplete(session.results) && (
          <FinalConfirmation
            participantName={session.participantName}
            results={session.results}
            onRestart={restartQuiz}
            headingRef={stepHeadingRef}
          />
        )}
      </div>
    </div>
  )
}
