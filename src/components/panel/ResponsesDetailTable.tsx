import { formatScore, INDICATORS } from '@/lib/quiz'
import type { QuizResponse } from '@/services/quiz-responses'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

/**
 * Tabela com as respostas individuais do período: participante, empresa,
 * notas dos cinco indicadores e pontuação total. Mais recentes primeiro.
 */
export function ResponsesDetailTable({ responses }: { responses: QuizResponse[] }) {
  const sorted = [...responses].sort((a, b) => b.created.localeCompare(a.created))

  return (
    <Table>
      <TableCaption className="sr-only">
        Respostas individuais do período selecionado, das mais recentes para as mais antigas.
      </TableCaption>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead scope="col" className="whitespace-nowrap">
            Participante
          </TableHead>
          <TableHead scope="col" className="whitespace-nowrap">
            Empresa
          </TableHead>
          {INDICATORS.map((indicator) => (
            <TableHead key={indicator.key} scope="col" className="min-w-28 text-right">
              {indicator.label}
            </TableHead>
          ))}
          <TableHead scope="col" className="whitespace-nowrap text-right">
            Total (0 a 100)
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((response) => (
          <TableRow key={response.id}>
            <TableCell className="whitespace-nowrap font-semibold">
              {response.participant_name?.trim() || '—'}
            </TableCell>
            <TableCell className="whitespace-nowrap font-extrabold">{response.company}</TableCell>
            {INDICATORS.map((indicator) => (
              <TableCell key={indicator.key} className="text-right tabular-nums">
                {formatScore(Number(response[indicator.key] ?? 0))}
              </TableCell>
            ))}
            <TableCell className="text-right font-display text-base font-extrabold tabular-nums text-primary">
              {formatScore(Number(response.total ?? 0))}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
