// Öğrenme Profili sonucunu backend motoruna bildirir (öneri motoru ağırlıkları buna göre ayarlanır).
import { postEvent } from '../api.js'
import { pretestService } from './pretestService.js'

export function syncProfile(accountId, sinif) {
  const last = pretestService.latest(accountId)
  if (!last?.channels) return Promise.resolve(null)
  const channels = Object.fromEntries(Object.entries(last.channels).map(([k, v]) => [k, v.pct]))
  return postEvent('DIAGNOSTIC_COMPLETED', { channels, dominant: last.dominant, sinif: sinif ?? last.grade }).catch(() => null)
}

/** Ders sunum sırası: baskın kanala göre. */
export const PATHS = {
  visual: { label: 'Görsel öğrenme yolu', how: 'Önce deneyle gör, sonra özeti oku.' },
  audio: { label: 'İşitsel öğrenme yolu', how: 'Özet sana sesli okunur; dinleyerek ilerle.' },
  verbal: { label: 'Sözel öğrenme yolu', how: 'Önce özeti oku, sonra sorularla pekiştir.' },
  dengeli: { label: 'Dengeli öğrenme yolu', how: 'Özet, sorular ve deney dengeli sırayla.' },
}
