import { useSyncExternalStore, type ReactNode } from 'react'

import { PresenterLoginForm } from '@/components/PresenterLoginForm'
import { isPresenterSignedIn, onPresenterSessionChange } from '@/services/presenter-auth'

/** Mostra o painel só para sessão admin; participantes nunca veem o conteúdo. */
export function PresenterAuthGate({ children }: { children: ReactNode }) {
  const signedIn = useSyncExternalStore(onPresenterSessionChange, isPresenterSignedIn, () => false)

  return signedIn ? <>{children}</> : <PresenterLoginForm />
}
