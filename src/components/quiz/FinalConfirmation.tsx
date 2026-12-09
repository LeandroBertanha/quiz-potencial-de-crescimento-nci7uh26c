import type { RefObject } from 'react'
import { CheckCircle2, Target } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { calculateTotal, COMPANIES, type Company, type ScoreValues } from '@/lib/quiz'

interface FinalConfirmationProps {
  participantName: string
  results: Partial<Record<Company, ScoreValues>>
  onRestart: () => void
  headingRef: RefObject<HTMLHeadingElement>
}

export function FinalConfirmation({
  participantName,
  results,
  onRestart,
  headingRef,
}: FinalConfirmationProps) {
  return (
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
            ref={headingRef}
            tabIndex={-1}
            className="mt-2 font-display text-3xl font-extrabold tracking-tight focus:outline-none sm:text-4xl"
          >
            Obrigado, {participantName}!
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/85">
            Você avaliou as {COMPANIES.length} empresas e suas respostas já entraram no painel ao
            vivo.
          </p>
        </div>

        <CardContent className="p-6 sm:p-9">
          <h2 className="font-display text-xl font-extrabold">Resultado prévio</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {participantName}, esta é a sua pontuação em cada empresa:
          </p>
          <ul role="list" className="mt-4 divide-y rounded-2xl border bg-background px-5">
            {COMPANIES.map((company) => {
              const scores = results[company]
              return (
                <li key={company} className="flex items-center justify-between gap-4 py-4">
                  <span className="text-sm font-semibold sm:text-base">{company}</span>
                  <span className="shrink-0 rounded-lg bg-secondary px-3 py-1.5 font-extrabold text-primary">
                    {scores ? calculateTotal(scores) : 0} / 100
                  </span>
                </li>
              )
            })}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="min-h-12 rounded-xl"
              onClick={onRestart}
            >
              <Target aria-hidden="true" />
              Fazer uma nova avaliação
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
