onRecordCreateRequest((e) => {
  const satisfaction = e.record.getInt('satisfaction')
  const planning = e.record.getInt('planning')
  const reputation = e.record.getInt('reputation')
  const expansion = e.record.getInt('expansion')
  const marketTransformation = e.record.getInt('market_transformation')

  e.record.set('total', satisfaction + planning + reputation + expansion + marketTransformation)

  return e.next()
}, 'quiz_responses')
