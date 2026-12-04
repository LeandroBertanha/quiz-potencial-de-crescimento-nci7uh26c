import { LogOut } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { signOutPresenter } from '@/services/presenter-auth'

export function PresenterLogoutButton() {
  return (
    <Button
      type="button"
      variant="outline"
      className="min-h-11 rounded-xl border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
      onClick={signOutPresenter}
    >
      <LogOut aria-hidden="true" />
      Sair
    </Button>
  )
}
