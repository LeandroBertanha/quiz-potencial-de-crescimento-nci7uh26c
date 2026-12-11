import type { RecordModel } from 'pocketbase'

import pb from '@/lib/pocketbase/client'
import { calculateTotal, type Company, type ScoreValues } from '@/lib/quiz'

export interface QuizResponse extends RecordModel, ScoreValues {
  participant_name?: string
  company: Company
  total: number
  created: string
  updated: string
}

export interface CreateQuizResponseInput {
  participantName: string
  company: Company
  scores: ScoreValues
}

const COLLECTION_NAME = 'quiz_responses'

export async function createQuizResponse(input: CreateQuizResponseInput): Promise<QuizResponse> {
  return pb.collection<QuizResponse>(COLLECTION_NAME).create({
    participant_name: input.participantName.trim(),
    company: input.company,
    ...input.scores,
    total: calculateTotal(input.scores),
  })
}

export async function listQuizResponses(): Promise<QuizResponse[]> {
  return pb.collection<QuizResponse>(COLLECTION_NAME).getFullList({ sort: 'created' })
}

/** Apaga no servidor (admin logado) as respostas cujo instante cai no período (dias de Brasília). */
export async function clearQuizResponsesInPeriod(from: string, to: string): Promise<number> {
  const result = await pb.send<{ deleted: number }>('/backend/v1/quiz-responses/clear-period', {
    method: 'POST',
    body: { from, to },
  })
  return result.deleted
}

export { COLLECTION_NAME as QUIZ_RESPONSES_COLLECTION }
