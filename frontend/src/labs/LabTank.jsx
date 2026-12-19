// lab_tank: Delikli Su Tankı (docs/TASARIM.md §5). Konu: s08.fen.u03.k06 / k07 / k08.
// Girdiler: delik (3 derinlik), sıvı (zeytinyağı, su, tuzlu su), kap şekli (dar, geniş).
// Fizik: sıvı basıncı P = d·g·h. Kap şekli ve genişliği basıncı DEĞİŞTİRMEZ (yaygın kavram yanılgısı).
// Fışkırma mesafesi, görev tanımına uygun olarak delikteki basınca (derinlik × yoğunluk) göreli çizilir.
import { useEffect, useRef, useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const G = 9.8
const LIQUIDS = {
  zeytinyagi: { ad: 'Zeytinyağı', d: 920, color: '#d4b106' },
  su: { ad: 'Su', d: 1000, color: '#4aa3df' },
  tuzlu: { ad: 'Tuzlu su', d: 1200, color: '#1f6fa8' },
}
const DEPTHS = [0.5, 1.0, 1.5] // m, sıvı yüzeyinden
const LIQUID_H = 2.0 // m
const SHAPES = { dar: { ad: 'Dar', w: 80 }, genis: { ad: 'Geniş', w: 230 } }
const P_MAX = LIQUIDS.tuzlu.d * G * DEPTHS[2]
const pressure = (liquid, hole) => LIQUIDS[liquid].d * G * DEPTHS[hole - 1] // Pa

const PREDICTIONS = [
  { id: 'p_derinlik', kavram: 'derinlik', soru: 'Derindeki delikten çıkan su, sığdaki delikten çıkana göre…',
    secenekler: { a: 'Daha uzağa fışkırır', b: 'Daha yakına fışkırır', c: 'Aynı uzaklığa fışkırır' }, dogru: 'a' },
  { id: 'p_kap', kavram: 'kap', soru: 'Aynı derinlikteki delikten su hangi kapta daha uzağa fışkırır?',
    secenekler: { a: 'Geniş kapta (daha çok su var)', b: 'Dar kapta', c: 'İkisinde de aynı' }, dogru: 'c' },
]
const EXPLAINS = [
  { id: 'e_baraj', kavram: 'derinlik', soru: 'Barajların alt kısmı neden daha kalındır?',
    secenekler: { a: 'Derinlik arttıkça su basıncı arttığı için', b: 'Altta su daha soğuk olduğu için', c: 'Üstte basınç daha büyük olduğu için' }, dogru: 'a' },
  { id: 'e_kap', kavram: 'kap', soru: 'Geniş kapta, aynı derinlikte basınç daha mı fazladır?',
    secenekler: { a: 'Evet, geniş kapta daha çok su var', b: 'Hayır, basınç yalnızca derinliğe ve sıvının yoğunluğuna bağlıdır', c: 'Dar kapta daha fazladır' }, dogru: 'b' },
  { id: 'e_yogunluk', kavram: 'yogunluk', soru: 'Aynı derinlikte hangisi daha büyük basınç yapar?',
    secenekler: { a: 'Tuzlu su', b: 'Zeytinyağı', c: 'İkisi aynı' }, dogru: 'a' },
]

function TankCanvas({ vars, lastRun, showNumbers }) {
  const runAt = useRef(0)
  useEffect(() => {
    runAt.current = performance.now()
  }, [lastRun])
  const active = lastRun && Object.keys(vars).every((k) => vars[k] === lastRun[k])

  const ref = useCanvasAnim((ctx, t, W, H) => {
    const liq = LIQUIDS[vars.sivi]
    const tankW = SHAPES[vars.kap].w
    const x0 = 60, top = 50, bottom = 270, ground = 330
    const pxPerM = (bottom - top) / LIQUID_H
    const right = x0 + tankW

    // zemin ve ayak
    ctx.fillStyle = '#8d6e63'
    ctx.fillRect(0, ground, W, H - ground)
    ctx.fillStyle = '#9e9e9e'
    ctx.fillRect(x0 + 10, bottom, 10, ground - bottom)
    ctx.fillRect(right - 20, bottom, 10, ground - bottom)
    // sıvı ve kap
    ctx.fillStyle = liq.color
    ctx.globalAlpha = 0.85
    ctx.fillRect(x0, top, tankW, bottom - top)
    ctx.globalAlpha = 1
    ctx.strokeStyle = '#263238'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(x0, top - 25)
    ctx.lineTo(x0, bottom)
    ctx.lineTo(right, bottom)
    ctx.lineTo(right, top - 25)
    ctx.stroke()

    // delikler + fışkırma
    DEPTHS.forEach((h, i) => {
      const hole = i + 1
      const hy = top + h * pxPerM
      const open = hole === vars.delik
      ctx.fillStyle = open ? '#fff' : '#263238'
      ctx.beginPath()
      ctx.arc(right, hy, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#263238'
      ctx.font = '13px system-ui'
      ctx.fillText(`${hole}`, right - 16, hy + 4)
      if (!open || !active) return
      const P = pressure(vars.sivi, hole)
      const dx = 30 + 300 * (P / P_MAX)
      const grow = Math.min(1, (performance.now() - runAt.current) / 700)
      ctx.strokeStyle = liq.color
      ctx.lineWidth = 5
      ctx.beginPath()
      for (let s = 0; s <= grow; s += 0.02) {
        const x = right + dx * s, y = hy + (ground - hy) * s * s
        if (s === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      // akan damlalar
      ctx.fillStyle = '#fff'
      for (let k = 0; k < 4; k++) {
        const s = ((t * 1.2 + k / 4) % 1) * grow
        ctx.beginPath()
        ctx.arc(right + dx * s, hy + (ground - hy) * s * s, 2.5, 0, Math.PI * 2)
        ctx.fill()
      }
      if (grow >= 1) {
        ctx.fillStyle = '#263238'
        ctx.font = 'bold 14px system-ui'
        ctx.fillText(showNumbers ? `↔ ${Math.round(dx)} birim` : '↔ mesafe', right + dx - 30, ground - 8)
      }
    })

    // basınç çubukları (delik başına, ∝ d·g·h)
    const bx = W - 150
    ctx.fillStyle = '#263238'
    ctx.font = 'bold 13px system-ui'
    ctx.fillText('Basınç (P = d·g·h)', bx - 10, 30)
    DEPTHS.forEach((_, i) => {
      const P = pressure(vars.sivi, i + 1)
      const bh = 200 * (P / P_MAX)
      const x = bx + i * 45
      ctx.fillStyle = '#eceff1'
      ctx.fillRect(x, 50, 28, 200)
      ctx.fillStyle = i + 1 === vars.delik ? '#e53935' : '#90a4ae'
      ctx.fillRect(x, 250 - bh, 28, bh)
      ctx.fillStyle = '#263238'
      ctx.font = '12px system-ui'
      ctx.fillText(`D${i + 1}`, x + 6, 266)
      if (showNumbers) ctx.fillText(`${(P / 1000).toFixed(1)}`, x, 282)
    })
    if (showNumbers) ctx.fillText('kPa', bx + 140, 282)
  })

  return <canvas ref={ref} width={640} height={350} className="lab-canvas" aria-label="Su tankı deneyi" />
}

export default function LabTank({ nodeId = 's08.fen.u03.k06', onDerived, onDone }) {
  const [vars, setVars] = useState({ delik: 1, sivi: 'su', kap: 'dar' })
  const [showNumbers, setShowNumbers] = useState(false)
  const set = (k) => (v) => setVars((s) => ({ ...s, [k]: v }))

  return (
    <LabShell
      labId="lab_tank"
      nodeId={nodeId}
      title="Delikli Su Tankı"
      intro="Tankın yan yüzünde üç delik var. Hangi delikten su en uzağa fışkırır? Sıvının türü ya da kabın genişliği bir şeyi değiştirir mi?"
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      onDerived={onDerived}
      onDone={onDone}
    >
      {({ lastRun }) => (
        <>
          <TankCanvas vars={vars} lastRun={lastRun} showNumbers={showNumbers} />
          <div className="controls">
            <label>
              Açık delik (derinlik): <b>{vars.delik}</b>
              <input type="range" min="1" max="3" step="1" value={vars.delik} onChange={(e) => set('delik')(Number(e.target.value))} />
            </label>
            <div className="seg" role="group" aria-label="Sıvı türü">
              {Object.entries(LIQUIDS).map(([k, l]) => (
                <button key={k} className={vars.sivi === k ? 'active' : ''} onClick={() => set('sivi')(k)}>{l.ad}</button>
              ))}
            </div>
            <div className="seg" role="group" aria-label="Kap şekli">
              {Object.entries(SHAPES).map(([k, s]) => (
                <button key={k} className={vars.kap === k ? 'active' : ''} onClick={() => set('kap')(k)}>{s.ad} kap</button>
              ))}
            </div>
            <label className="small">
              <input type="checkbox" checked={showNumbers} onChange={(e) => setShowNumbers(e.target.checked)} /> Sayıları göster
            </label>
          </div>
        </>
      )}
    </LabShell>
  )
}
