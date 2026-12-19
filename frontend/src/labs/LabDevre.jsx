// lab_devre (SERBEST MOD, LabStage): devre kur + ampermetre/voltmetre. Yanlış bağlantı uyarıları "Ne oldu" günlüğünde.
import { useState } from 'react'
import LabStage from './LabStage.jsx'
import { circuit } from './physics.js'
import { useLabLog } from './useLabLog.js'

const f2 = (x) => x.toFixed(2)

function Bulb({ x, y, p, pMax, label }) {
  const glow = Math.min(1, p / pMax)
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={30 + glow * 10} fill="#fde047" opacity={0.12 + glow * 0.45} />
      <circle r="22" fill="#0f172a" stroke="#e5e7eb" strokeWidth="3" />
      <circle r="14" fill="#fde047" opacity={0.2 + glow * 0.8} />
      <text y="52" textAnchor="middle" fontSize="14" fontWeight="700" fill="#e2e8f0">{label}</text>
    </g>
  )
}

export default function LabDevre({ onBack, onDone, onReward }) {
  const [log, push, clear] = useLabLog()
  const [V, setV] = useState(18)
  const [n, setN] = useState(2)
  const [R, setR] = useState([6, 3, 9])
  const [mode, setMode] = useState('seri')
  const [am, setAm] = useState('seri')
  const [vm, setVm] = useState('paralel')
  const [guess, setGuess] = useState('')
  const [won, setWon] = useState(false)
  const rs = R.slice(0, n)
  const c = circuit({ V, R: rs, mode, ammeter: am, voltmeter: vm })
  const pMax = Math.max(...c.power, 0.001)
  const wire = { stroke: '#94a3b8', strokeWidth: 4, fill: 'none', strokeLinecap: 'round' }

  function meter(kind, value) {
    const nextAm = kind === 'am' ? value : am, nextVm = kind === 'vm' ? value : vm
    if (kind === 'am') setAm(value); else setVm(value)
    const w = circuit({ V, R: rs, mode, ammeter: nextAm, voltmeter: nextVm }).warning
    push(kind === 'am' ? 'A' : 'V', `${kind === 'am' ? 'Ampermetre' : 'Voltmetre'} ${value} bağlandı.${w ? ' ' + w : ''}`, w ? 'warn' : 'ok')
  }
  function setTopology(m) { setMode(m); push('Devre', `${m === 'seri' ? 'Seri' : 'Paralel'} bağlama: eşdeğer direnç ${f2(circuit({ V, R: rs, mode: m }).total)} Ω.`) }
  function compare() {
    const g = parseFloat(guess.replace(',', '.'))
    if (c.warning) return push('Görev', 'Önce ölçü aletlerini doğru bağla.', 'warn')
    if (Number.isFinite(g) && Math.abs(g - c.I) / c.I <= 0.05) {
      push('Görev', `Doğru! Hesabın (${f2(g)} A) ölçümle (${f2(c.I)} A) uyuştu.`, 'ok')
      if (!won) { setWon(true); onReward?.({ xp: 30, streakDelta: 1, labId: 'lab_devre' }) }
    } else push('Görev', `Ölçülen ${f2(c.I)} A. I = V / Reş ile tekrar hesapla (Reş = ${f2(c.total)} Ω, ±%5 kabul).`, 'warn')
  }

  const ys = mode === 'paralel' ? rs.map((_, i) => (rs.length === 1 ? 130 : 70 + (i * 120) / (rs.length - 1))) : []
  const scene = (
    <svg viewBox="0 0 800 380" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Devre şeması">
      <path {...wire} d="M120 70 H700 V310 H120 Z" />
      <rect x="95" y="165" width="50" height="80" rx="6" fill="#0f172a" stroke="#f87171" strokeWidth="4" /><text x="120" y="212" textAnchor="middle" fontSize="18" fontWeight="800" fill="#f87171">{V}V</text>
      {mode === 'seri'
        ? rs.map((r, i) => <Bulb key={i} x={260 + i * 150} y={70} p={c.power[i]} pMax={pMax} label={`R${i + 1}=${r}Ω`} />)
        : rs.map((r, i) => <g key={i}><path {...wire} d={`M260 ${ys[i] + 60} H700`} /><Bulb x={480} y={ys[i] + 60} p={c.power[i]} pMax={pMax} label={`R${i + 1}=${r}Ω`} /></g>)}
      <g transform="translate(410 310)"><circle r="24" fill="#0f172a" stroke={am === 'seri' ? '#22c55e' : '#ef4444'} strokeWidth="4" /><text y="7" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">A</text></g>
      <g transform={`translate(${mode === 'seri' ? 260 : 640} ${mode === 'seri' ? 160 : (ys[0] ?? 130) + 120})`}><circle r="24" fill="#0f172a" stroke={vm === 'paralel' ? '#22c55e' : '#ef4444'} strokeWidth="4" /><text y="7" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">V</text></g>
      <g fontSize="15" fontWeight="700" fill="#e2e8f0"><text x="40" y="30">Ampermetre: {c.ammeterReading === null ? 'KISA DEVRE' : `${f2(c.effectiveI)} A`}</text><text x="300" y="30">Voltmetre: {f2(c.voltmeterReading)} V</text></g>
    </svg>
  )

  const controls = (
    <>
      <label>Pil gerilimi: <b>{V} V</b><input type="range" min="3" max="24" value={V} onChange={(e) => setV(+e.target.value)} /></label>
      {rs.map((r, i) => <label key={i}>R{i + 1}: <b>{r} Ω</b><input type="range" min="1" max="20" value={r} onChange={(e) => setR((o) => o.map((x, k) => (k === i ? +e.target.value : x)))} /></label>)}
      <div className="ls-kv">
        <div><span>Eşdeğer direnç</span><b>{f2(c.total)} Ω</b></div>
        <div><span>Devre akımı</span><b>{f2(c.I)} A</b></div>
        <div><span>Toplam güç</span><b>{f2(c.power.reduce((a, b) => a + b, 0))} W</b></div>
        {c.branches.map((b, i) => <div key={i}><span>R{i + 1}: gerilim / akım</span><b>{f2(b.V)} V · {f2(b.I)} A</b></div>)}
      </div>
      {c.warning && <p className="banner warn" role="alert">⚠️ {c.warning}</p>}
    </>
  )
  const about = (
    <div className="stack">
      <p><b>Seri:</b> akım her yerde aynı, gerilim bölünür; Reş = R₁ + R₂ + … <b>Paralel:</b> gerilim aynı, akım kollara bölünür; 1/Reş = Σ 1/R.</p>
      <p><b>Ampermetre</b> devreye <b>seri</b>, <b>voltmetre</b> elemana <b>paralel</b> bağlanır. Aksi hâlde kısa devre ya da akımsız devre olur.</p>
      <p><b>Görev:</b> ölçmeden önce I = V / Reş değerini hesapla ve tahmin kutusuna yaz.</p>
      <div className="toolbar"><input value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Akım tahmini (A)" aria-label="Akım tahmini" style={{ maxWidth: 170 }} /><button className="primary" disabled={!guess} onClick={compare}>Karşılaştır</button></div>
      {won && <button className="primary" onClick={onDone}>Laboratuvarlara dön</button>}
    </div>
  )
  const toolbar = (
    <>
      <div className="seg">{[['seri', 'Seri'], ['paralel', 'Paralel']].map(([k, l]) => <button key={k} className={mode === k ? 'active' : ''} onClick={() => setTopology(k)}>{l}</button>)}</div>
      <div className="seg">{[1, 2, 3].map((k) => <button key={k} className={n === k ? 'active' : ''} onClick={() => { setN(k); push('Devre', `${k} direnç kullanılıyor.`) }}>{k} direnç</button>)}</div>
      <span className="muted small">Ampermetre:</span><div className="seg">{[['seri', 'Seri'], ['paralel', 'Paralel']].map(([k, l]) => <button key={k} className={am === k ? 'active' : ''} onClick={() => meter('am', k)}>{l}</button>)}</div>
      <span className="muted small">Voltmetre:</span><div className="seg">{[['paralel', 'Paralel'], ['seri', 'Seri']].map(([k, l]) => <button key={k} className={vm === k ? 'active' : ''} onClick={() => meter('vm', k)}>{l}</button>)}</div>
    </>
  )
  return <LabStage title="Devre & Ampermetre" category="FİZİK" onBack={onBack} hint="Pil ve dirençlerle devre kur. Ölçü aletlerini yanlış bağlarsan ne olur?" equation="V = I · R" controls={controls} about={about} log={log} onClearLog={clear} toolbar={toolbar} mission={won ? 'Görev tamam ✅' : 'Görev: akımı önce hesapla'}>{scene}</LabStage>
}
