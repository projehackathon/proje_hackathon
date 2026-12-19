// lab_manyetizma: Mıknatıs Kutupları, Manyetik Alan ve Pusula (Fen s04 & Fizik s11).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_kutup',
    kavram: 'kutup',
    soru: 'İki çubuk mıknatısın Kuzey (N) kutupları birbirine yaklaştırıldığında ne olur?',
    secenekler: { a: 'Birbirlerini iterler', b: 'Birbirlerini çekerler', c: 'Hiçbir etki oluşmaz' },
    dogru: 'a',
  },
  {
    id: 'p_mesafe',
    kavram: 'mesafe',
    soru: 'Mıknatıslar arasındaki mesafe yarıya indirildiğinde manyetik kuvvet nasıl değişir?',
    secenekler: { a: 'Çok daha güçlü hâle gelir', b: 'Yarıya düşer', c: 'Değişmez' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_kutup',
    kavram: 'kutup',
    soru: 'Manyetik alan çizgilerinin mıknatısın dışındaki yönü nasıldır?',
    secenekler: { a: 'N (Kuzey) kutbundan çıkıp S (Güney) kutbuna girer', b: 'S kutbundan çıkıp N kutbuna girer', c: 'Rastgele yönlüdür' },
    dogru: 'a',
  },
  {
    id: 'e_mesafe',
    kavram: 'mesafe',
    soru: 'Pusula iğnesinin mıknatısa yaklaştıkça daha keskin ve kararlı yönelmesinin nedeni nedir?',
    secenekler: { a: 'Mıknatısa yaklaştıkça manyetik alan şiddetinin artması', b: 'Pusulanın ağırlığının azalması', c: 'Havanın ısınması' },
    dogru: 'a',
  },
]

function MagnetCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const cx = W / 2
    const cy = H / 2
    const halfGap = vars.mesafe / 2
    const leftX = cx - halfGap - 65
    const rightX = cx + halfGap + 65
    const mw = 110
    const mh = 36

    const leftRightPole = vars.dizilim === 'SS' ? 'S' : 'N'
    const leftLeftPole = leftRightPole === 'N' ? 'S' : 'N'
    const rightLeftPole = vars.dizilim === 'NS' ? 'S' : vars.dizilim === 'NN' ? 'N' : 'S'
    const rightRightPole = rightLeftPole === 'N' ? 'S' : 'N'
    const attract = leftRightPole !== rightLeftPole

    // Kutup noktaları (manyetik dipol toplamı)
    const poles = [
      { x: leftX - mw / 2 + 10, y: cy, q: leftLeftPole === 'N' ? 1 : -1 },
      { x: leftX + mw / 2 - 10, y: cy, q: leftRightPole === 'N' ? 1 : -1 },
      { x: rightX - mw / 2 + 10, y: cy, q: rightLeftPole === 'N' ? 1 : -1 },
      { x: rightX + mw / 2 - 10, y: cy, q: rightRightPole === 'N' ? 1 : -1 },
    ]

    const fieldAt = (x, y) => {
      let bx = 0
      let by = 0
      for (const p of poles) {
        const dx = x - p.x
        const dy = y - p.y
        const r2 = Math.max(400, dx * dx + dy * dy)
        const r = Math.sqrt(r2)
        const mag = (p.q * vars.guc * 1000) / r2
        bx += (dx / r) * mag
        by += (dy / r) * mag
      }
      return [bx, by]
    }

    // Pusula iğneleri ızgarası
    for (let gy = 38; gy <= H - 38; gy += 42) {
      for (let gx = 40; gx <= W - 40; gx += 46) {
        const inLeft = Math.abs(gx - leftX) < mw / 2 + 14 && Math.abs(gy - cy) < mh / 2 + 14
        const inRight = Math.abs(gx - rightX) < mw / 2 + 14 && Math.abs(gy - cy) < mh / 2 + 14
        if (inLeft || inRight) continue

        const [bx, by] = fieldAt(gx, gy)
        const ang = Math.atan2(by, bx) + Math.sin(t * 2 + gx * 0.03) * 0.03
        const strength = Math.min(1, Math.hypot(bx, by) / 1.4)

        ctx.save()
        ctx.translate(gx, gy)
        ctx.rotate(ang)
        ctx.globalAlpha = 0.25 + strength * 0.72
        ctx.fillStyle = '#ef4444'
        ctx.beginPath()
        ctx.moveTo(10, 0)
        ctx.lineTo(0, -3)
        ctx.lineTo(0, 3)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#60a5fa'
        ctx.beginPath()
        ctx.moveTo(-10, 0)
        ctx.lineTo(0, -3)
        ctx.lineTo(0, 3)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      }
    }

    // Merkez alan çizgisi vurgusu
    ctx.strokeStyle = attract ? 'rgba(52, 211, 153, 0.55)' : 'rgba(251, 113, 133, 0.5)'
    ctx.lineWidth = 2
    ctx.setLineDash([7, 5])
    ctx.lineDashOffset = attract ? -t * 36 : t * 36
    if (attract) {
      for (const offset of [-14, 0, 14]) {
        ctx.beginPath()
        ctx.moveTo(leftX + mw / 2, cy + offset)
        ctx.quadraticCurveTo(cx, cy + offset * 1.9, rightX - mw / 2, cy + offset)
        ctx.stroke()
      }
    } else {
      for (const sign of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo(leftX + mw / 2, cy + sign * 8)
        ctx.quadraticCurveTo(cx - 12, cy + sign * 75, cx - 12, cy + sign * 115)
        ctx.moveTo(rightX - mw / 2, cy + sign * 8)
        ctx.quadraticCurveTo(cx + 12, cy + sign * 75, cx + 12, cy + sign * 115)
        ctx.stroke()
      }
    }
    ctx.setLineDash([])

    // Çubuk mıknatıs çizimi
    const drawMagnet = (x, pL, pR) => {
      const x0 = x - mw / 2
      const y0 = cy - mh / 2
      ctx.fillStyle = pL === 'N' ? '#dc2626' : '#2563eb'
      ctx.fillRect(x0, y0, mw / 2, mh)
      ctx.fillStyle = pR === 'N' ? '#dc2626' : '#2563eb'
      ctx.fillRect(x, y0, mw / 2, mh)
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(x0, y0, mw, mh)
      ctx.fillStyle = '#ffffff'
      ctx.font = '800 15px "JetBrains Mono", monospace'
      ctx.fillText(pL, x0 + mw / 4 - 5, cy + 5)
      ctx.fillText(pR, x + mw / 4 - 5, cy + 5)
    }

    drawMagnet(leftX, leftLeftPole, leftRightPole)
    drawMagnet(rightX, rightLeftPole, rightRightPole)

    // Etkileşim etiketi
    ctx.fillStyle = attract ? '#34d399' : '#fb7185'
    ctx.font = '700 13px Inter, system-ui'
    ctx.fillText(
      attract ? 'Zıt kutuplar: ÇEKME kuvveti (+)' : 'Aynı kutuplar: İTME kuvveti (−)',
      22,
      28,
    )
    const force = Math.round(((vars.guc * 120) / Math.pow(vars.mesafe / 100, 2)) * 10) / 10
    ctx.fillStyle = '#fde68a'
    ctx.font = '600 12px "JetBrains Mono", monospace'
    ctx.fillText(`Tahmini Kuvvet: ${force} mN · Mesafe: ${Math.round(vars.mesafe / 10)} cm`, 22, H - 16)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Mıknatıs ve manyetik alan simülasyonu" />
    </div>
  )
}

export default function LabManyetizma({ nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ dizilim: 'NS', mesafe: 140, guc: 2 })
  const attract = vars.dizilim === 'NS'
  const force = Math.round(((vars.guc * 120) / Math.pow(vars.mesafe / 100, 2)) * 10) / 10

  return (
    <LabShell
      labId="lab_manyetizma"
      nodeId={nodeId}
      reportEvents={reportEvents ?? Boolean(nodeId)}
      title="Mıknatıs, Manyetik Alan & Pusula"
      subtitle="Fen (4. Sınıf) & Fizik (11. Sınıf) · Kutup Etkileşimleri ve Alan Çizgileri"
      intro="Mıknatıs kutuplarının dizilimini, mesafesini ve alan gücünü değiştirerek pusula iğnelerinin yönelimini ve çekme/itme kuvvetini canlı gözlemle."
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
          <MagnetCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Etkileşim</small>
                <strong style={{ color: attract ? '#34d399' : '#fb7185' }}>
                  {attract ? 'Çekme' : 'İtme'}
                </strong>
              </div>
              <div className="telemetry-box">
                <small>Kuvvet</small>
                <strong>{force} mN</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Kutup Dizilimi</span></label>
              <div className="toolbar" style={{ gap: 6 }}>
                {[
                  ['NS', 'N – S (Zıt)'],
                  ['NN', 'N – N (Aynı)'],
                  ['SS', 'S – S (Aynı)'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    className={vars.dizilim === id ? 'primary' : 'ghost'}
                    style={{ padding: '7px 10px', fontSize: '0.84em' }}
                    onClick={() => setVars((s) => ({ ...s, dizilim: id }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label>
                <span>Kutuplar Arası Mesafe</span>
                <span className="mono">{Math.round(vars.mesafe / 10)} cm</span>
              </label>
              <input
                type="range"
                min="80"
                max="240"
                step="10"
                value={vars.mesafe}
                onChange={(e) => setVars((s) => ({ ...s, mesafe: Number(e.target.value) }))}
              />
            </div>

            <div className="control-group">
              <label>
                <span>Mıknatıs Şiddeti</span>
                <span className="mono">{vars.guc}×</span>
              </label>
              <input
                type="range"
                min="1"
                max="4"
                step="0.5"
                value={vars.guc}
                onChange={(e) => setVars((s) => ({ ...s, guc: Number(e.target.value) }))}
              />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
