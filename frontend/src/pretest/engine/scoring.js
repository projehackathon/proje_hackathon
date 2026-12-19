// Ağırlıklı skorlama: doğru × zorluk ağırlığı. Süre CEZA DEĞİL; "akıcılık" göstergesi (güven bağlamı).
// Not: bu bir IQ puanı ya da tanı değildir; "Bilişsel Eğilim ve Öğrenme Profili" için gözlemsel bir göstergedir.
const EXPECTED_MS = { visual: 25000, audio: 30000, verbal: 20000 }
const CHANNELS = ['visual', 'audio', 'verbal']

const median = (a) => {
  if (!a.length) return 0
  const s = [...a].sort((x, y) => x - y)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

export function fluencyLabel(channel, medianMs) {
  if (!medianMs) return 'Dengeli'
  const r = medianMs / EXPECTED_MS[channel]
  return r < 0.6 ? 'Akıcı' : r <= 1.2 ? 'Dengeli' : 'Temkinli'
}

/** answers: { [questionId]: { choice: number, responseTimeMs: number, replays: number } } */
export function scoreSession(questions, answers) {
  const channels = Object.fromEntries(CHANNELS.map((c) => [c, { earned: 0, max: 0, correct: 0, total: 0, times: [], replays: 0 }]))
  const details = questions.map((q) => {
    const a = answers[q.id]
    const correct = a?.choice === q.answer
    const ch = channels[q.channel]
    ch.max += q.weight
    ch.total += 1
    if (correct) { ch.earned += q.weight; ch.correct += 1 }
    if (a?.responseTimeMs) ch.times.push(a.responseTimeMs)
    ch.replays += a?.replays ?? 0
    return { id: q.id, channel: q.channel, difficulty: q.difficulty, weight: q.weight, choice: a?.choice ?? null, correct, responseTimeMs: a?.responseTimeMs ?? 0, replays: a?.replays ?? 0 }
  })
  const out = {}
  for (const c of CHANNELS) {
    const x = channels[c]
    const medianMs = median(x.times)
    out[c] = { pct: x.max ? Math.round((x.earned / x.max) * 100) : 0, earned: x.earned, max: x.max, correct: x.correct, total: x.total,
      medianMs, fluency: fluencyLabel(c, medianMs), replays: x.replays }
  }
  const earned = CHANNELS.reduce((a, c) => a + out[c].earned, 0)
  const max = CHANNELS.reduce((a, c) => a + out[c].max, 0)
  const ranked = [...CHANNELS].sort((a, b) => out[b].pct - out[a].pct)
  const dominant = out[ranked[0]].pct - out[ranked[1]].pct < 8 ? 'dengeli' : ranked[0]
  return { channels: out, overallPct: max ? Math.round((earned / max) * 100) : 0, dominant, details }
}
