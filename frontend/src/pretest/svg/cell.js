// Hücre (şekil) tanımı yardımcıları. Tüm görseller veri ile tanımlanır; harici resim yok.
export const COLORS = { blue: '#3b82f6', red: '#ef4444', green: '#22c55e', amber: '#f59e0b', slate: '#94a3b8' }
export const SHAPE_TR = { circle: 'daire', square: 'kare', triangle: 'üçgen', diamond: 'eşkenar dörtgen', arrow: 'ok' }
export const FILL_TR = { empty: 'boş', half: 'yarım dolu', full: 'dolu' }
export const COLOR_TR = { blue: 'mavi', red: 'kırmızı', green: 'yeşil', amber: 'sarı', slate: 'gri' }

/** shape: circle|square|triangle|diamond|arrow|dots|heights|bars */
export const cell = (shape, o = {}) => ({ shape, fill: 'full', rot: 0, count: 1, color: 'blue', ...o })

/** Erişilebilirlik: hücrenin Türkçe metin açıklaması (aria-label ve çeşitlilik denetimi için). */
export function describeCell(c) {
  if (!c) return 'eksik parça'
  if (c.shape === 'dots') return `noktalar: ${c.marks.map((m) => (m ? 'dolu' : 'boş')).join(', ')}`
  if (c.shape === 'heights') return `kule yükseklikleri: ${c.heights.map((r) => r.join('-')).join(' / ')}`
  if (c.shape === 'bars') return `sütun yükseklikleri: ${c.heights.join(', ')}`
  const rot = c.shape === 'arrow' ? `, ${c.rot} derece döndürülmüş` : c.rot ? `, ${c.rot} derece` : ''
  return `${c.count} adet ${COLOR_TR[c.color]} ${FILL_TR[c.fill]} ${SHAPE_TR[c.shape]}${rot}`
}
