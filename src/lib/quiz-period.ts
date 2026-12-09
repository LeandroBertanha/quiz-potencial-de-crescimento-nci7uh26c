// Datas do painel: tudo é calculado por DIA no horário de Brasília.
// Uma "chave de dia" é a string AAAA-MM-DD, que pode ser comparada como texto.

export const BRASILIA_TZ = 'America/Sao_Paulo'

const brasiliaKeyFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: BRASILIA_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

/** Chave de dia (AAAA-MM-DD) do instante no horário de Brasília. */
export function instantToBrasiliaKey(instant: string | Date): string {
  const date = typeof instant === 'string' ? new Date(instant) : instant
  if (Number.isNaN(date.getTime())) return ''
  return brasiliaKeyFormatter.format(date)
}

/** Hoje no horário de Brasília. */
export function todayInBrasilia(): string {
  return instantToBrasiliaKey(new Date())
}

/** Converte uma chave de dia em Date local (para o calendário). */
export function keyToDate(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

/** Chave de dia do Date mostrado pelo calendário (partes locais da data). */
export function calendarDayToKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Primeiro ao último dia do mês anterior a hoje (Brasília). */
export function previousMonthRange(): { from: string; to: string } {
  const [year, month] = todayInBrasilia().split('-').map(Number)
  const prevMonth = month === 1 ? 12 : month - 1
  const prevYear = month === 1 ? year - 1 : year
  const lastDay = new Date(prevYear, prevMonth, 0).getDate()
  return {
    from: `${prevYear}-${pad(prevMonth)}-01`,
    to: `${prevYear}-${pad(prevMonth)}-${pad(lastDay)}`,
  }
}

/** Rótulo legível do período, em pt-BR. */
export function formatPeriodLabel(from: string, to: string): string {
  const format = (key: string) => keyToDate(key).toLocaleDateString('pt-BR')
  return from === to ? format(from) : `${format(from)} – ${format(to)}`
}

/** A resposta cai dentro do período selecionado (inclusive as pontas)? */
export function isInstantInRange(instant: string, from: string, to: string): boolean {
  const key = instantToBrasiliaKey(instant)
  if (!key) return false
  return key >= from && key <= to
}
