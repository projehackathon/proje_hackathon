// lab_kimya_serbest (SERBEST MOD, LabStage): 1A metalleri suya bırak. Yüzer/batar, H₂ hacmi, sıcaklık, alev testi, fenolftalein.
import { Flame, FlaskConical, RotateCcw, Thermometer } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import LabStage from './LabStage.jsx'
import { ALKALI, equation, floats, h2Volume } from './physics.js'
import { useLabLog } from './useLabLog.js'

const SURFACE_Y = 236, BOTTOM_Y = 360
const rateOf = (sym, heat) => 0.1 * ALKALI[sym].reactivity ** 1.7 * (1 + (heat ? 0.5 : 0))

export default function LabKimyaSerbest({ onBack, onDone, onReward }) {
  const [log, push, clear] = useLabLog()
  const [, frame] = useState(0)
  const [heater, setHeater] = useState(false)
  const [phenol, setPhenol] = useState(false)
  const [temp, setTemp] = useState(25)
  const [h2, setH2] = useState(0)
  const [flame, setFlame] = useState(null)
  const [last, setLast] = useState(null)
  const [tried, setTried] = useState([])
  const sim = useRef({ pieces: [], bubbles: [], temp: 25, h2: 0, shake: 0, id: 0, heater: false })
  const raf = useRef(0)
  sim.current.heater = heater

  // Animasyon döngüsü: parça varken çalışır
  useEffect(() => {
    let prev = performance.now()
    const loop = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      const S = sim.current
      let active = false
      for (const p of S.pieces) {
        if (p.done) continue
        active = true
        const a = ALKALI[p.sym]
        if (p.y < (floats(p.sym) ? SURFACE_Y - 8 : BOTTOM_Y - 10)) p.y += (floats(p.sym) ? 240 : 150) * dt // düşüş / batış
        else p.landed = true
        if (floats(p.sym) && p.landed) p.x += Math.sin(now / 300 + p.id) * 18 * dt // yüzeyde savrulma
        const rate = rateOf(p.sym, S.heater)
        p.r = Math.min(1, p.r + rate * dt)
        const dv = rate * dt * h2Volume(p.sym)
        S.h2 += dv
        S.temp += rate * dt * (1.2 + a.reactivity) * (a.reactivity >= 4 ? 3 : 1)
        if (Math.random() < Math.min(1, rate * dt * 40)) S.bubbles.push({ x: p.x + (Math.random() - 0.5) * 16, y: p.y, vy: 60 + Math.random() * 60 })
        if (a.reactivity >= 4 && !p.burst && p.r > 0.4) { p.burst = true; S.shake = 0.6; push(p.sym, `${a.name} şiddetle tepkime verdi, parçalandı!`, 'warn') }
        if (p.r >= 1) {
          p.done = true
          push(p.sym, `Hepsi tepkimeye girdi: ${h2Volume(p.sym).toFixed(1)} mL hidrojen. ${equation(p.sym)}`, 'ok')
        }
      }
      S.temp = Math.max(25, S.temp - dt * 0.15 + (S.heater ? dt * 1.2 : 0))
      for (const b of S.bubbles) { b.y -= b.vy * dt; b.x += (Math.random() - 0.5) * 20 * dt }
      S.bubbles = S.bubbles.filter((b) => b.y > 100)
      S.shake = Math.max(0, S.shake - dt)
      setTemp(S.temp); setH2(S.h2)
      frame((n) => (n + 1) % 1e6)
      if (active || S.bubbles.length || S.shake > 0 || S.heater || S.temp > 25.3) raf.current = requestAnimationFrame(loop)
      else raf.current = 0
    }
    sim.current.kick = () => { if (!raf.current) { prev = performance.now(); raf.current = requestAnimationFrame(loop) } }
    return () => { cancelAnimationFrame(raf.current); raf.current = 0 }
  }, [push])

  function drop(sym) {
    const S = sim.current, a = ALKALI[sym]
    S.pieces.push({ id: ++S.id, sym, x: 400 + (Math.random() - 0.5) * 30, y: 130, r: 0, landed: false, done: false })
    setLast(sym)
    push(sym, `${a.name} suya bırakıldı. Yoğunluk ${a.density} g/cm³ → suda ${floats(sym) ? 'YÜZER' : 'BATAR'}.`)
    S.kick()
    setTried((t) => {
      const n = t.includes(sym) ? t : [...t, sym]
      if (n.length === 5 && t.length < 5) { push('Görev', 'Tüm 1A metallerini denedin! Eğilim: Li → Cs gittikçe daha şiddetli.', 'ok'); onReward?.({ xp: 30, streakDelta: 1, labId: 'lab_kimya_serbest' }) }
      return n
    })
  }
  function flameTest() {
    if (!last) return push('Alev', 'Önce bir metal bırak.', 'warn')
    const a = ALKALI[last]
    setFlame(a); push('Alev', `${a.name}: ${a.flame} alev.`)
    setTimeout(() => setFlame(null), 3000)
  }
  function reset() {
    const S = sim.current
    S.pieces = []; S.bubbles = []; S.h2 = 0; S.temp = 25
    setH2(0); setTemp(25); setHeater(false); setLast(null); setPhenol(false)
    push('Sıfırla', 'Deney tüpü yenilendi.')
    S.kick?.()
  }
  function toggleHeater() { setHeater((h) => { sim.current.heater = !h; push('Isıtıcı', !h ? 'Isıtıcı açıldı: su ısınıyor, tepkime hızlanır.' : 'Isıtıcı kapatıldı.'); sim.current.kick?.(); return !h }) }

  const S = sim.current
  const reacted = h2 > 0.05
  const water = phenol && reacted ? '#ec4899' : '#3b82f6'
  const shakeX = S.shake > 0 ? Math.sin(performance.now() / 25) * 4 : 0

  const scene = (
    <svg viewBox="0 0 800 430" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Kimya laboratuvarı sahnesi">
      <rect x="0" y="385" width="800" height="45" fill="#475569" />
      {/* stand */}
      <rect x="250" y="388" width="160" height="14" rx="4" fill="#1e293b" /><rect x="262" y="120" width="10" height="268" fill="#94a3b8" /><rect x="262" y="160" width="130" height="8" fill="#94a3b8" />
      {/* test tüpü */}
      <g transform={`translate(${shakeX} 0)`}>
        <path d="M352 110 V330 a48 48 0 0 0 96 0 V110" fill="rgba(255,255,255,.06)" stroke="#e2e8f0" strokeWidth="4" />
        <path d={`M356 ${SURFACE_Y} V330 a44 44 0 0 0 88 0 V${SURFACE_Y} Z`} fill={water} opacity=".55" />
        {S.pieces.filter((p) => !p.done).map((p) => <circle key={p.id} cx={Math.max(366, Math.min(434, p.x))} cy={p.y} r={Math.max(3, 9 * (1 - p.r * 0.85))} fill="#e5e7eb" stroke={ALKALI[p.sym].flameColor} strokeWidth="2.5" />)}
        {S.bubbles.map((b, i) => <circle key={i} cx={Math.max(362, Math.min(438, b.x))} cy={b.y} r="3" fill="#fff" opacity=".7" />)}
        {flame && <g><ellipse cx="400" cy="92" rx="16" ry="30" fill={flame.flameColor} opacity=".9" /><ellipse cx="400" cy="100" rx="8" ry="18" fill="#fff" opacity=".7" /></g>}
      </g>
      <text x="400" y="408" textAnchor="middle" fontSize="13" fill="#e2e8f0">Deney tüpü · 10 mL su</text>
      {/* yağ kavanozu */}
      <g><rect x="90" y="300" width="90" height="86" rx="8" fill="rgba(253,224,71,.12)" stroke="#e2e8f0" strokeWidth="3" /><rect x="86" y="290" width="98" height="14" rx="4" fill="#1e293b" />{['Li', 'Na', 'K', 'Rb', 'Cs'].map((s, i) => <circle key={s} cx={108 + (i % 3) * 26} cy={352 + Math.floor(i / 3) * -22} r="9" fill="#e5e7eb" />)}<text x="135" y="282" textAnchor="middle" fontSize="12" fill="#e2e8f0">Yağ içinde metaller</text></g>
      {/* ispirto ocağı */}
      <g><path d="M590 386 q10 -50 60 -50 q50 0 60 50 Z" fill={heater ? '#fb923c' : '#94a3b8'} opacity=".85" />{heater && <ellipse cx="650" cy="324" rx="12" ry="22" fill="#fbbf24" />}<text x="650" y="408" textAnchor="middle" fontSize="12" fill="#e2e8f0">İspirto ocağı</text></g>
      {/* termometre */}
      <g><rect x="512" y="170" width="14" height="190" rx="7" fill="#f1f5f9" /><rect x="516" y={360 - Math.min(180, (temp - 20) * 6)} width="6" height={Math.min(180, (temp - 20) * 6)} rx="3" fill="#ef4444" /><text x="519" y="160" textAnchor="middle" fontSize="13" fontWeight="700" fill="#e2e8f0">{temp.toFixed(1)}°C</text></g>
    </svg>
  )

  const controls = (
    <>
      <div className="ls-kv">
        <div><span>Toplam hidrojen</span><b>{h2.toFixed(1)} mL</b></div>
        <div><span>Su sıcaklığı</span><b>{temp.toFixed(1)} °C</b></div>
        <div><span>Denenen metaller</span><b>{tried.length}/5</b></div>
      </div>
      <div className="ls-kv">{Object.entries(ALKALI).map(([s, a]) => <div key={s}><span>{s} · {a.name}</span><b>{a.density} g/cm³ · {floats(s) ? 'yüzer' : 'batar'}</b></div>)}</div>
    </>
  )
  const about = (
    <div className="stack">
      <p>1A grubu metalleri (alkali metaller) su ile <b>2M + 2H₂O → 2MOH + H₂</b> tepkimesi verir. Hidrojen gazı çıkar, çözelti bazik olur (fenolftalein pembeleşir).</p>
      <p>Grupta yukarıdan aşağı (Li → Cs) <b>aktiflik artar</b>: tepkime daha hızlı ve şiddetlidir; Rb ve Cs parçalanır. Li, Na, K suyun yoğunluğundan (1 g/cm³) hafif olduğu için yüzer; Rb ve Cs batar.</p>
      <p>Alev testi: Li kırmızı, Na sarı, K mor renk verir.</p>
      <p><b>Görev:</b> beş metali de dene ve eğilimi gözle. {tried.length === 5 && <button className="primary" onClick={onDone}>Laboratuvarlara dön</button>}</p>
    </div>
  )
  const toolbar = (
    <>
      <span className="muted small">Bırak:</span>
      {Object.keys(ALKALI).map((s) => <button key={s} className="primary" onClick={() => drop(s)}>{s}</button>)}
      <button className={heater ? 'primary' : 'ghost'} onClick={toggleHeater}><Thermometer size={15} /> Isıtıcı</button>
      <button className="ghost" onClick={flameTest}><Flame size={15} /> Alev testi</button>
      <button className={phenol ? 'primary' : 'ghost'} onClick={() => { setPhenol((v) => !v); push('Fenolftalein', phenol ? 'İndikatör çıkarıldı.' : 'Fenolftalein damlatıldı: bazik ortamda pembe olur.') }}><FlaskConical size={15} /> Fenolftalein</button>
      <button className="ghost" onClick={reset}><RotateCcw size={15} /> Sıfırla</button>
    </>
  )
  return <LabStage title="Alkali Metaller & Su (Serbest)" category="KİMYA" onBack={onBack} hint={last ? `${ALKALI[last].name} + su` : 'Bir metal seç ve deney tüpündeki suya bırak.'} equation={last ? equation(last) : undefined} controls={controls} about={about} log={log} onClearLog={clear} toolbar={toolbar} mission={tried.length === 5 ? 'Görev tamam ✅' : `Görev: 5 metali dene (${tried.length}/5)`} stats={[['Toplam hidrojen', `${h2.toFixed(0)} mL`], ['Su sıcaklığı', `${temp.toFixed(1)}°C`]]}>{scene}</LabStage>
}
