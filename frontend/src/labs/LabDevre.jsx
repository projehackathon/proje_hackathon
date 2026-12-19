// lab_devre (SERBEST MOD): Devre kur + ampermetre / voltmetre. Seri ve paralel bağlama, yanlış ölçü aleti bağlantısı uyarıları.
// Görev: ölçmeden önce akımı hesapla; ölçümle karşılaştır.
import { ArrowLeft, Target } from 'lucide-react'
import { useState } from 'react'
import { circuit } from './physics.js'

const f2 = (x) => x.toFixed(2)

function Bulb({ x, y, p, pMax, label }) {
  const glow = Math.min(1, p / pMax)
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={20 + glow * 6} fill="#fde047" opacity={0.15 + glow * 0.45} />
      <circle r="14" fill="none" stroke="#e5e7eb" strokeWidth="2.5" />
      <circle r="9" fill="#fde047" opacity={0.2 + glow * 0.8} />
      <text y="38" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,.8)">{label}</text>
    </g>
  )
}

export default function LabDevre({ onBack, onDone, onReward }) {
  const [V, setV] = useState(18)
  const [n, setN] = useState(2)
  const [R, setR] = useState([6, 3, 9])
  const [mode, setMode] = useState('seri')
  const [am, setAm] = useState('seri')
  const [vm, setVm] = useState('paralel')
  const [guess, setGuess] = useState('')
  const [checked, setChecked] = useState(false)
  const [won, setWon] = useState(false)
  const rs = R.slice(0, n)
  const c = circuit({ V, R: rs, mode, ammeter: am, voltmeter: vm }) // hesap ucuz: bellekleme gerekmez
  const pMax = Math.max(...c.power, 0.001)
  const g = parseFloat(guess.replace(',', '.'))
  const good = checked && Number.isFinite(g) && c.ammeterReading !== null && Math.abs(g - c.I) / c.I <= 0.05 && !c.warning
  function compare() {
    setChecked(true)
    const ok = Number.isFinite(g) && c.ammeterReading !== null && Math.abs(g - c.I) / c.I <= 0.05 && !c.warning
    if (ok && !won) { setWon(true); onReward?.({ xp: 30, streakDelta: 1, labId: 'lab_devre' }) }
  }

  const wire = { stroke: '#94a3b8', strokeWidth: 3, fill: 'none' }
  const ys = mode === 'paralel' ? rs.map((_, i) => 40 + (i * 130) / Math.max(1, n - 1 || 1)) : []
  return (
    <div className="stack">
      <div className="toolbar">
        <button className="ghost" onClick={onBack}><ArrowLeft size={15} /> Laboratuvarlar</button>
        <h2 style={{ margin: 0 }}>Devre Laboratuvarı <span className="pill lab-pill">Serbest mod</span></h2>
      </div>
      <p className="muted">Pil, dirençler ve ölçü aletleriyle kendi devreni kur. Ampermetre ve voltmetre doğru bağlanmazsa ne olur?</p>

      <div className="card stack">
        <div className="toolbar">
          <div className="seg">{[['seri', 'Seri'], ['paralel', 'Paralel']].map(([k, l]) => <button key={k} className={mode === k ? 'active' : ''} onClick={() => setMode(k)}>{l}</button>)}</div>
          <div className="seg">{[1, 2, 3].map((k) => <button key={k} className={n === k ? 'active' : ''} onClick={() => setN(k)}>{k} direnç</button>)}</div>
        </div>
        <div className="controls" style={{ display: 'grid', gap: 10 }}>
          <label>Pil gerilimi: <b>{V} V</b> <input type="range" min="3" max="24" value={V} onChange={(e) => setV(+e.target.value)} /></label>
          {rs.map((r, i) => <label key={i}>R{i + 1}: <b>{r} Ω</b> <input type="range" min="1" max="20" value={r} onChange={(e) => setR((o) => o.map((x, k) => (k === i ? +e.target.value : x)))} /></label>)}
          <div className="toolbar">
            <span>Ampermetre:</span><div className="seg">{[['seri', 'Seri'], ['paralel', 'Paralel']].map(([k, l]) => <button key={k} className={am === k ? 'active' : ''} onClick={() => setAm(k)}>{l}</button>)}</div>
            <span>Voltmetre (R1):</span><div className="seg">{[['paralel', 'Paralel'], ['seri', 'Seri']].map(([k, l]) => <button key={k} className={vm === k ? 'active' : ''} onClick={() => setVm(k)}>{l}</button>)}</div>
          </div>
        </div>

        <svg viewBox="0 0 420 220" role="img" aria-label="Devre şeması" style={{ width: '100%', height: 'auto', background: 'rgba(255,255,255,.03)', borderRadius: 12 }}>
          <path {...wire} d="M40 30 H380 V190 H40 Z" />
          <g transform="translate(40 110)"><rect x="-14" y="-24" width="28" height="48" fill="#0f172a" stroke="#f87171" strokeWidth="3" /><text y="5" textAnchor="middle" fontSize="11" fill="#f87171">{V}V</text></g>
          {mode === 'seri'
            ? rs.map((r, i) => <Bulb key={i} x={120 + i * 90} y={30} p={c.power[i]} pMax={pMax} label={`R${i + 1}=${r}Ω`} />)
            : rs.map((r, i) => <g key={i}><path {...wire} d={`M120 ${ys[i]} H380`} /><Bulb x={250} y={ys[i]} p={c.power[i]} pMax={pMax} label={`R${i + 1}=${r}Ω`} /></g>)}
          <g transform="translate(210 190)"><circle r="17" fill="#0f172a" stroke={am === 'seri' ? '#22c55e' : '#ef4444'} strokeWidth="3" /><text y="5" textAnchor="middle" fontWeight="800" fill="#fff">A</text></g>
          <g transform={`translate(${mode === 'seri' ? 120 : 330} ${mode === 'seri' ? 90 : ys[0] + 40})`}><circle r="17" fill="#0f172a" stroke={vm === 'paralel' ? '#22c55e' : '#ef4444'} strokeWidth="3" /><text y="5" textAnchor="middle" fontWeight="800" fill="#fff">V</text></g>
        </svg>

        <div className="kpi-grid">
          <div className="kpi"><div><small>Ampermetre</small><strong>{c.ammeterReading === null ? '— KISA DEVRE' : `${f2(c.effectiveI)} A`}</strong></div></div>
          <div className="kpi"><div><small>Voltmetre (R1)</small><strong>{f2(c.voltmeterReading)} V</strong></div></div>
          <div className="kpi"><div><small>Eşdeğer direnç</small><strong>{f2(c.total)} Ω</strong></div></div>
          <div className="kpi"><div><small>Toplam güç</small><strong>{f2(c.power.reduce((a, b) => a + b, 0))} W</strong></div></div>
        </div>
        {c.warning && <p className="banner warn" role="alert">⚠️ {c.warning}</p>}
        <p className="muted small">Seride akım her yerde aynıdır, gerilim bölünür; paralelde gerilim aynıdır, akım kollara bölünür. Ohm Kanunu: V = I · R.</p>
      </div>

      <div className={`card stack ${won ? 'focus-card' : ''}`}>
        <h3><Target size={17} /> Görev: ölçmeden önce hesapla</h3>
        <p>Bu devrede ampermetre kaç amper gösterecek? Önce <b>I = V / R<sub>eş</sub></b> ile hesapla, sonra karşılaştır. (Ölçü aletlerini doğru bağla.)</p>
        <div className="toolbar">
          <input value={guess} onChange={(e) => { setGuess(e.target.value); setChecked(false) }} placeholder="Tahminin (A)" aria-label="Akım tahmini" style={{ maxWidth: 160 }} />
          <button className="primary" disabled={!guess} onClick={compare}>Karşılaştır</button>
        </div>
        {checked && !good && !won && <p className="banner warn">{c.warning ? 'Önce ölçü aletlerini doğru bağla.' : `Ölçülen ${f2(c.I)} A. Tahminin biraz farklı: Reş = ${f2(c.total)} Ω ile tekrar hesapla (±%5 kabul).`}</p>}
        {won && <p className="banner info">✅ Harika! Hesabın ölçümle uyuştu. <button className="primary" onClick={onDone}>Laboratuvarlara dön</button></p>}
      </div>
    </div>
  )
}
