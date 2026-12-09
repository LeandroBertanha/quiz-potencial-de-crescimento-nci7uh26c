import { Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

/**
 * Card com a quantidade de pessoas distintas que realizaram a pesquisa no período.
 * O número vem de quem chama (contagem de participantes distintos pelo nome).
 */
export function ParticipantsCountCard({ count }: { count: number }) {
  return (
    <Card className="rounded-3xl border-border/80 bg-card shadow-subtle">
      <CardContent className="flex h-full flex-col justify-center p-6 sm:p-8">
        <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
          <Users aria-hidden="true" />
        </span>
        <p className="mt-5 text-sm font-extrabold uppercase tracking-[0.15em] text-primary">
          Pessoas na pesquisa
        </p>
        <p className="mt-3 font-display text-4xl font-extrabold text-foreground">
          {count}{' '}
          <span className="text-base font-semibold text-muted-foreground">
            {count === 1 ? 'participante' : 'participantes'}
          </span>
        </p>
        <p className="mt-2 text-muted-foreground">
          Pessoas distintas que avaliaram as empresas no período selecionado.
        </p>
      </CardContent>
    </Card>
  )
}
