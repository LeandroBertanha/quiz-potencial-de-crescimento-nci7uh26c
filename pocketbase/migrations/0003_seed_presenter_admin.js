migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('_pb_users_auth_')

    // Idempotente: não recria a conta se ela já existir.
    try {
      app.findAuthRecordByEmail('_pb_users_auth_', 'apresentador@autlog.com.br')
      return
    } catch (_) {}

    const record = new Record(users)
    record.setEmail('apresentador@autlog.com.br')
    record.setPassword('Autlog@2026')
    record.setVerified(true)
    record.set('name', 'Apresentador')
    app.save(record)
  },
  (app) => {
    try {
      const record = app.findAuthRecordByEmail('_pb_users_auth_', 'apresentador@autlog.com.br')
      app.delete(record)
    } catch (_) {}
  },
)
