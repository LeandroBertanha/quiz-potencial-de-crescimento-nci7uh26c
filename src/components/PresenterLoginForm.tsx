import { useState, type FormEvent } from 'react'
import { Loader2, LogIn } from 'lucide-react'

import { AutlogLogo } from '@/components/AutlogLogo'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { signInPresenter } from '@/services/presenter-auth'

export function PresenterLoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      await signInPresenter(email, password)
    } catch {
      setError('E-mail ou senha incorretos. Verifique os dados e tente novamente.')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="soft-grid flex min-h-[calc(100dvh-5rem)] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md rounded-3xl border-border/80 bg-card shadow-subtle">
        <CardContent className="p-6 sm:p-8">
          <div className="flex justify-center">
            <AutlogLogo />
          </div>
          <p className="mt-6 text-center text-sm font-extrabold uppercase tracking-[0.16em] text-primary">
            Área do apresentador
          </p>
          <h1 className="mt-2 text-center font-display text-2xl font-extrabold tracking-tight">
            Entrar no painel ao vivo
          </h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Acesso restrito ao apresentador. Participantes respondem o quiz sem login.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="presenter-email">E-mail</Label>
              <Input
                id="presenter-email"
                name="email"
                type="email"
                autoComplete="username"
                inputMode="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubmitting}
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="presenter-password">Senha</Label>
              <Input
                id="presenter-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={isSubmitting}
                className="h-11 rounded-xl"
              />
            </div>

            {error ? (
              <p role="alert" className="text-sm font-semibold text-destructive">
                {error}
              </p>
            ) : null}

            <Button type="submit" className="min-h-11 w-full rounded-xl" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <LogIn aria-hidden="true" />
              )}
              {isSubmitting ? 'Entrando…' : 'Entrar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
