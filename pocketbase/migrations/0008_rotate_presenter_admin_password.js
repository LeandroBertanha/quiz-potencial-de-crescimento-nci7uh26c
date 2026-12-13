migrate(
  (app) => {
    // Troca a senha do admin apresentador pelo segredo PRESENTER_ADMIN_PASSWORD.
    // Sem o segredo definido, pula a troca (não falha a migração).
    const password = $os.getenv('PRESENTER_ADMIN_PASSWORD')
    if (!password) {
      console.log(
        '[0008] PRESENTER_ADMIN_PASSWORD não definida: troca de senha do apresentador ignorada. Defina o segredo no Skip Cloud e reaplique.',
      )
      return
    }

    const found = app.findRecordsByFilter('users', 'email = {:email}', '', 1, 0, {
      email: 'apresentador@autlog.com.br',
    })
    if (!found || found.length === 0) {
      console.log('[0008] Conta do apresentador não encontrada: nada a trocar.')
      return
    }

    const record = found[0]
    record.setPassword(password)
    app.save(record)
    console.log('[0008] Senha do apresentador atualizada a partir de PRESENTER_ADMIN_PASSWORD.')
  },
  (app) => {
    // Não é possível restaurar a senha anterior (ela não é mais armazenada em claro).
  },
)
