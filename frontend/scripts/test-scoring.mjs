import assert from 'node:assert/strict'
import { questionsForTier } from '../src/pretest/bank/index.js'
import { fluencyLabel, scoreSession } from '../src/pretest/engine/scoring.js'

for (const tier of ['ilkokul', 'ortaokul', 'lise']) {
  const qs = questionsForTier(tier)
  assert.equal(qs.length, 12)
  const all = scoreSession(qs, Object.fromEntries(qs.map((q) => [q.id, { choice: q.answer, responseTimeMs: 9000, replays: 0 }])))
  assert.equal(all.overallPct, 100)
  assert.equal(all.dominant, 'dengeli')
  const none = scoreSession(qs, {})
  assert.equal(none.overallPct, 0)
  // yalnızca görsel doğru → baskın kanal görsel; zor soru kolaydan çok puan getirir
  const vis = scoreSession(qs, Object.fromEntries(qs.filter((q) => q.channel === 'visual').map((q) => [q.id, { choice: q.answer, responseTimeMs: 1000 }])))
  assert.equal(vis.dominant, 'visual')
  assert.equal(vis.channels.visual.pct, 100)
  assert.equal(vis.channels.audio.pct, 0)
}
const q = questionsForTier('lise').filter((x) => x.channel === 'verbal')
const hard = q.find((x) => x.difficulty === 'zor'), easy = q.find((x) => x.difficulty === 'orta')
const sh = scoreSession(q, { [hard.id]: { choice: hard.answer } }), se = scoreSession(q, { [easy.id]: { choice: easy.answer } })
assert.ok(sh.channels.verbal.earned > se.channels.verbal.earned)
assert.equal(fluencyLabel('visual', 5000), 'Akıcı')
assert.equal(fluencyLabel('visual', 60000), 'Temkinli')
console.log('Skorlama testleri geçti')
