// lab_surtunme (SERBEST MOD): Sürtünme kuvveti. Eğik düzlem ve yatay yüzey; yüzey cinsi, kütle, açı / dış kuvvet.
// Rehbersiz keşif: canlı F_s–değişken grafiği, blok animasyonu ve görev (kaymanın başladığı açıyı bul).
import { ArrowLeft, RotateCcw, Target } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { G, SURFACES, criticalAngle, horizontal, incline } from './physics.js'

const f1 = (x) => x.toFixed(1)

function FrictionGraph({ points, marker, xLabel, label }) {
  const W = 420, H = 190, L = 40, R = 10, T = 10, B = 30
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y)
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(...ys, 1) * 1.1
  const X = (x) => L + ((x - x0) / (x1 - x0)) * (W - L - R)
  const Y = (y) => T + (1 - y / y1) * (H - T - B)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} style={{ width: '100%', height: 'auto' }}>
      {[0, 0.5, 1].map((f) => <g key={f}><line x1={L} x2={W - R} y1={Y(y1 * f)} y2={Y(y1 * f)} stroke="rgba(255,255,255,.12)" /><text x={L - 5} y={Y(y1 * f) + 4} textAnchor="end" fontSize="10" fill="rgba(255,255,255,.6)">{Math.round(y1 * f)}</text></g>)}
      <polyline fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinejoin="round" points={points.map((p) => `${X(p.x)},${Y(p.y)}`).join(' ')} />
      <line x1={X(marker.x)} x2={X(marker.x)} y1={T} y2={H - B} stroke="#6366f1" strokeDasharray="4 4" />
      <circle cx={X(marker.x)} cy={Y(marker.y)} r="6" fill="#6366f1" />
      <text x={W / 2} y={H - 6} textAnchor="middle" fontSize="11" fill="rgba(255,255,255,.7)">{xLabel}</text>
      <text x="6" y="12" fontSize="11" fill="rgba(255,255,255,.7)">Sürtünme (N)</text>
    </svg>
  )
}

export default function LabSurtunme({ onBack, onDone, onReward }) {
  const [mode, setMode] = useState('egik')
  const [surface, setSurface] = useState('ahsap')
  const [m, setM] = useState(2)
  const [angle, setAngle] = useState(10)
  const [F, setF] = useState(0)
  const [t, setT] = useState({ pos: 0, v: 0 })
  const [slideAt, setSlideAt] = useState(null) // bu yüzeyde kaymanın görüldüğü en küçük açı
  const [won, setWon] = useState(false)
  const raf = useRef(0)
  const s = SURFACES[surface]
  const res = useMemo(() => (mode === 'egik' ? incline({ angleDeg: angle, m, mu_s: s.mu_s, mu_k: s.mu_k }) : horizontal({ F, m, mu_s: s.mu_s, mu_k: s.mu_k })), [mode, angle, F, m, s])
  const crit = criticalAngle(s.mu_s)

  // Kayma animasyonu: ivme a ile (görsel hız ölçeklenmiş)
  useEffect(() => {
    cancelAnimationFrame(raf.current)
    if (res.state !== 'kayiyor') return undefined
    let last = performance.now()
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      setT((o) => { const v = o.v + res.a * dt; const pos = o.pos + v * dt * 0.12; return pos > 1 ? { pos: 0, v: 0 } : { pos, v } })
      raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf.current)
  }, [res.state, res.a])

  // Görev: kayma ilk kez kritik açıya ±1,2° yakınken görülürse → ödül (olay işleyicisinde, efekt değil)
  function changeAngle(a) {
    setAngle(a)
    if (mode !== 'egik' || incline({ angleDeg: a, m, mu_s: s.mu_s, mu_k: s.mu_k }).state !== 'kayiyor') return
    const best = slideAt === null || a < slideAt ? a : slideAt
    setSlideAt(best)
    if (!won && Math.abs(best - crit) <= 1.2) { setWon(true); onReward?.({ xp: 30, streakDelta: 1, labId: 'lab_surtunme' }) }
  }

  const graph = useMemo(() => {
    if (mode === 'egik') {
      const pts = Array.from({ length: 61 }, (_, a) => ({ x: a, y: incline({ angleDeg: a, m, mu_s: s.mu_s, mu_k: s.mu_k }).friction }))
      return { pts, marker: { x: angle, y: res.friction }, x: 'Eğim açısı (°)' }
    }
    const max = Math.max(60, s.mu_s * m * G * 1.6)
    const pts = Array.from({ length: 61 }, (_, i) => { const f = (i / 60) * max; return { x: f, y: horizontal({ F: f, m, mu_s: s.mu_s, mu_k: s.mu_k }).friction } })
    return { pts, marker: { x: Math.min(F, max), y: res.friction }, x: 'Uygulanan kuvvet (N)' }
  }, [mode, m, s, angle, F, res.friction])

  const reset = () => { setAngle(10); setF(0); setSlideAt(null); setT({ pos: 0, v: 0 }) }
  const th = (mode === 'egik' ? angle : 0) * Math.PI / 180
  const pos = res.state === 'kayiyor' ? t.pos : 0
  const bx = 70 + pos * 250, by = 150 - (bx - 70) * Math.tan(th)

  return (
    <div className="stack">
      <div className="toolbar">
        <button className="ghost" onClick={onBack}><ArrowLeft size={15} /> Laboratuvarlar</button>
        <h2 style={{ margin: 0 }}>Sürtünme Kuvveti Laboratuvarı <span className="pill lab-pill">Serbest mod</span></h2>
        <span className="spacer" />
        <button className="ghost" onClick={reset}><RotateCcw size={15} /> Sıfırla</button>
      </div>
      <p className="muted">İstediğin gibi dene: yüzeyi, kütleyi ve eğimi değiştir. Sürtünme ne zaman ağırlığı dengeler, blok ne zaman kayar?</p>

      <div className="card stack">
        <div className="toolbar">
          <div className="seg">{[['egik', 'Eğik düzlem'], ['yatay', 'Yatay yüzey']].map(([k, l]) => <button key={k} className={mode === k ? 'active' : ''} onClick={() => setMode(k)}>{l}</button>)}</div>
          <div className="seg">{Object.entries(SURFACES).map(([k, v]) => <button key={k} className={surface === k ? 'active' : ''} onClick={() => { setSurface(k); setSlideAt(null); setWon(false) }}>{v.label}</button>)}</div>
        </div>
        <div className="controls" style={{ display: 'grid', gap: 10 }}>
          <label>Kütle: <b>{m} kg</b> <input type="range" min="1" max="10" step="0.5" value={m} onChange={(e) => setM(+e.target.value)} /></label>
          {mode === 'egik'
            ? <label>Eğim açısı: <b>{angle}°</b> <input type="range" min="0" max="60" step="0.5" value={angle} onChange={(e) => changeAngle(+e.target.value)} /></label>
            : <label>Uygulanan kuvvet: <b>{F} N</b> <input type="range" min="0" max="80" step="1" value={F} onChange={(e) => setF(+e.target.value)} /></label>}
        </div>

        <svg viewBox="0 0 400 200" role="img" aria-label="Sürtünme sahnesi" style={{ width: '100%', height: 'auto', background: 'rgba(56,189,248,.06)', borderRadius: 12 }}>
          <polygon points={`40,170 360,170 360,${170 - 280 * Math.tan(th) > 10 ? 170 - 280 * Math.tan(th) : 10}`} fill={s.color} opacity=".8" />
          {mode === 'yatay' && <rect x="40" y="168" width="320" height="6" fill={s.color} />}
          <g transform={mode === 'egik' ? `translate(${bx} ${by}) rotate(${-angle})` : `translate(${70 + pos * 250} 158)`}>
            <rect x="-18" y="-30" width="36" height="30" rx="3" fill="#6366f1" /><text y="-10" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="700">{m} kg</text>
          </g>
          {mode === 'yatay' && F > 0 && <g><line x1="30" y1="140" x2={30 + F * 1.2} y2="140" stroke="#22c55e" strokeWidth="4" /><text x="30" y="132" fontSize="11" fill="#22c55e">F = {F} N</text></g>}
        </svg>

        <div className="kpi-grid">
          <div className="kpi"><div><small>Durum</small><strong style={{ color: res.state === 'durgun' ? '#22c55e' : '#f59e0b' }}>{res.state === 'durgun' ? 'Durgun (statik sürtünme)' : 'Kayıyor (kinetik)'}</strong></div></div>
          <div className="kpi"><div><small>Normal kuvvet N</small><strong>{f1(res.N)} N</strong></div></div>
          <div className="kpi"><div><small>Sürtünme kuvveti</small><strong>{f1(res.friction)} N</strong><em>azami statik {f1(res.fsMax)} N</em></div></div>
          <div className="kpi"><div><small>İvme a</small><strong>{f1(res.a)} m/s²</strong></div></div>
        </div>
        <FrictionGraph points={graph.pts} marker={graph.marker} xLabel={graph.x} label="Sürtünme kuvveti grafiği" />
        <p className="muted small">Statik sürtünme, kayma başlayana dek uygulanan kuvveti (ya da ağırlığın eğim bileşenini) dengeler; kayınca sabit kinetik değere düşer (f = μ·N).</p>
      </div>

      <div className={`card ${won ? 'focus-card' : ''}`}>
        <h3><Target size={17} /> Görev</h3>
        {mode !== 'egik' && <p className="muted">Görev eğik düzlemde: moda geç.</p>}
        <p>Bu yüzeyde blok <b>en küçük hangi açıda</b> kaymaya başlıyor? Açıyı küçükten büyüğe yavaşça artır (±1°).</p>
        {slideAt !== null && <p className="small muted">Kayma gözlenen en küçük açı: <b>{slideAt}°</b></p>}
        {won
          ? <p className="banner info">✅ Doğru! Kayma tan θ = μₛ olduğunda başlar. {s.label} için θ ≈ {f1(crit)}°. Bu açı kütleye bağlı değildir. <button className="primary" onClick={onDone}>Laboratuvarlara dön</button></p>
          : <p className="muted small">İpucu: tan θ ile statik sürtünme katsayısı (μₛ = {s.mu_s}) arasındaki ilişkiyi düşün.</p>}
      </div>
    </div>
  )
}
