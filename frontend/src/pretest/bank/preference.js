// Kısa öğrenme tercihi anketi (VARK benzeri, 6 soru). Performanstan AYRI raporlanır:
// çocuğun sevdiği biçim ile gerçekte daha iyi sonuç aldığı biçim farklı olabilir.
export const PREFERENCE = [
  { id: 'p1', q: 'Yeni bir oyunun kurallarını öğrenirken…', o: { visual: 'Resimli kılavuza ya da videoya bakarım', audio: 'Birinin anlatmasını dinlerim', verbal: 'Yazılı kuralları okurum' } },
  { id: 'p2', q: 'Birine bir yeri tarif ederken…', o: { audio: 'Sesli anlatırım', verbal: 'Adım adım yazarım', visual: 'Kâğıda harita çizerim' } },
  { id: 'p3', q: 'Sınava çalışırken en çok…', o: { verbal: 'Okuyup özet çıkarırım', visual: 'Şema ve renkli notlar hazırlarım', audio: 'Sesli tekrar eder ya da dinlerim' } },
  { id: 'p4', q: 'Bir şeyi hatırlamaya çalışınca aklıma ilk gelen…', o: { visual: 'Onun görüntüsü', audio: 'Onun sesi ya da söylenişi', verbal: 'Onu anlatan kelimeler' } },
  { id: 'p5', q: 'Derste en iyi ne zaman anlarım?', o: { audio: 'Öğretmen anlatırken', verbal: 'Kitaptan okurken', visual: 'Tahtadaki çizimlere bakarken' } },
  { id: 'p6', q: 'Boş zamanımda daha çok…', o: { verbal: 'Kitap ya da dergi okurum', visual: 'Resim çizer ya da video izlerim', audio: 'Müzik ya da podcast dinlerim' } },
]

/** Seçimlerden kanal yüzdeleri: { visual, audio, verbal } (toplam 100). */
export function preferenceScores(picks) {
  const n = Object.keys(picks).length || 1
  const c = { visual: 0, audio: 0, verbal: 0 }
  for (const ch of Object.values(picks)) c[ch] += 1
  return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Math.round((v / n) * 100)]))
}
