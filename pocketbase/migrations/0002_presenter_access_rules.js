migrate(
  (app) => {
    // Painel ao vivo: só usuários autenticados (apresentador) leem as respostas.
    // Participantes continuam criando respostas sem login (createRule aberta).
    const responses = app.findCollectionByNameOrId('quiz_responses')
    responses.listRule = "@request.auth.id != ''"
    responses.viewRule = "@request.auth.id != ''"
    responses.createRule = ''
    app.save(responses)

    // Contas só são criadas por superusuários (painel Skip ou migrations),
    // nunca por cadastro aberto na API.
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    users.createRule = null
    app.save(users)
  },
  (app) => {
    const responses = app.findCollectionByNameOrId('quiz_responses')
    responses.listRule = ''
    responses.viewRule = ''
    app.save(responses)

    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    users.createRule = ''
    app.save(users)
  },
)
