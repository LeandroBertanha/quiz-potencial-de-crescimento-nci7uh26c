import { useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'

export default function NotFound() {
  useEffect(() => {
    document.title = 'Página não encontrada | Matriz de Relevância'
  }, [])

  return (
    <section className="mx-auto flex min-h-[70dvh] w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-primary">Erro 404</p>
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground">
        Esta página não existe
      </h1>
      <p className="mt-4 text-muted-foreground">
        O endereço pode ter mudado. Volte à avaliação para continuar.
      </p>
      <Button asChild className="mt-8 min-h-11 rounded-full px-6">
        <Link to="/">
          <ArrowLeft aria-hidden="true" />
          Voltar à avaliação
        </Link>
      </Button>
    </section>
  )
}
