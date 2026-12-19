/** Konu başlığı: kısa 'baslik' varsa o, yoksa MEB kazanım cümlesi. */
export const konuAdi = (k) => k?.baslik || k?.ad || ''
