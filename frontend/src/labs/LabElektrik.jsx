// lab_elektrik: Elektrik Devresi & Ohm Kanunu (V = I · R).
// Gerilim, direnç ve seri/paralel bağlama değiştiğinde elektron akış hızı ve ampul parlaklığı canlı güncellenir.
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_ohm',
    kavram: 'direnc',
    soru: 'Pil gerilimi sabitken devredeki direnci artırırsan akım (I) ve ampul parlaklığı ne olur?',
    secenekler: { a: 'Akım azalır, ampul sönükleşir', b: 'Akım artar, ampul parlar', c: 'Değişmez' },
    dogru: 'a',
  },
  {
    id: 'p_baglama',
    kavram: 'paralel',
    soru: 'Aynı dirence sahip ikinci bir direnci PARALEL bağlarsan toplam eşdeğer direnç ne olur?',
    secenekler: { a: 'Yarıya düşer (akım artar)', b: 'İki katına çıkar', c: 'Değişmez' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_ohm',
    kavram: 'direnc',
    soru: 'Ohm Kanunu (V = I · R) uyarınca gerilim 2 katına çıkarsa (R sabit) akım ne olur?',
    secenekler: { a: '2 katına çıkar', b: 'Yarıya düşer', c: 'Değişmez' },
    dogru: 'a',
  },
  {
    id: 'e_paralel',
    kavram: 'paralel',
    soru: 'Evlerimizdeki prizler neden paralel bağlıdır?',
    secenekler: {
      a: 'Her cihaz aynı gerilimi alsın ve biri kapanınca diğerleri çalışmaya devam etsin diye',
      b: 'Daha az kablo kullanmak için',
      c: 'Akımı tamamen sıfırlamak için',
    },
    dogru: 'a',
  },
]

function calcCircuit(v) {
  if (!v.anahtar) return { rEq: v.direnc, I: 0, P: 0 }
  const rEq = v.mod === 'seri' ? v.direnc * 2 : v.mod === 'paralel' ? v.direnc / 2 : v.direnc
  const I = v.gerilim / rEq
  const P = v.gerilim * I
  return { rEq, I, P }
}

function CircuitCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const { I, P } = calcCircuit(vars)
    // Arka plan ızgarası
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)'
    ctx.lineWidth = 1
    for (let x = 0; x < W; x += 32) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, H)
      ctx.stroke()
    }

    const left = 110, right = 570, top = 80, bottom = 285
    // İletken tel döngüsü
    ctx.strokeStyle = vars.anahtar ? '#38bdf8' : '#475569'
    ctx.lineWidth = 4
    ctx.strokeRect(left, top, right - left, bottom - top)

    // Paralel kol
    if (vars.mod === 'paralel') {
      ctx.beginPath()
      ctx.moveTo(255, bottom)
      ctx.lineTo(255, bottom + 42)
      ctx.lineTo(425, bottom + 42)
      ctx.lineTo(425, bottom)
      ctx.stroke()
    }

    // Pil (sol kenar)
    ctx.fillStyle = '#090d16'
    ctx.fillRect(left - 24, 152, 48, 62)
    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(left - 22, 168)
    ctx.lineTo(left + 22, 168)
    ctx.stroke()
    ctx.strokeStyle = '#94a3b8'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(left - 12, 194)
    ctx.lineTo(left + 12, 194)
    ctx.stroke()
    ctx.fillStyle = '#fde68a'
    ctx.font = '700 13px "JetBrains Mono", monospace'
    ctx.fillText(`${vars.gerilim}V`, left - 58, 188)

    // Anahtar (sağ kenar)
    ctx.fillStyle = '#090d16'
    ctx.fillRect(right - 14, 152, 28, 62)
    ctx.fillStyle = '#e2e8f0'
    ctx.beginPath()
    ctx.arc(right, 156, 4.5, 0, Math.PI * 2)
    ctx.arc(right, 210, 4.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = vars.anahtar ? '#34d399' : '#f87171'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(right, 210)
    ctx.lineTo(vars.anahtar ? right : right + 24, 158)
    ctx.stroke()
    ctx.fillStyle = vars.anahtar ? '#6ee7b7' : '#fca5a5'
    ctx.font = '600 12px Inter, system-ui'
    ctx.fillText(vars.anahtar ? 'KAPALI' : 'AÇIK', right + 18, 190)

    // Ampul (üst orta)
    const bx = (left + right) / 2, by = top
    const glow = Math.min(1, P / 120)
    if (glow > 0.01) {
      const r = 34 + glow * 85
      const rad = ctx.createRadialGradient(bx, by, 6, bx, by, r)
      rad.addColorStop(0, `rgba(254, 240, 138, ${0.45 + glow * 0.5})`)
      rad.addColorStop(0.5, `rgba(251, 191, 36, ${glow * 0.35})`)
      rad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = rad
      ctx.beginPath()
      ctx.arc(bx, by, r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = glow > 0.02 ? `rgba(254, 240, 138, ${0.3 + glow * 0.7})` : '#1e293b'
    ctx.strokeStyle = '#e2e8f0'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(bx, by, 22, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    // Direnç bloğu (alt kenar)
    const drawRes = (cx, cy, label) => {
      ctx.fillStyle = '#1e293b'
      ctx.strokeStyle = '#a78bfa'
      ctx.lineWidth = 2.5
      ctx.fillRect(cx - 42, cy - 13, 84, 26)
      ctx.strokeRect(cx - 42, cy - 13, 84, 26)
      ctx.fillStyle = '#e9d5ff'
      ctx.font = '700 12px "JetBrains Mono", monospace'
      ctx.fillText(label, cx - 20, cy + 4)
    }
    if (vars.mod === 'seri') {
      drawRes(bx - 64, bottom, `${vars.direnc}Ω`)
      drawRes(bx + 64, bottom, `${vars.direnc}Ω`)
    } else if (vars.mod === 'paralel') {
      drawRes(bx, bottom, `${vars.direnc}Ω`)
      drawRes(bx, bottom + 42, `${vars.direnc}Ω`)
    } else {
      drawRes(bx, bottom, `${vars.direnc}Ω`)
    }

    // Akan parıltılı elektronlar
    if (I > 0) {
      const perim = 2 * (right - left + bottom - top)
      const speed = Math.min(260, 26 + I * 26)
      const count = 18
      ctx.save()
      ctx.shadowColor = '#38bdf8'
      ctx.shadowBlur = 10
      ctx.fillStyle = '#7dd3fc'
      for (let i = 0; i < count; i++) {
        const d = (t * speed + (i / count) * perim) % perim
        let ex, ey
        const w = right - left, h = bottom - top
        if (d < w) { ex = left + d; ey = top }
        else if (d < w + h) { ex = right; ey = top + (d - w) }
        else if (d < 2 * w + h) { ex = right - (d - w - h); ey = bottom }
        else { ex = left; ey = bottom - (d - 2 * w - h) }
        ctx.beginPath()
        ctx.arc(ex, ey, 3.6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Elektrik devresi simülasyonu" />
    </div>
  )
}

export default function LabElektrik({ nodeId = null, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ gerilim: 12, direnc: 6, mod: 'tek', anahtar: true })
  const { rEq, I, P } = calcCircuit(vars)

  return (
    <LabShell
      labId="lab_elektrik"
      nodeId={nodeId}
      reportEvents={Boolean(nodeId)}
      title="Elektrik Devresi & Ohm Kanunu"
      subtitle="Fizik & Fen · Gerilim (V), Akım (I) ve Direnç (R) İlişkisi"
      intro="Gerilimi, direnci ve bağlama türünü (tek, seri, paralel) değiştirerek elektron akış hızını ve ampul parlaklığını canlı incele."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Ölçümü Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <CircuitCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Akım (I)</small>
                <strong>{I.toFixed(2)} A</strong>
              </div>
              <div className="telemetry-box">
                <small>Eşdeğer R</small>
                <strong style={{ color: '#c4b5fd' }}>{rEq.toFixed(1)} Ω</strong>
              </div>
              <div className="telemetry-box">
                <small>Güç (P)</small>
                <strong style={{ color: '#fde68a' }}>{P.toFixed(1)} W</strong>
              </div>
            </div>

            <div className="control-group">
              <label>
                <span>Pil Gerilimi (V)</span>
                <span className="mono">{vars.gerilim} V</span>
              </label>
              <input
                type="range"
                min="3"
                max="24"
                step="3"
                value={vars.gerilim}
                onChange={(e) => setVars((s) => ({ ...s, gerilim: Number(e.target.value) }))}
              />
            </div>

            <div className="control-group">
              <label>
                <span>Direnç (R)</span>
                <span className="mono">{vars.direnc} Ω</span>
              </label>
              <input
                type="range"
                min="2"
                max="20"
                step="2"
                value={vars.direnc}
                onChange={(e) => setVars((s) => ({ ...s, direnc: Number(e.target.value) }))}
              />
            </div>

            <div className="control-group">
              <label><span>Bağlama Türü</span></label>
              <div className="seg">
                {[
                  ['tek', 'Tek'],
                  ['seri', 'Seri (2R)'],
                  ['paralel', 'Paralel (R/2)'],
                ].map(([k, lbl]) => (
                  <button key={k} className={vars.mod === k ? 'active' : ''} onClick={() => setVars((s) => ({ ...s, mod: k }))}>
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <button className={vars.anahtar ? 'primary' : 'ghost'} onClick={() => setVars((s) => ({ ...s, anahtar: !s.anahtar }))}>
              Anahtar: {vars.anahtar ? 'Kapalı (Akım Var)' : 'Açık (Akım Yok)'}
            </button>
          </div>
        </div>
      )}
    </LabShell>
  )
}
