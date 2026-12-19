// lab_serbest_dusme (SERBEST MOD, LabStage): yükseklik, gezegen, kütle, hava direnci.
import { Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import LabStage from './LabStage.jsx'
import { PLANETS, freeFall } from './physics.js'
import { useLabLog } from './useLabLog.js'

export default function LabSerbestDusme({ onBack, onDone, onReward }) {
  const [log, push, clear] = useLabLog()
  const [h, setH] = useState(50)
  const [planet, setPlanet] = useState('dunya')
  const [drag, setDrag] = useState(false)
  const [m, setM] = useState(1)
  const [t, setT] = useState(0)
  const [running, setRunning] = useState(false)
  const [seen, setSeen] = useState([])
  const raf = useRef(0)
  const g = PLANETS[planet].g
  const k = drag ? 0.25 : 0
  const res = freeFall({ h, g, m, k })
  const at = (tt) => { const s = res.samples; let i = 0; while (i < s.length - 1 && s[i + 1].t < tt) i++; return s[Math.min(i, s.length - 1)] }
  const cur = at(Math.min(t, res.tFall))

  useEffect(() => {
    if (!running) return
    let prev = performance.now(), tt = 0
    const loop = (now) => {
      tt += ((now - prev) / 1000) * 1; prev = now
      if (tt >= res.tFall) { setT(res.tFall); setRunning(false); return }
      setT(tt); raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
  }, [running, res.tFall])

  function start() {
    setT(0); setRunning(true)
    push('Bırakıldı', `${h} m, ${PLANETS[planet].label} (g=${g}), ${drag ? 'hava direnci VAR' : 'boşluk'}.`)
    setTimeout(() => {
      push('Çarpma', `süre ${res.tFall.toFixed(2)} s, hız ${res.vImpact.toFixed(1)} m/s${drag ? ` (limit ${res.vTerminal.toFixed(1)})` : ''}`, 'ok')
    }, Math.min(res.tFall * 1000, 4000))
    setSeen((s) => {
      const key = planet + (drag ? 'h' : 'b'), n = s.includes(key) ? s : [...s, key]
      if (n.length === 3 && s.length < 3) { push('Görev', 'Kütle yerine g ve hava direnci belirliyor: serbest düşmede süre kütleye bağlı değil!', 'ok'); onReward?.({ xp: 30, streakDelta: 1, labId: 'lab_serbest_dusme' }) }
      return n
    })
  }
  const y = 30 + (1 - cur.y / h) * 320
  const graph = res.samples.filter((_, i) => i % 4 === 0)
  const vmax = Math.max(1, ...graph.map((s) => s.v))
  const scene = (
    <svg viewBox="0 0 800 430" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Serbest düşme">
      <rect x="0" y="372" width="800" height="58" fill="#475569" />
      <line x1="120" y1="30" x2="120" y2="372" stroke="#64748b" /><text x="30" y="40" fontSize="12" fill="#e2e8f0">{h} m</text><text x="40" y="368" fontSize="12" fill="#e2e8f0">0 m</text>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1="112" x2="128" y1={30 + f * 342} y2={30 + f * 342} stroke="#94a3b8" />)}
      {graph.filter((s) => s.t <= t).map((s, i) => <circle key={i} cx="180" cy={30 + (1 - s.y / h) * 320} r="4" fill="#38bdf8" opacity=".4" />)}
      <circle cx="180" cy={y} r={8 + m * 1.2} fill="#f59e0b" stroke="#fff" strokeWidth="2" />
      <g transform="translate(360 60)"><rect width="400" height="220" rx="8" fill="rgba(15,23,42,.6)" stroke="#475569" /><text x="10" y="18" fontSize="12" fill="#e2e8f0">v–t grafiği</text>
        <polyline fill="none" stroke="#22d3ee" strokeWidth="2.5" points={graph.map((s) => `${20 + (s.t / res.tFall) * 360},${200 - (s.v / vmax) * 170}`).join(' ')} />
        <circle cx={20 + (Math.min(t, res.tFall) / res.tFall) * 360} cy={200 - (cur.v / vmax) * 170} r="5" fill="#f59e0b" /></g>
      <text x="360" y="320" fontSize="15" fill="#e2e8f0">t = {Math.min(t, res.tFall).toFixed(2)} s · v = {cur.v.toFixed(1)} m/s · yükseklik {cur.y.toFixed(1)} m</text>
    </svg>
  )
  const controls = (
    <div className="stack">
      <label>Yükseklik: {h} m<input type="range" min="5" max="200" value={h} onChange={(e) => { setH(+e.target.value); setT(0) }} /></label>
      <label>Kütle: {m} kg<input type="range" min="1" max="20" value={m} onChange={(e) => { setM(+e.target.value); setT(0) }} /></label>
      <div className="ls-kv"><div><span>g</span><b>{g} m/s²</b></div><div><span>Düşme süresi</span><b>{res.tFall.toFixed(2)} s</b></div><div><span>Çarpma hızı</span><b>{res.vImpact.toFixed(1)} m/s</b></div></div>
    </div>
  )
  const about = <div className="stack"><p>Boşlukta h = ½gt², v = gt. Süre kütleye bağlı değildir. Hava direnciyle hız bir <b>limit hıza</b> yaklaşır.</p><p><b>Görev:</b> Dünya (boşluk), Ay (boşluk) ve Dünya (hava direnci) için birer kez bırak. {seen.length >= 3 && <button className="primary" onClick={onDone}>Laboratuvarlara dön</button>}</p></div>
  const toolbar = (
    <>
      {Object.entries(PLANETS).map(([id, p]) => <button key={id} className={planet === id ? 'primary' : 'ghost'} onClick={() => { setPlanet(id); setT(0) }}>{p.label}</button>)}
      <button className={drag ? 'primary' : 'ghost'} onClick={() => { setDrag((d) => !d); setT(0) }}>Hava direnci</button>
      <button className="primary" onClick={start} disabled={running}><Play size={15} /> Bırak</button>
      <button className="ghost" onClick={() => { setRunning(false); setT(0) }}><RotateCcw size={15} /> Sıfırla</button>
    </>
  )
  return <LabStage title="Serbest Düşme (Serbest)" category="FİZİK" onBack={onBack} hint="Gezegen seç, hava direncini aç/kapat, cismi bırak." equation="h = ½ g t²   ·   v = g t" controls={controls} about={about} log={log} onClearLog={clear} toolbar={toolbar} mission={seen.length >= 3 ? 'Görev tamam ✅' : `Görev: 3 farklı deney (${seen.length}/3)`} stats={[['Süre', `${res.tFall.toFixed(2)} s`], ['Hız', `${res.vImpact.toFixed(1)} m/s`]]}>{scene}</LabStage>
}
