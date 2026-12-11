import { useState, type MouseEvent } from 'react'
import { Loader2, Trash2 } from 'lucide-react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { formatPeriodLabel } from '@/lib/quiz-period'
import { clearQuizResponsesInPeriod } from '@/services/quiz-responses'

import type { PeriodValue } from './PeriodFilter'

interface ClearPeriodButtonProps {
  period: PeriodValue
  onCleared: () => void
}

/** Exclui de verdade as respostas do período selecionado, após confirmação. */
export function ClearPeriodButton({ period, onCleared }: ClearPeriodButtonProps) {
  const [open, setOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState('')
  const label = formatPeriodLabel(period.from, period.to)

  function handleOpenChange(next: boolean) {
    if (isDeleting) return
    setOpen(next)
    if (next) setError('')
  }

  async function handleConfirm(event: MouseEvent<HTMLButtonElement>) {
    // Mantém o diálogo aberto enquanto a exclusão roda.
    event.preventDefault()
    setIsDeleting(true)
    setError('')
    try {
      await clearQuizResponsesInPeriod(period.from, period.to)
      setIsDeleting(false)
      setOpen(false)
      onCleared()
    } catch {
      setIsDeleting(false)
      setError('Não foi possível excluir os dados. Tente novamente.')
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <AlertDialog open={open} onOpenChange={handleOpenChange}>
        <AlertDialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="min-h-11 rounded-xl border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 aria-hidden="true" />
            Excluir dados do período
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir as respostas do período?</AlertDialogTitle>
            <AlertDialogDescription>
              Todas as respostas do período {label} serão excluídas do banco de dados. Esta ação não
              pode ser desfeita. Respostas de outros períodos não serão afetadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {error}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={handleConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting && <Loader2 className="animate-spin" aria-hidden="true" />}
              {isDeleting ? 'Excluindo…' : 'Excluir respostas'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p className="text-xs text-muted-foreground">Ação irreversível, limitada ao período acima.</p>
    </div>
  )
}
