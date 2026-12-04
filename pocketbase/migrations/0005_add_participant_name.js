// A coleção live perdeu o campo participant_name (a migração 0001 o criava,
// mas a 0002 recarregou e salvou a coleção e o campo foi descartado). Sem ele,
// todo create anônimo falha com 400 ("Failed to create record") porque o campo
// é obrigatório para a regra de negócio e o payload do front sempre o envia.
//
// Além disso, um campo hidden é removido do payload de qualquer chamador não
// superusuário no PocketBase v0.36 — um participant_name hidden+required
// rejeitaria o create anônimo com "Cannot be blank". Por isso o campo é
// recriado como NÃO hidden. A migração é idempotente e também corrige o caso
// de o campo existir como hidden ou com regras antigas, forçando o estado
// correto: text, required, min 2, max 80, não hidden.
migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId('quiz_responses')
    const FIELD = 'participant_name'

    // Remove qualquer versão anterior do campo (hidden, com regras antigas etc.)
    // para recriá-lo no estado correto. Sem registros ainda, nada é perdido.
    if (collection.fields.getByName(FIELD)) {
      collection.fields.removeByName(FIELD)
    }

    collection.fields.add(
      new TextField({
        name: FIELD,
        required: true,
        min: 2,
        max: 80,
      }),
    )
    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('quiz_responses')
    const field = collection.fields.getByName('participant_name')
    if (field) {
      collection.fields.removeByName('participant_name')
      app.save(collection)
    }
  },
)
