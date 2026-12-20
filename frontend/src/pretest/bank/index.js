import { ilkokul } from './ilkokul.js'
import { lise } from './lise.js'
import { ortaokul } from './ortaokul.js'

export const BANK = { ilkokul, ortaokul, lise }
export const CHANNELS = { visual: 'Görsel', audio: 'İşitsel', verbal: 'Sözel' }

const RANK = { kolay: 0, orta: 1, zor: 2 }
const CH = ['visual', 'audio', 'verbal']

/** Basit tohumlu karıştırma (her öğrenci/deneme için farklı ama tekrarlanabilir dağıtım). */
export function seedOf(text) {
  let h = 2166136261
  for (const ch of String(text)) h = Math.imul(h ^ ch.codePointAt(0), 16777619)
  return Math.abs(h)
}

/**
 * Soru listesi. Eşdeğer üçlü gruplu bankada her gruptan tek sürüm seçilir: her zorluk düzeyinde
 * kanallar sırayla dağıtılır (tohuma göre kaydırılarak), böylece her kanal benzer zorlukta soru alır.
 * Eski (grupsuz) bankada kanallar arası dönüşümlü, kolaydan zora sıralı.
 */
export function questionsForTier(tier, seed = 0) {
  const bank = BANK[tier]
  if (bank.some((q) => q.group)) {
    const groups = [...new Set(bank.map((q) => q.group))]
    const diffOf = (g) => bank.find((q) => q.group === g).difficulty
    const ordered = groups.sort((a, b) => RANK[diffOf(a)] - RANK[diffOf(b)])
    let k = seed % 3
    return ordered.map((g) => {
      const ch = CH[k++ % 3]
      return bank.find((q) => q.group === g && q.channel === ch)
    })
  }
  const by = (ch) => bank.filter((q) => q.channel === ch).sort((a, b) => RANK[a.difficulty] - RANK[b.difficulty])
  const [v, a, s] = [by('visual'), by('audio'), by('verbal')]
  return v.flatMap((_, i) => [v[i], a[i], s[i]])
}
