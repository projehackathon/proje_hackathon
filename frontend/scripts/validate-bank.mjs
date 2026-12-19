// Soru bankası doğrulaması: node scripts/validate-bank.mjs
import { BANK } from '../src/pretest/bank/index.js'
import { describeCell } from '../src/pretest/svg/cell.js'

const errs = []
const err = (m) => errs.push(m)
const ids = new Set()
const optKey = (o) => (typeof o === 'string' ? o : o.rhythm ? `r:${o.rhythm}` : o.contour ? `c:${o.contour}` : (o.cells ?? [o.cell]).map(describeCell).join('|'))

for (const [tier, qs] of Object.entries(BANK)) {
  const count = (ch) => qs.filter((q) => q.channel === ch).length
  if (qs.length < 12 || count('visual') < 4 || count('audio') < 4 || count('verbal') < 4) err(`${tier}: en az 4+4+4 soru gerekli`)
  const letters = qs.map((q) => q.answer)
  if (new Set(letters).size < 3) err(`${tier}: doğru cevap harfleri yeterince dağılmamış (${letters})`)
  for (const q of qs) {
    const at = `${tier}/${q.id}`
    if (ids.has(q.id)) err(`${at}: tekrarlanan id`)
    ids.add(q.id)
    if (![1, 1.5, 2].includes(q.weight)) err(`${at}: geçersiz ağırlık`)
    if (!q.ruleExplanation || q.ruleExplanation.length < 20) err(`${at}: ruleExplanation eksik`)
    if (q.options.length !== 4 && q.options.length !== 3 || !(q.answer >= 0 && q.answer < q.options.length)) err(`${at}: seçenek/cevap hatalı`)
    const keys = q.options.map(optKey)
    if (new Set(keys).size !== keys.length) err(`${at}: tekrarlanan seçenekler → ${keys.join(' || ')}`)
    if (q.channel === 'visual') {
      const { rows, cols, cells } = q.matrix
      if (cells.length !== rows * cols) err(`${at}: matris hücre sayısı`)
      const missing = cells.filter((c) => c === null).length
      if (rows * cols > 1 && missing !== 1) err(`${at}: tam bir eksik parça olmalı`) // 1x1: yalnızca soru görseli (izdüşüm)
    }
    if (q.channel === 'audio' && !q.transcript) err(`${at}: transcript (erişilebilirlik) eksik`)
    if (q.channel === 'audio' && q.options.length < 3) err(`${at}: seçenek`)
    if (JSON.stringify(q).match(/https?:\/\//)) err(`${at}: harici bağlantı yasak`)
  }
}
const total = Object.values(BANK).reduce((a, q) => a + q.length, 0)
console.log(`${total} soru, ${ids.size} benzersiz id`)
if (errs.length) { console.error(errs.join('\n')); process.exit(1) }
console.log('Banka geçerli: kademe başına 4 görsel + 4 işitsel + 4 sözel')
