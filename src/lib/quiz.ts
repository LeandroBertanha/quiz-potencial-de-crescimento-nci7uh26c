export const COMPANIES = ['Mundial', 'Zenatur', 'PierServ', 'Autlog'] as const

export type Company = (typeof COMPANIES)[number]

export const INDICATORS = [
  {
    key: 'satisfaction',
    label: 'Grau de Satisfação',
    shortLabel: 'Satisfação',
    description: 'Como você avalia a satisfação atual com a empresa?',
  },
  {
    key: 'planning',
    label: 'Capacidade de Planejamento',
    shortLabel: 'Planejamento',
    description: 'Quanto a empresa demonstra preparo e visão de futuro?',
  },
  {
    key: 'reputation',
    label: 'Reputação de Mercado',
    shortLabel: 'Reputação',
    description: 'Como a marca é percebida e reconhecida no mercado?',
  },
  {
    key: 'expansion',
    label: 'Potencial de Expansão',
    shortLabel: 'Expansão',
    description: 'Qual é a capacidade percebida de crescer e ganhar escala?',
  },
  {
    key: 'market_transformation',
    label: 'Interesse em Transformar o Mercado',
    shortLabel: 'Transformação',
    description: 'Quanto a empresa demonstra iniciativa para inovar no setor?',
  },
] as const

export type IndicatorKey = (typeof INDICATORS)[number]['key']
export type ScoreValues = Record<IndicatorKey, number>

export const DEFAULT_SCORES: ScoreValues = {
  satisfaction: 10,
  planning: 10,
  reputation: 10,
  expansion: 10,
  market_transformation: 10,
}

export function isCompany(value: string): value is Company {
  return COMPANIES.some((company) => company === value)
}

export function calculateTotal(scores: ScoreValues): number {
  return INDICATORS.reduce((total, indicator) => total + scores[indicator.key], 0)
}

export function formatScore(value: number, maximumFractionDigits = 1): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 1,
    maximumFractionDigits,
  }).format(value)
}
