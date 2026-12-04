migrate(
  (app) => {
    const collection = new Collection({
      name: 'quiz_responses',
      type: 'base',
      listRule: '',
      viewRule: '',
      createRule: '',
      updateRule: null,
      deleteRule: null,
      fields: [
        {
          name: 'participant_name',
          type: 'text',
          required: true,
          hidden: true,
          min: 2,
          max: 80,
        },
        {
          name: 'company',
          type: 'select',
          required: true,
          maxSelect: 1,
          values: ['Mundial', 'Zenatur', 'PierServ', 'Autlog'],
        },
        {
          name: 'satisfaction',
          type: 'number',
          min: 0,
          max: 20,
          onlyInt: true,
        },
        {
          name: 'planning',
          type: 'number',
          min: 0,
          max: 20,
          onlyInt: true,
        },
        {
          name: 'reputation',
          type: 'number',
          min: 0,
          max: 20,
          onlyInt: true,
        },
        {
          name: 'expansion',
          type: 'number',
          min: 0,
          max: 20,
          onlyInt: true,
        },
        {
          name: 'market_transformation',
          type: 'number',
          min: 0,
          max: 20,
          onlyInt: true,
        },
        {
          name: 'total',
          type: 'number',
          min: 0,
          max: 100,
          onlyInt: true,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE INDEX idx_quiz_responses_company ON quiz_responses (company)',
        'CREATE INDEX idx_quiz_responses_created ON quiz_responses (created DESC)',
      ],
    })

    app.save(collection)
  },
  (app) => {
    const collection = app.findCollectionByNameOrId('quiz_responses')
    app.delete(collection)
  },
)
