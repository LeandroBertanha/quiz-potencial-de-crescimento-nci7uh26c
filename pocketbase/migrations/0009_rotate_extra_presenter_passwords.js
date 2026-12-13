migrate(
  (app) => {
    // Troca as senhas dos apresentadores extras (criados na 0004) pelo segredo PRESENTER_EXTRA_PASSWORD.
    // Sem o segredo definido, pula a troca (não falha a migração e não altera nenhuma conta).
    const password = $os.getenv('PRESENTER_EXTRA_PASSWORD')
    if (!password) {
      console.log(
        '[0009] PRESENTER_EXTRA_PASSWORD não definida: troca de senha dos apresentadores extras ignorada. Defina o segredo no Skip Cloud e reaplique.',
      )
      return
    }

    // Uma busca por e-mail, com parâmetros literais em cada chamada.
    const encontrados1 = app.findRecordsByFilter('users', 'email = {:email}', '', 1, 0, {
      email: 'leandro.bertanha@lbertanha.com',
    })
    if (encontrados1 && encontrados1.length > 0) {
      const record = encontrados1[0]
      record.setPassword(password)
      app.save(record)
      console.log(
        '[0009] Senha de apresentador extra atualizada a partir de PRESENTER_EXTRA_PASSWORD.',
      )
    } else {
      console.log('[0009] Conta de apresentador extra não encontrada: nada a trocar.')
    }

    const encontrados2 = app.findRecordsByFilter('users', 'email = {:email}', '', 1, 0, {
      email: 'hb.jr@icloud.com',
    })
    if (encontrados2 && encontrados2.length > 0) {
      const record = encontrados2[0]
      record.setPassword(password)
      app.save(record)
      console.log(
        '[0009] Senha de apresentador extra atualizada a partir de PRESENTER_EXTRA_PASSWORD.',
      )
    } else {
      console.log('[0009] Conta de apresentador extra não encontrada: nada a trocar.')
    }
  },
  (app) => {
    // Não é possível restaurar a senha anterior (ela não é mais armazenada em claro).
  },
)
