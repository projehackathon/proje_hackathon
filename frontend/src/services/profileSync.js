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
  visual: { label: 'Görsel öğrenme yolu', how: 'Kavram haritası ve kartlar, ardından deney, görselli sorular.' },
  audio: { label: 'İşitsel öğrenme yolu', how: 'Sesli anlatım ve hatırlatıcı; sorular sesli okunur.' },
  verbal: { label: 'Sözel öğrenme yolu', how: 'Metin, terimler ve neden-sonuç; her sorudan sonra açıklama.' },
  dengeli: { label: 'Dengeli öğrenme yolu', how: 'Özet, sorular ve deney dengeli sırayla.' },
}
