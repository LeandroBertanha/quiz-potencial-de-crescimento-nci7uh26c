import pb from '@/lib/pocketbase/client'

const AUTH_COLLECTION = 'users'

/** Entra com e-mail e senha de uma conta admin (apresentador). */
export async function signInPresenter(email: string, password: string): Promise<void> {
  await pb.collection(AUTH_COLLECTION).authWithPassword(email.trim(), password)
}

/** Encerra a sessão do apresentador neste navegador. */
export function signOutPresenter(): void {
  pb.authStore.clear()
}

export function isPresenterSignedIn(): boolean {
  return pb.authStore.isValid
}

/** Notifica quando a sessão muda; retorna a função que cancela a escuta. */
export function onPresenterSessionChange(listener: () => void): () => void {
  return pb.authStore.onChange(() => listener())
}
