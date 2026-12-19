// lab_surtunme (SERBEST MOD, LabStage): eğik düzlem ve yatay yüzeyde sürtünme. Kuvvet vektörleri sahnede, "Ne oldu" günlüğünde olaylar.
import { RotateCcw, Eye, EyeOff } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import LabStage from './LabStage.jsx'
import { useLabLog } from './useLabLog.js'
import { G, SURFACES, criticalAngle, horizontal, incline } from './physics.js'

const f1 = (x) => x.toFixed(1)
const SIM = (mode, p) => (mode === 'egik' ? incline({ angleDeg: p.angle, m: p.m, mu_s: p.s.mu_s, mu_k: p.s.mu_k }) : horizontal({ F: p.F, m: p.m, mu_s: p.s.mu_s, mu_k: p.s.mu_k }))

function Arrow({ x, y, dx, dy, color, label }) {
  const len = Math.hypot(dx, dy)
  if (len < 3) return null
  const ux = dx / len, uy = dy / len
  const ex = x + dx, ey = y + dy
  return (
    <g stroke={color} fill={color} strokeWidth="3.5" strokeLinecap="round">
      <line x1={x} y1={y} x2={ex - ux * 7} y2={ey - uy * 7} />
      <polygon points={`${ex},${ey} ${ex - ux * 12 - uy * 6},${ey - uy * 12 + ux * 6} ${ex - ux * 12 + uy * 6},${ey - uy * 12 - ux * 6}`} stroke="none" />
      <text x={ex + ux * 8 + (dx < 0 ? -22 : 4)} y={ey + uy * 8 + 4} fontSize="13" fontWeight="700" stroke="none">{label}</text>
    </g>
  )
}

function Graph({ points, marker, xLabel }) {
  const W = 300, H = 150, L = 30, R = 8, T = 8, B = 24
  const xs = points.map((p) => p.x), y1 = Math.max(...points.map((p) => p.y), 1) * 1.1
  const x0 = Math.min(...xs), x1 = Math.max(...xs)
  const X = (x) => L + ((x - x0) / (x1 - x0)) * (W - L - R), Y = (y) => T + (1 - y / y1) * (H - T - B)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sürtünme kuvveti grafiği" style={{ width: '100%', height: 'auto' }}>
      <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} stroke="rgba(255,255,255,.25)" />
      <polyline fill="none" stroke="#f59e0b" strokeWidth="2.5" points={points.map((p) => `${X(p.x)},${Y(p.y)}`).join(' ')} />
      <line x1={X(marker.x)} x2={X(marker.x)} y1={T} y2={H - B} stroke="#818cf8" strokeDasharray="3 3" />
      <circle cx={X(marker.x)} cy={Y(marker.y)} r="5" fill="#818cf8" />
      <text x={W / 2} y={H - 5} textAnchor="middle" fontSize="10" fill="rgba(255,255,255,.7)">{xLabel}</text>
      <text x="4" y="12" fontSize="10" fill="rgba(255,255,255,.7)">f (N)</text>
    </svg>
  )
}

export default function LabSurtunme({ onBack, onDone, onReward }) {
  const [log, push, clear] = useLabLog()
  const [mode, setMode] = useState('egik')
  const [surface, setSurface] = useState('ahsap')
  const [m, setM] = useState(2)
  const [angle, setAngle] = useState(10)
  const [F, setF] = useState(0)
  const [vectors, setVectors] = useState(true)
  const [t, setT] = useState({ pos: 0, v: 0 })
  const [slideAt, setSlideAt] = useState(null)
  const [won, setWon] = useState(false)
  const raf = useRef(0)
  const s = SURFACES[surface]
  const res = useMemo(() => SIM(mode, { angle, m, F, s }), [mode, angle, m, F, s])
  const crit = criticalAngle(s.mu_s)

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

  // Her kullanıcı değişikliği: durum değiştiyse günlüğe yaz (efekt değil, olay işleyicisi)
  function update(patch) {
    const next = { mode, surface, m, angle, F, ...patch }
    const ns = SURFACES[next.surface]
    const before = res.state
    const after = SIM(next.mode, { angle: next.angle, m: next.m, F: next.F, s: ns })
    if (patch.mode !== undefined) setMode(next.mode)
    if (patch.surface !== undefined) { setSurface(next.surface); setSlideAt(null); setWon(false); push('Yüzey', `${ns.label} seçildi (μₛ=${ns.mu_s}, μₖ=${ns.mu_k})`) }
    if (patch.m !== undefined) setM(next.m)
    if (patch.angle !== undefined) setAngle(next.angle)
    if (patch.F !== undefined) setF(next.F)
    if (before !== after.state) {
      if (after.state === 'kayiyor') push('Kayma', next.mode === 'egik' ? `Blok kaymaya başladı (θ = ${next.angle}°). İvme ${f1(after.a)} m/s².` : `Çekme kuvveti statik sınırı (${f1(after.fsMax)} N) aştı; blok kayıyor.`, 'warn')
      else push('Denge', 'Blok durdu: statik sürtünme yükü dengeliyor.', 'ok')
    }
    if (next.mode === 'egik' && after.state === 'kayiyor') {
      const best = slideAt === null || next.angle < slideAt ? next.angle : slideAt
      setSlideAt(best)
      if (!won && Math.abs(best - criticalAngle(ns.mu_s)) <= 1.2) {
        setWon(true)
        push('Görev', `Doğru! Kayma θ≈${f1(criticalAngle(ns.mu_s))}° (tan θ = μₛ) civarında başlar. Kütleye bağlı değil.`, 'ok')
        onReward?.({ xp: 30, streakDelta: 1, labId: 'lab_surtunme' })
      }
    }
  }
  const reset = () => { setAngle(10); setF(0); setSlideAt(null); setWon(false); setT({ pos: 0, v: 0 }); push('Sıfırla', 'Deney başa alındı.') }

  const graph = useMemo(() => {
    if (mode === 'egik') return { pts: Array.from({ length: 61 }, (_, a) => ({ x: a, y: incline({ angleDeg: a, m, mu_s: s.mu_s, mu_k: s.mu_k }).friction })), marker: { x: angle, y: res.friction }, x: 'eğim açısı (°)' }
    const max = Math.max(60, s.mu_s * m * G * 1.6)
    return { pts: Array.from({ length: 61 }, (_, i) => { const f = (i / 60) * max; return { x: f, y: horizontal({ F: f, m, mu_s: s.mu_s, mu_k: s.mu_k }).friction } }), marker: { x: Math.min(F, max), y: res.friction }, x: 'uygulanan kuvvet (N)' }
  }, [mode, m, s, angle, F, res.friction])

  // ---- sahne geometrisi
  const th = (mode === 'egik' ? angle : 0) * Math.PI / 180
  const pos = res.state === 'kayiyor' ? t.pos : 0
  const hyp = 520, P0 = { x: 90, y: 370 }
  const sAlong = hyp * 0.86 - pos * hyp * 0.72
  const C = mode === 'egik'
    ? { x: P0.x + sAlong * Math.cos(th) - 22 * Math.sin(th), y: P0.y - sAlong * Math.sin(th) - 22 * Math.cos(th) }
    : { x: 160 + pos * 520, y: 348 }
  const k = 80 / (m * G)
  const dirs = mode === 'egik'
    ? { N: [-Math.sin(th), -Math.cos(th)], up: [Math.cos(th), -Math.sin(th)] }
    : { N: [0, -1], up: [1, 0] }
  const frDir = mode === 'egik' ? dirs.up : [-1, 0]

  const scene = (
    <svg viewBox="0 0 800 430" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Sürtünme sahnesi">
      <rect x="0" y="380" width="800" height="50" fill="#334155" />
      {mode === 'egik'
        ? <polygon points={`${P0.x},${P0.y + 10} ${P0.x + hyp * Math.cos(th) + 20},${P0.y + 10} ${P0.x + hyp * Math.cos(th) + 20},${P0.y - hyp * Math.sin(th)} `} fill={s.color} opacity=".9" />
        : <rect x="60" y="370" width="700" height="14" fill={s.color} />}
      {mode === 'egik' && <text x={P0.x + 60} y={P0.y - 8} fontSize="15" fontWeight="700" fill="#e2e8f0">θ = {angle}°</text>}
      <g transform={`translate(${C.x} ${C.y}) rotate(${-th * 180 / Math.PI})`}>
        <rect x="-26" y="-22" width="52" height="44" rx="4" fill="#6366f1" stroke="#c7d2fe" strokeWidth="2" /><text y="5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">{m} kg</text>
      </g>
      {vectors && (
        <g>
          <Arrow x={C.x} y={C.y} dx={0} dy={80} color="#ef4444" label="mg" />
          <Arrow x={C.x} y={C.y} dx={dirs.N[0] * 80 * (mode === 'egik' ? Math.cos(th) : 1)} dy={dirs.N[1] * 80 * (mode === 'egik' ? Math.cos(th) : 1)} color="#22c55e" label="N" />
          <Arrow x={C.x} y={C.y} dx={frDir[0] * res.friction * k} dy={frDir[1] * res.friction * k} color="#f59e0b" label="f" />
          {mode === 'yatay' && F > 0 && <Arrow x={C.x} y={C.y} dx={F * k} dy={0} color="#38bdf8" label="F" />}
        </g>
      )}
    </svg>
  )

  const controls = (
    <>
      <div className="seg">{Object.entries(SURFACES).map(([key, v]) => <button key={key} className={surface === key ? 'active' : ''} onClick={() => update({ surface: key })}>{v.label}</button>)}</div>
      <label>Kütle: <b>{m} kg</b><input type="range" min="1" max="10" step="0.5" value={m} onChange={(e) => update({ m: +e.target.value })} /></label>
      {mode === 'egik'
        ? <label>Eğim açısı: <b>{angle}°</b><input type="range" min="0" max="60" step="0.5" value={angle} onChange={(e) => update({ angle: +e.target.value })} /></label>
        : <label>Uygulanan kuvvet: <b>{F} N</b><input type="range" min="0" max="80" step="1" value={F} onChange={(e) => update({ F: +e.target.value })} /></label>}
      <div className="ls-kv">
        <div><span>Durum</span><b style={{ color: res.state === 'durgun' ? '#4ade80' : '#fb923c' }}>{res.state === 'durgun' ? 'Durgun' : 'Kayıyor'}</b></div>
        <div><span>Normal kuvvet N</span><b>{f1(res.N)} N</b></div>
        <div><span>Sürtünme f</span><b>{f1(res.friction)} N</b></div>
        <div><span>Azami statik</span><b>{f1(res.fsMax)} N</b></div>
        <div><span>İvme a</span><b>{f1(res.a)} m/s²</b></div>
      </div>
      <Graph points={graph.pts} marker={graph.marker} xLabel={graph.x} />
    </>
  )
  const about = (
    <div className="stack">
      <p>Blok durgunken <b>statik sürtünme</b> yükü dengeler: f = mg·sinθ (eğik düzlem) ya da f = F. En fazla μₛ·N olabilir.</p>
      <p>Bu sınır aşılınca blok kayar ve <b>kinetik sürtünme</b> sabit kalır: f = μₖ·N; a = g(sinθ − μₖcosθ).</p>
      <p><b>Görev:</b> blok en küçük hangi açıda kayıyor? (tan θ = μₛ.) Açıyı küçükten büyüğe yavaşça artır.</p>
      <p className="muted small">Bu yüzeyde kritik açı ≈ {f1(crit)}° {won && '· ✅ görev tamam'}</p>
      {won && <button className="primary" onClick={onDone}>Laboratuvarlara dön</button>}
    </div>
  )
  const toolbar = (
    <>
      <div className="seg">{[['egik', 'Eğik düzlem'], ['yatay', 'Yatay yüzey']].map(([key, l]) => <button key={key} className={mode === key ? 'active' : ''} onClick={() => update({ mode: key })}>{l}</button>)}</div>
      <button className="ghost" onClick={() => setVectors((v) => !v)}>{vectors ? <EyeOff size={15} /> : <Eye size={15} />} Vektörler</button>
      <button className="ghost" onClick={reset}><RotateCcw size={15} /> Sıfırla</button>
    </>
  )
  return <LabStage title="Sürtünme Kuvveti" category="FİZİK" onBack={onBack} hint="Yüzeyi ve eğimi değiştir. Kırmızı mg, yeşil N, turuncu sürtünme f." equation={`f ≤ μₛ·N = ${s.mu_s}·${f1(res.N)} = ${f1(res.fsMax)} N`} controls={controls} about={about} log={log} onClearLog={clear} toolbar={toolbar} mission={won ? 'Görev tamam ✅' : 'Görev: kaymanın başladığı açıyı bul'}>{scene}</LabStage>
}
