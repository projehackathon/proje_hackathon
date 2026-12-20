// Ebeveyn paneli: akademik takip + Ruhsal İyi Oluş / Duyuşsal Takip Göstergesi (gözlemsel, teşhis amaçlı değildir).
import { Activity, BookOpen, Clock, HeartPulse, LifeBuoy, MessageSquare, TriangleAlert } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { BarChart, Legend, LineChart, RadarChart } from '../components/charts/charts.jsx'
import { CHANNELS } from '../pretest/bank/index.js'
import { getStudent } from '../api.js'
import { progressService, wellbeingService } from '../services/wellbeingService.js'

const PERIODS = [[7, 'Son 7 gün'], [14, 'Son 14 gün'], [28, 'Son 4 hafta']]
const MOOD = ['—', 'çok düşük', 'düşük', 'orta', 'iyi', 'çok iyi']
const fmt = (d) => d.slice(8, 10) + '.' + d.slice(5, 7)

const EMO = { kaygı: 'Kaygılı', bıkkınlık: 'Sıkılmış', kafa_karışıklığı: 'Kafası karışık', motivasyonlu: 'Motivasyonlu', nötr: 'Nötr' }
const RISK = { green: ['Düşük', 'risk-green'], yellow: ['Orta', 'risk-yellow'], red: ['Yüksek', 'risk-red'] }

/** Canlı motor: ders içi davranış + sohbet mesajlarının duygu analizi. Check-in/demo verisinden ayrı bir kaynaktır. */
function useLive(studentKey) {
  const [live, setLive] = useState(null)
  useEffect(() => {
    if (!studentKey) return
    let on = true
    const load = () => getStudent(studentKey).then((x) => on && setLive(x)).catch(() => on && setLive(null))
    load()
    const t = setInterval(load, 4000)
    return () => { on = false; clearInterval(t) }
  }, [studentKey])
  return live
}

function Kpi({ icon: Icon, label, value, sub, tone = '' }) {
  return (
    <div className={`kpi ${tone}`}>
      <span className="kpi-icon"><Icon size={18} /></span>
      <div><small>{label}</small><strong>{value}</strong>{sub && <em>{sub}</em>}</div>
    </div>
  )
}

export default function ParentDashboard({ student, onMessage, viewer = 'Ebeveyn' }) {
  const id = student.id
  const [period, setPeriod] = useState(28)
  const [tick, setTick] = useState(0)
  const live = useLive(student.studentId)
  const liveEmo = live?.emotion ?? null

  useEffect(() => {
    const on = () => setTick((t) => t + 1)
    for (const e of ['mg:pretest', 'mg:wellbeing', 'storage']) window.addEventListener(e, on)
    return () => { for (const e of ['mg:pretest', 'mg:wellbeing', 'storage']) window.removeEventListener(e, on) }
  }, [])

  // tick: test/check-in sonrası yeniden hesapla
  const d = useMemo(() => {
    void tick
    return {
      series: progressService.series(id, period, liveEmo),
      profile: progressService.profile(id),
      alert: wellbeingService.alert(id, liveEmo),
      focus: wellbeingService.focus(id),
      overall: progressService.overall(id),
      week: progressService.weeklyStudyMin(id),
      units: progressService.units(),
      today: wellbeingService.series(id, 1)[0],
    }
  }, [id, period, tick, liveEmo])

  const labels = d.series.map((x) => fmt(x.date))
  const dom = d.profile.dominant === 'dengeli' ? 'Dengeli' : CHANNELS[d.profile.dominant]
  const last = d.series.at(-1)

  return (
    <div className="stack">
      <div className="toolbar">
        <div><h2 style={{ margin: 0 }}>{student.fullName}</h2><small className="muted">{student.sinif}. sınıf · {viewer} görünümü</small></div>
        <span className="spacer" />
        <div className="seg" role="tablist" aria-label="Dönem filtresi">
          {PERIODS.map(([v, l]) => <button key={v} role="tab" aria-selected={period === v} className={period === v ? 'active' : ''} onClick={() => setPeriod(v)}>{l}</button>)}
        </div>
      </div>

      <div className="kpi-grid">
        <Kpi icon={BookOpen} label="Genel akademik ilerleme" value={`%${d.overall}`} sub="demo verisi" />
        <Kpi icon={Clock} label="Haftalık çalışma süresi" value={`${Math.floor(d.week / 60)} sa ${d.week % 60} dk`} />
        <Kpi icon={Activity} label="Baskın öğrenme profili" value={dom} sub={d.profile.live ? 'son testten (canlı)' : 'örnek profil: test çözülmedi'} />
        {live && live.emotion.confidence >= 0.6
          ? <Kpi icon={HeartPulse} label="Güncel iyi oluş / motivasyon" value={EMO[live.emotion.label] ?? live.emotion.label} sub={`canlı: son sohbet/ders · güven %${Math.round(live.emotion.confidence * 100)}`} tone={['kaygı', 'bıkkınlık', 'kafa_karışıklığı'].includes(live.emotion.label) ? 'warn' : ''} />
          : <Kpi icon={HeartPulse} label="Güncel iyi oluş / motivasyon" value={`Motivasyon ${MOOD[last.motivation]}`} sub={`check-in/demo · Enerji ${MOOD[last.energy]} · Stres ${MOOD[last.stress]}`} tone={d.alert ? 'warn' : ''} />}
      </div>

      <section className="card stack">
        <h3>Akademik gelişim</h3>
        <LineChart label="Genel akademik ilerleme yüzdesi" labels={labels} series={[{ name: 'İlerleme %', color: '#25567B', values: d.series.map((x) => x.progress) }]} />
        <div className="two-col">
          <div>
            <h4>Bilişsel profil {d.profile.live && <span className="pill risk-green">canlı</span>}</h4>
            <RadarChart label="Görsel, işitsel ve sözel profil" axes={[{ label: 'Görsel', value: d.profile.visual }, { label: 'İşitsel', value: d.profile.audio }, { label: 'Sözel', value: d.profile.verbal }]} />
            <p className="muted small">Bilişsel Eğilim ve Öğrenme Profili: IQ puanı değildir, öğrenme tercihi göstergesidir.</p>
          </div>
          <div>
            <h4>Ünite / konu bazlı başarı</h4>
            <BarChart label="Ünite başarı yüzdeleri" items={d.units} />
          </div>
        </div>
      </section>

      {live && (
        <section className="card stack">
          <h3><Activity size={18} /> Canlı ders ve sohbet durumu <span className="pill risk-green">canlı</span></h3>
          <div className="kpi-grid">
            <Kpi icon={HeartPulse} label="Sohbetten çıkan duygu" value={live.emotion.confidence >= 0.6 ? EMO[live.emotion.label] ?? live.emotion.label : 'Belirsiz / nötr'} sub={`güven %${Math.round(live.emotion.confidence * 100)} · Türkçe metin analizi`} tone={['kaygı', 'bıkkınlık', 'kafa_karışıklığı'].includes(live.emotion.label) && live.emotion.confidence >= 0.6 ? 'warn' : ''} />
            <Kpi icon={TriangleAlert} label="Derse kopma riski (canlı)" value={`${RISK[live.risk >= 0.6 ? 'red' : live.risk >= 0.4 ? 'yellow' : 'green'][0]} (${live.risk.toFixed(2)})`} sub="doğru/yanlış, süre ve duygudan" tone={live.risk >= 0.4 ? 'warn' : ''} />
          </div>
          <p className="muted small">Bu bölüm öğrencinin ders sırasındaki davranışı ve koçla yazışmasından hesaplanır. Aşağıdaki grafikler ise günlük "Bugün nasılsın?" check-in'ine ve demo geçmişe dayanır; ikisi farklı sinyallerdir, birbirini düzeltmez.</p>
        </section>
      )}

      <section className="card stack">
        <h3><HeartPulse size={18} /> Ruhsal İyi Oluş / Duyuşsal Takip Göstergesi</h3>
        <p className="banner info small">Bu göstergeler gözlemseldir; tıbbi veya psikolojik teşhis yerine geçmez.</p>
        {d.alert && (
          <div className="alert-card" role="alert">
            <TriangleAlert size={22} />
            <div>
              <strong>Dikkat / Destek Önerisi</strong>
              <p>{d.alert.text} (son 5 gün ort. stres {d.alert.stress}/5, motivasyon {d.alert.motivation}/5)</p>
              <button className="primary" onClick={onMessage}><MessageSquare size={15} /> {viewer === 'Ebeveyn' ? 'Öğretmene Mesaj Gönder' : 'Veliye Mesaj Gönder'}</button>
            </div>
          </div>
        )}
        <LineChart label="Haftalık duygu durumu, stres ve motivasyon eğilimi" labels={labels} min={1} max={5} height={200}
          series={[{ name: 'Enerji', color: '#1F6B48', values: d.series.map((x) => x.energy) }, { name: 'Stres / kaygı', color: '#B91C1C', values: d.series.map((x) => x.stress) }, { name: 'Motivasyon', color: '#1D4ED8', values: d.series.map((x) => x.motivation) }]} />
        <Legend items={[{ name: 'Enerji', color: '#1F6B48' }, { name: 'Stres / kaygı', color: '#B91C1C' }, { name: 'Motivasyon', color: '#1D4ED8' }]} />
        <div className={`focus-card ${d.focus.level}`}>
          <LifeBuoy size={18} />
          <div><strong>Odaklanma ve yorgunluk: {d.focus.label}</strong><p className="muted small">{d.focus.note} {d.focus.fromTest ? '(son testin yanıt süreleri ve hata dizilerinden, gözlemsel)' : ''}</p></div>
        </div>
      </section>
    </div>
  )
}
