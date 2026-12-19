import { ilkokul } from './ilkokul.js'
import { lise } from './lise.js'
import { ortaokul } from './ortaokul.js'

export const BANK = { ilkokul, ortaokul, lise }
export const CHANNELS = { visual: 'Görsel', audio: 'İşitsel', verbal: 'Sözel' }

/** Kanallar arası dönüşümlü, her kanalda kolaydan zora sıralı. */
export function questionsForTier(tier) {
  const rank = { kolay: 0, orta: 1, zor: 2 }
  const by = (ch) => BANK[tier].filter((q) => q.channel === ch).sort((a, b) => rank[a.difficulty] - rank[b.difficulty])
  const [v, a, s] = [by('visual'), by('audio'), by('verbal')]
  return v.flatMap((_, i) => [v[i], a[i], s[i]])
}
