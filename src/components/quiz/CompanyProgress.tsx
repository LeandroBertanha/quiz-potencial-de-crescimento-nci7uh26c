import type { RefObject } from 'react'
import { Building2, CheckCircle2, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { COMPANIES, type Company, type ScoreValues } from '@/lib/quiz'

interface CompanyProgressProps {
  participantName: string
  results: Partial<Record<Company, ScoreValues>>
  onSelect: (company: Company) => void
  headingRef: RefObject<HTMLHeadingElement>
}

export function CompanyProgress({
  participantName,
  results,
  onSelect,
  headingRef,
}: CompanyProgressProps) {
  const evaluatedCount = COMPANIES.filter((company) => Boolean(results[company])).length

  return (
    <section className="mx-auto max-w-3xl">
      <Card className="rounded-[2rem] border-border/80 bg-card shadow-elevation">
        <CardContent className="p-6 sm:p-9">
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary">
            {evaluatedCount} de {COMPANIES.length} empresas avaliadas
          </p>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="mt-3 font-display text-3xl font-extrabold tracking-tight focus:outline-none sm:text-4xl"
          >
            Escolha a próxima empresa
          </h1>
          <p className="mt-3 text-muted-foreground">
            {participantName}, avalie cada empresa uma vez. A pesquisa termina quando as quatro
            estiverem avaliadas.
          </p>

          <ul role="list" className="mt-8 grid gap-3 sm:grid-cols-2">
            {COMPANIES.map((company) => {
              const done = Boolean(results[company])
              return (
                <li key={company}>
                  {done ? (
                    <div className="flex min-h-16 items-center gap-3 rounded-xl border border-primary/30 bg-secondary/60 p-4 text-base font-bold">
                      <CheckCircle2 className="size-5 text-primary" aria-hidden="true" />
                      <span>{company}</span>
                      <span className="ml-auto text-sm font-semibold text-muted-foreground">
                        Já avaliada
                      </span>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      className="flex min-h-16 w-full items-center justify-start gap-3 rounded-xl p-4 text-base font-bold"
                      onClick={() => onSelect(company)}
                    >
                      <Building2 className="size-5 text-primary" aria-hidden="true" />
                      {company}
                      <ChevronRight className="ml-auto size-4" aria-hidden="true" />
                      <span className="sr-only">(avaliar agora)</span>
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </CardContent>
      </Card>
    </section>
  )
}
