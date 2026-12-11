// Apaga as respostas de quiz_responses cujo instante cai no período escolhido
// no painel (dias no horário de Brasília). Brasília é UTC-3 fixo desde 2019,
// então o início do dia local é 03:00 UTC. Só usuários autenticados (admins
// do painel, coleção users) chamam esta rota; a exclusão roda no servidor,
// por isso não é preciso liberar deleteRule para anônimos.

routerAdd(
  'POST',
  '/backend/v1/quiz-responses/clear-period',
  (e) => {
    const body = e.requestInfo().body || {}
    const from = String(body.from || '')
    const to = String(body.to || '')
    const dayPattern = /^\d{4}-\d{2}-\d{2}$/

    if (!dayPattern.test(from) || !dayPattern.test(to) || from > to) {
      return e.json(400, { message: 'Período inválido.' })
    }

    // Dia seguinte ao "to", em UTC, para o limite superior exclusivo.
    const toParts = to.split('-').map(Number)
    const nextDay = new Date(Date.UTC(toParts[0], toParts[1] - 1, toParts[2] + 1))
      .toISOString()
      .slice(0, 10)
    const start = from + ' 03:00:00.000Z'
    const end = nextDay + ' 03:00:00.000Z'
    let deleted = 0

    $app.runInTransaction((txApp) => {
      while (true) {
        const batch = txApp.findRecordsByFilter(
          'quiz_responses',
          'created >= {:start} && created < {:end}',
          '',
          200,
          0,
          { start: start, end: end },
        )
        if (batch.length === 0) break
        for (const record of batch) {
          txApp.delete(record)
          deleted++
        }
      }
    })

    return e.json(200, { deleted: deleted })
  },
  $apis.requireAuth('users'),
)
