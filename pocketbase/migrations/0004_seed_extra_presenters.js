migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')

    const contas = [
      {
        email: 'leandro.bertanha@lbertanha.com',
        senha: 'lbc26173$qTv3$',
        nome: 'Leandro Bertanha',
      },
      {
        email: 'hb.jr@icloud.com',
        senha: '123456mudar',
        nome: 'Hb Jr',
      },
    ]

    // Idempotente: pula a conta se ela já existir.
    for (const conta of contas) {
      try {
        app.findAuthRecordByEmail('_pb_users_auth_', conta.email)
        continue
      } catch (_) {}

      const record = new Record(users)
      record.setEmail(conta.email)
      record.setPassword(conta.senha)
      record.setVerified(true)
      record.set('name', conta.nome)
      app.save(record)
    }
  },
  (app) => {
    const contas = ['leandro.bertanha@lbertanha.com', 'hb.jr@icloud.com']
    for (const email of contas) {
      try {
        const record = app.findAuthRecordByEmail('_pb_users_auth_', email)
        app.delete(record)
      } catch (_) {}
    }
  },
)
