// 4 haftalık gerçekçi DEMO verisi (Ayşe). Tarihler "bugüne göre" üretilir; deterministik (aynı çıktı).
// Son 5 gün stres yükselir, motivasyon düşer → ebeveyn panelinde "Dikkat / Destek Önerisi" demosu.
const DAY = 86400000
export const dayKey = (d) => new Date(d).toISOString().slice(0, 10)

export function seedDays(days = 28, now = Date.now()) {
  return Array.from({ length: days }, (_, i) => {
    const back = days - 1 - i
    const date = dayKey(now - back * DAY)
    const weekend = [0, 6].includes(new Date(now - back * DAY).getDay())
    const wave = Math.sin(i / 2.3)
    const late = back < 5 // son 5 gün
    return {
      date,
      progress: Math.min(92, Math.round(38 + i * 1.8 + wave * 2)), // genel akademik ilerleme %
      studyMin: Math.max(0, Math.round((weekend ? 25 : 48) + wave * 12 - (late ? 12 : 0))),
      energy: Math.max(1, Math.min(5, Math.round(3.6 + wave * 0.6 - (late ? 0.9 : 0)))),
      stress: Math.max(1, Math.min(5, Math.round(2.2 + (late ? 1.9 : 0) - wave * 0.3))),
      motivation: Math.max(1, Math.min(5, Math.round(3.9 - (late ? 1.2 : 0) + wave * 0.4))),
    }
  })
}

// Ünite / konu bazlı başarı (demo)
export const SEED_UNITS = [
  { name: 'Basınç', pct: 78 }, { name: 'DNA ve Genetik Kod', pct: 64 }, { name: 'Madde ve Endüstri', pct: 55 },
  { name: 'Basit Makineler', pct: 83 }, { name: 'Elektrik Yükleri', pct: 41 },
]

// Henüz Öğrenme Profili testi çözülmediyse gösterilecek örnek profil
export const SEED_PROFILE = { visual: 72, audio: 48, verbal: 61, dominant: 'visual' }
