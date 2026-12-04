import { COMPANIES, isCompany, type Company, type ScoreValues } from '@/lib/quiz'

const STORAGE_KEY = 'quiz-potencial-session'

export type QuizSessionStep = 'welcome' | 'pick' | 'confirmation'

export interface QuizSession {
  participantName: string
  results: Partial<Record<Company, ScoreValues>>
}

function isScoreValues(value: unknown): value is ScoreValues {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return ['satisfaction', 'planning', 'reputation', 'expansion', 'market_transformation'].every(
    (key) => typeof record[key] === 'number',
  )
}

export function loadQuizSession(): QuizSession | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<QuizSession>
    if (typeof parsed.participantName !== 'string' || !parsed.results) return null

    const results: QuizSession['results'] = {}
    for (const [company, scores] of Object.entries(parsed.results)) {
      if (isCompany(company) && isScoreValues(scores)) results[company] = scores
    }
    return { participantName: parsed.participantName, results }
  } catch {
    return null
  }
}

export function saveQuizSession(session: QuizSession): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Sem armazenamento disponível: a sessão segue apenas em memória.
  }
}

export function clearQuizSession(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nada a limpar.
  }
}

export function isQuizComplete(results: QuizSession['results']): boolean {
  return COMPANIES.every((company) => Boolean(results[company]))
}

export function getQuizStepForSession(session: QuizSession | null): QuizSessionStep {
  if (!session) return 'welcome'
  return isQuizComplete(session.results) ? 'confirmation' : 'pick'
}
