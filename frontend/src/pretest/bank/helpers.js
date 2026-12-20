// Soru üreticileri. Tüm sorular veri; görsellerin doğru cevabı kuraldan hesaplanır (elle yazılmaz).
export const WEIGHT = { kolay: 1, orta: 1.5, zor: 2 }

export const visual = (id, tier, difficulty, prompt, matrix, options, answer, ruleExplanation) => ({
  id, tier, channel: 'visual', difficulty, weight: WEIGHT[difficulty], prompt, matrix,
  options: options.map((cell) => ({ cell })), answer, ruleExplanation,
})

export const audio = (id, tier, difficulty, prompt, play, transcript, options, answer, ruleExplanation, maxReplays = 2) => ({
  id, tier, channel: 'audio', difficulty, weight: WEIGHT[difficulty], prompt, play, transcript, maxReplays,
  options, answer, ruleExplanation,
})

export const verbal = (id, tier, difficulty, prompt, options, answer, ruleExplanation) => ({
  id, tier, channel: 'verbal', difficulty, weight: WEIGHT[difficulty], prompt, options, answer, ruleExplanation,
})

export const tone = (f, d = 420, gap = 70) => ({ f, d, gap })
// Perde düzeyleri → frekans (Hz)
export const PITCH = { 1: 262, 2: 330, 3: 392, 4: 523 }

/**
 * Eşdeğer üçlü soru: aynı mantık ve zorluk, üç sunum biçimi. Öğrenci her gruptan yalnızca birini görür;
 * böylece kanallar arası fark içerikten değil sunumdan gelir.
 * v: { prompt, matrix, options(cells) }  a: { prompt, text, options }  s: { prompt, options }
 */
export const triplet = (id, tier, difficulty, v, a, s, answer, ruleExplanation) => [
  { ...visual(`${id}-v`, tier, difficulty, v.prompt, v.matrix, v.options, answer, ruleExplanation), group: id },
  { ...audio(`${id}-a`, tier, difficulty, a.prompt, { type: 'speech', text: a.text }, `"${a.text}"`, a.options, answer, ruleExplanation), group: id },
  { ...verbal(`${id}-s`, tier, difficulty, s.prompt, s.options, answer, ruleExplanation), group: id },
]
