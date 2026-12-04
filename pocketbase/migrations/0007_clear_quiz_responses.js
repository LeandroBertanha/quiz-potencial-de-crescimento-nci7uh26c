migrate(
  (app) => {
    // Zera a coleção quiz_responses antes da apresentação (limpeza total).
    // Em base já vazia a operação não faz nada.
    app.truncateCollection(app.findCollectionByNameOrId('quiz_responses'))
  },
  (app) => {
    // Os dados apagados não são restauráveis; reverter não faz nada.
  },
)
