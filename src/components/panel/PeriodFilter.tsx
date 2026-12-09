import { useState } from 'react'
import { CalendarDays, X } from 'lucide-react'
import type { DateRange } from 'react-day-picker'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent } from '@/components/ui/card'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import {
  calendarDayToKey,
  formatPeriodLabel,
  keyToDate,
  previousMonthRange,
  todayInBrasilia,
} from '@/lib/quiz-period'

export interface PeriodValue {
  from: string
  to: string
}

interface PeriodFilterProps {
  value: PeriodValue
  onChange: (value: PeriodValue) => void
}

type Mode = 'single' | 'range'

const DAY_MS = 24 * 60 * 60 * 1000
const MAX_DATE_MS = Date.now() + 365 * DAY_MS

function todayDate(): Date {
  return keyToDate(todayInBrasilia())
}

export function PeriodFilter({ value, onChange }: PeriodFilterProps) {
  const [mode, setMode] = useState<Mode>(value.from === value.to ? 'single' : 'range')
  const [open, setOpen] = useState(false)

  const today = todayDate()
  const isSingle = mode === 'single'
  const label = formatPeriodLabel(value.from, value.to)

  const applySingle = (key: string) => onChange({ from: key, to: key })
  const todayValue = todayInBrasilia()

  const handleSelect = (range: DateRange | undefined) => {
    if (!range) {
      return
    }
    const from = range.from ? calendarDayToKey(range.from) : ''
    const to = range.to ? calendarDayToKey(range.to) : ''
    if (!from) return

    if (isSingle) {
      applySingle(from)
      setOpen(false)
      return
    }

    if (!to || from === to) {
      // Clique único no modo intervalo: ainda selecionando.
      if (range.to) {
        onChange({ from, to })
      }
      return
    }
    onChange({ from, to })
  }

  const shortcuts = (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant={isSingle && value.from === todayValue ? 'default' : 'outline'}
        className="min-h-9 rounded-full px-4"
        onClick={() => {
          setMode('single')
          applySingle(todayValue)
        }}
      >
        Hoje
      </Button>
      <Button
        type="button"
        size="sm"
        variant={
          !isSingle &&
          (() => {
            const prev = previousMonthRange()
            return value.from === prev.from && value.to === prev.to
          })()
            ? 'default'
            : 'outline'
        }
        className="min-h-9 rounded-full px-4"
        onClick={() => {
          setMode('range')
          onChange(previousMonthRange())
        }}
      >
        Mês anterior
      </Button>
      <Button
        type="button"
        size="sm"
        variant={mode === 'range' && !(value.from === value.to) ? 'secondary' : 'outline'}
        className="min-h-9 rounded-full px-4"
        onClick={() => setMode((current) => (current === 'single' ? 'range' : 'single'))}
        aria-pressed={mode === 'range'}
      >
        Intervalo
      </Button>
    </div>
  )

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">{shortcuts}</div>

      <div className="flex items-center gap-2">
        {mode === 'range' && !(value.from === value.to) && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="min-h-9 rounded-full px-3"
            onClick={() => applySingle(todayValue)}
            aria-label="Limpar intervalo e voltar para hoje"
          >
            <X aria-hidden="true" />
            Limpar
          </Button>
        )}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="min-h-9 rounded-full px-4 font-semibold"
            >
              <CalendarDays aria-hidden="true" />
              {label}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto p-0">
            {isSingle ? (
              <Calendar
                mode="single"
                selected={keyToDate(value.from)}
                defaultMonth={keyToDate(value.from)}
                disabled={[{ after: new Date(MAX_DATE_MS) }]}
                onSelect={(day) => {
                  if (!day) return
                  applySingle(calendarDayToKey(day))
                  setOpen(false)
                }}
              />
            ) : (
              <Calendar
                mode="range"
                selected={{
                  from: keyToDate(value.from),
                  to: keyToDate(value.to),
                }}
                defaultMonth={keyToDate(value.to)}
                disabled={[{ after: new Date(MAX_DATE_MS) }]}
                onSelect={handleSelect}
              />
            )}
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}

/** Card de mensagem quando o período não tem avaliações concluídas. */
export function EmptyPeriodMessage() {
  return (
    <Card className="rounded-3xl border-border/80 bg-card shadow-subtle">
      <CardContent className="flex min-h-48 flex-col items-center justify-center p-8 text-center">
        <CalendarDays className="size-10 text-muted-foreground" aria-hidden="true" />
        <p className="mt-4 text-lg font-extrabold">
          Nenhuma avaliação concluída no período selecionado
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Os resultados aparecem em tempo real assim que um participante concluir as quatro
          empresas.
        </p>
      </CardContent>
    </Card>
  )
}
