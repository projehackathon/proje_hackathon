// Ruhsal İyi Oluş / Duyuşsal Takip Göstergesi (gözlemsel, teşhis amaçlı değildir).
// Seed (4 hafta) + öğrencinin günlük check-in'leri (aynı güne yazılan seed'i ezer). localStorage.
// TODO(backend): check-in'leri sunucuda sakla; KVKK kapsamında veli/öğretmen erişimini kayıt altına al.
import { push } from './remoteStore.js'
import { SEED_PROFILE, SEED_UNITS, dayKey, seedDays } from '../data/seed4weeks.js'
import { pretestService } from './pretestService.js'

const key = (id) => `mg.wellbeing.${id}`
const read = (id) => { try { return JSON.parse(localStorage.getItem(key(id))) ?? {} } catch { return {} } }
const LIVE_EFFECT = {
  motivasyonlu: (d) => ({ motivation: Math.max(d.motivation, 4), stress: Math.min(d.stress, 2) }),
  kaygı: (d) => ({ stress: Math.max(d.stress, 4) }),
  bıkkınlık: (d) => ({ motivation: Math.min(d.motivation, 2), energy: Math.min(d.energy, 3) }),
  kafa_karışıklığı: (d) => ({ stress: Math.max(d.stress, 3), motivation: Math.min(d.motivation, 3) }),
}
const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0)

export const wellbeingService = {
  /** Son `days` günün birleşik serisi (seed + check-in). */
  series(studentId, days = 28, live = null) {
    const mine = read(studentId)
    const out = seedDays(28).map((d) => ({ ...d, ...(mine[d.date] ?? {}), checkedIn: !!mine[d.date] }))
    // Canlı sohbet duygusu bugünün noktasına yansır; öğrencinin kendi check-in'i (öz-beyan) varsa o kazanır.
    const today = out.at(-1)
    if (live && today && !today.checkedIn && live.confidence >= 0.6) {
      const adj = LIVE_EFFECT[live.label]
      if (adj) Object.assign(today, adj(today), { fromChat: true })
    }
    return out.slice(-days)
  },
  checkedInToday: (studentId) => !!read(studentId)[dayKey(Date.now())],
  addCheckIn(studentId, { energy, stress, motivation }) {
    const all = read(studentId)
    all[dayKey(Date.now())] = { energy, stress, motivation }
    localStorage.setItem(key(studentId), JSON.stringify(all))
    push(key(studentId))
    window.dispatchEvent(new CustomEvent('mg:wellbeing', { detail: { studentId } }))
  },

  /** Anlamlı stres artışı / motivasyon düşüşü: son 5 gün vs önceki 7 gün. */
  alert(studentId, live = null) {
    const s = this.series(studentId, 28, live)
    const recent = s.slice(-5), before = s.slice(-12, -5)
    const stress = avg(recent.map((d) => d.stress)), mot = avg(recent.map((d) => d.motivation))
    const stressUp = stress - avg(before.map((d) => d.stress)), motDown = avg(before.map((d) => d.motivation)) - mot
    if (stress >= 3.5 || stressUp >= 1 || motDown >= 1)
      return { stress: +stress.toFixed(1), motivation: +mot.toFixed(1), text: 'Son günlerde stres eğilimi yükseldi ve/veya motivasyon düştü. Çocuğunuzla sakin bir sohbet etmek ve öğretmeniyle paylaşmak faydalı olabilir.' }
    return null
  },

  /** Odaklanma ve yorgunluk (gözlemsel): son testte ilk yarı vs ikinci yarı yanıt süresi ve art arda hata. */
  focus(studentId) {
    const last = pretestService.latest(studentId)
    if (!last?.details?.length) return { level: 'iyi', label: 'İyi', note: 'Henüz test verisi yok; demo göstergesi.', fromTest: false }
    const t = last.details.map((d) => d.responseTimeMs).filter(Boolean)
    const half = Math.floor(t.length / 2)
    const a = avg(t.slice(0, half)), b = avg(t.slice(half))
    let wrongRun = 0, maxRun = 0
    for (const d of last.details) { wrongRun = d.correct ? 0 : wrongRun + 1; maxRun = Math.max(maxRun, wrongRun) }
    const slower = a ? (b - a) / a : 0
    if (slower > 0.4 || maxRun >= 4) return { level: 'dikkat', label: 'Yorgunluk işareti', note: 'Testin ikinci yarısında yanıt süresi uzadı ya da art arda hata arttı.', fromTest: true }
    return { level: 'iyi', label: 'Dengeli', note: 'Test boyunca yanıt süreleri ve doğruluk dengeli kaldı.', fromTest: true }
  },
}

export const progressService = {
  series: (id, days = 28, live = null) => wellbeingService.series(id, days, live),
  overall: (id) => wellbeingService.series(id, 28).at(-1).progress,
  weeklyStudyMin(id) { return wellbeingService.series(id, 7).reduce((a, d) => a + d.studyMin, 0) },
  units: () => SEED_UNITS,
  /** Bilişsel profil: son test varsa canlı, yoksa seed. */
  profile(studentId) {
    const t = pretestService.latest(studentId)
    if (!t) return { ...SEED_PROFILE, live: false }
    return { visual: t.channels.visual.pct, audio: t.channels.audio.pct, verbal: t.channels.verbal.pct, dominant: t.dominant, live: true, at: t.at }
  },
}
