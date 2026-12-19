// lab_makara (SERBEST MOD, LabStage): palanga (n ip) ve Atwood makinesi.
import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import LabStage from './LabStage.jsx'
import { atwood, blockTackle } from './physics.js'
import { useLabLog } from './useLabLog.js'

export default function LabMakara({ onBack, onDone, onReward }) {
  const [log, push, clear] = useLabLog()
  const [mode, setMode] = useState('palanga')
  const [W, setW] = useState(20)
  const [n, setN] = useState(2)
  const [eff, setEff] = useState(90)
  const [m1, setM1] = useState(3)
  const [m2, setM2] = useState(2)
  const [rewarded, setRewarded] = useState(false)
  const bt = blockTackle({ W, n, eff: eff / 100 })
  const at = atwood({ m1, m2 })

  function note(tag, text) { push(tag, text) }
  function setNrope(v) {
    setN(v)
    note('İp sayısı', `${v} ip yükü taşıyor → kuvvet ${(W * 9.8 / (v * eff / 100)).toFixed(1)} N, ip ${v} m çekilir (yük 1 m).`)
    if (v >= 4 && !rewarded) { setRewarded(true); push('Görev', 'Daha çok ip = daha az kuvvet, ama daha uzun ip çekilir: iş korunur!', 'ok'); onReward?.({ xp: 30, streakDelta: 1, labId: 'lab_makara' }) }
  }

  const ropes = Array.from({ length: n })
  const scene = mode === 'palanga' ? (
    <svg viewBox="0 0 800 430" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Palanga">
      <rect x="250" y="20" width="300" height="14" fill="#64748b" />
      {ropes.map((_, i) => <line key={i} x1={330 + i * (140 / Math.max(1, n - 1))} y1="34" x2={330 + i * (140 / Math.max(1, n - 1))} y2="230" stroke="#fbbf24" strokeWidth="3" />)}
      <rect x="320" y="226" width="160" height="22" rx="6" fill="#0ea5e9" />
      <text x="400" y="243" textAnchor="middle" fontSize="12" fill="#fff">hareketli makara ({n} ip)</text>
      <line x1="400" y1="248" x2="400" y2="290" stroke="#94a3b8" strokeWidth="4" />
      <rect x="360" y="290" width="80" height={40 + W} rx="8" fill="#ef4444" /><text x="400" y={310 + W / 2} textAnchor="middle" fill="#fff" fontWeight="700">{W} kg</text>
      <line x1="470" y1="34" x2="470" y2="380" stroke="#fbbf24" strokeWidth="3" strokeDasharray="6 5" />
      <g><text x="560" y="300" fontSize="15" fill="#e2e8f0">Çekme kuvveti</text><rect x="560" y="310" width={Math.min(200, bt.F * 1.2)} height="18" rx="4" fill="#22d3ee" /><text x="560" y="350" fontSize="16" fontWeight="700" fill="#e2e8f0">{bt.F.toFixed(1)} N</text></g>
    </svg>
  ) : (
    <svg viewBox="0 0 800 430" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Atwood makinesi">
      <rect x="360" y="30" width="80" height="12" fill="#64748b" /><circle cx="400" cy="74" r="32" fill="#1e293b" stroke="#94a3b8" strokeWidth="4" />
      {(() => { const d = Math.max(-70, Math.min(70, at.a * 14 * (m1 > m2 ? 1 : -1) * (m1 === m2 ? 0 : 1))); const y1 = 210 + (m1 >= m2 ? Math.abs(d) : -Math.abs(d)), y2 = 210 + (m1 >= m2 ? -Math.abs(d) : Math.abs(d)); return (<g>
        <line x1="368" y1="74" x2="368" y2={y1} stroke="#fbbf24" strokeWidth="3" /><line x1="432" y1="74" x2="432" y2={y2} stroke="#fbbf24" strokeWidth="3" />
        <rect x="338" y={y1} width="60" height={24 + m1 * 6} rx="6" fill="#ef4444" /><text x="368" y={y1 + 18} textAnchor="middle" fill="#fff" fontWeight="700">{m1} kg</text>
        <rect x="402" y={y2} width="60" height={24 + m2 * 6} rx="6" fill="#3b82f6" /><text x="432" y={y2 + 18} textAnchor="middle" fill="#fff" fontWeight="700">{m2} kg</text></g>) })()}
      <text x="560" y="150" fontSize="15" fill="#e2e8f0">İvme a = {at.a.toFixed(2)} m/s²</text><text x="560" y="180" fontSize="15" fill="#e2e8f0">İp gerilmesi T = {at.T.toFixed(1)} N</text>
    </svg>
  )

  const controls = mode === 'palanga' ? (
    <div className="stack">
      <label>Yük: {W} kg<input type="range" min="1" max="60" value={W} onChange={(e) => { setW(+e.target.value) }} onPointerUp={() => note('Yük', `${W} kg`)} /></label>
      <label>Yükü taşıyan ip sayısı: {n}<input type="range" min="1" max="6" value={n} onChange={(e) => setNrope(+e.target.value)} /></label>
      <label>Verim: %{eff}<input type="range" min="50" max="100" value={eff} onChange={(e) => setEff(+e.target.value)} /></label>
      <div className="ls-kv"><div><span>Gerekli kuvvet F = W/(n·verim)</span><b>{bt.F.toFixed(1)} N</b></div><div><span>Yük ağırlığı</span><b>{bt.loadWeight.toFixed(0)} N</b></div><div><span>Kuvvet kazancı</span><b>{bt.advantage.toFixed(2)}×</b></div><div><span>Çekilecek ip (yük 1 m)</span><b>{n} m</b></div></div>
    </div>
  ) : (
    <div className="stack">
      <label>m₁: {m1} kg<input type="range" min="1" max="10" value={m1} onChange={(e) => setM1(+e.target.value)} /></label>
      <label>m₂: {m2} kg<input type="range" min="1" max="10" value={m2} onChange={(e) => setM2(+e.target.value)} /></label>
      <div className="ls-kv"><div><span>İvme</span><b>{at.a.toFixed(2)} m/s²</b></div><div><span>Gerilme</span><b>{at.T.toFixed(1)} N</b></div></div>
    </div>
  )
  const about = (
    <div className="stack">
      <p><b>Palanga:</b> yükü taşıyan ip sayısı n ise gereken kuvvet W/n (verimle bölünür) olur; ama ip n kat uzun çekilir. Kazanılan kuvvet, kaybedilen yoldur: <b>iş korunur</b>.</p>
      <p><b>Atwood:</b> a = (m₁−m₂)g/(m₁+m₂), T = 2m₁m₂g/(m₁+m₂). Kütleler eşitse a = 0.</p>
      <p><b>Görev:</b> ip sayısını 4 veya daha fazla yap.{rewarded && <> <button className="primary" onClick={onDone}>Laboratuvarlara dön</button></>}</p>
    </div>
  )
  const toolbar = (
    <>
      <button className={mode === 'palanga' ? 'primary' : 'ghost'} onClick={() => { setMode('palanga'); note('Mod', 'Palanga') }}>Palanga</button>
      <button className={mode === 'atwood' ? 'primary' : 'ghost'} onClick={() => { setMode('atwood'); note('Mod', 'Atwood makinesi') }}>Atwood makinesi</button>
      <button className="ghost" onClick={() => { setW(20); setN(2); setEff(90); setM1(3); setM2(2); note('Sıfırla', 'Varsayılan değerler') }}><RotateCcw size={15} /> Sıfırla</button>
    </>
  )
  return <LabStage title="Makaralar (Serbest)" category="FİZİK" onBack={onBack} hint={mode === 'palanga' ? 'İp sayısını artır, çekme kuvvetinin azaldığını izle.' : 'Kütleleri değiştir, ivmeyi gör.'} equation={mode === 'palanga' ? 'F = W / (n · verim)' : 'a = (m₁ − m₂)·g / (m₁ + m₂)'} controls={controls} about={about} log={log} onClearLog={clear} toolbar={toolbar} mission={rewarded ? 'Görev tamam ✅' : 'Görev: ip sayısını 4+ yap'} stats={mode === 'palanga' ? [['Kuvvet', `${bt.F.toFixed(1)} N`], ['İp', `${n}`]] : [['İvme', `${at.a.toFixed(2)} m/s²`]]}>{scene}</LabStage>
}
