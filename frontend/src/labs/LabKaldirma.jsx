// lab_kaldirma: Yoğunluk ve Arşimet Kaldırma Kuvveti (Fen s06 & Fizik s09–s10).
import { useRef, useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const OBJECTS = [
  { id: 'tahta', ad: 'Tahta', rho: 0.6, color: '#d97706' },
  { id: 'buz', ad: 'Buz', rho: 0.9, color: '#bae6fd' },
  { id: 'askida', ad: 'Plastik', rho: 1.0, color: '#a78bfa' },
  { id: 'aluminyum', ad: 'Alüminyum', rho: 2.7, color: '#94a3b8' },
  { id: 'demir', ad: 'Demir', rho: 7.8, color: '#475569' },
]

const LIQUIDS = [
  { id: 'yag', ad: 'Yağ', rho: 0.8, color: 'rgba(234, 179, 8, 0.36)' },
  { id: 'su', ad: 'Saf Su', rho: 1.0, color: 'rgba(56, 189, 248, 0.36)' },
  { id: 'tuzlu', ad: 'Tuzlu Su', rho: 1.2, color: 'rgba(45, 212, 191, 0.42)' },
  { id: 'gliserin', ad: 'Gliserin', rho: 1.26, color: 'rgba(192, 132, 252, 0.36)' },
]

const PREDICTIONS = [
  {
    id: 'p_yuzme',
    kavram: 'yogunluk',
    soru: 'Yoğunluğu sıvının yoğunluğundan küçük olan bir cisim sıvıya bırakıldığında ne yapar?',
    secenekler: { a: 'Kısmen batarak yüzer', b: 'Tamamen dibe çöker', c: 'Sıvının tam ortasında kalır' },
    dogru: 'a',
  },
  {
    id: 'p_tuz',
    kavram: 'sivi',
    soru: 'Saf suda dibe batan ya da zor yüzen bir cisim yoğun tuzlu suya bırakılırsa ne olur?',
    secenekler: { a: 'Kaldırma kuvveti arttığı için daha çok yükselir', b: 'Daha hızlı dibe çöker', c: 'Hiç değişmez' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_yuzme',
    kavram: 'yogunluk',
    soru: 'Buz (0,9 g/cm³) saf suya (1,0 g/cm³) bırakıldığında yaklaşık yüzde kaçı suyun içinde kalır?',
    secenekler: { a: '%90’ı (d_cisim / d_sıvı oranı)', b: '%10’u', c: '%50’si' },
    dogru: 'a',
  },
  {
    id: 'e_sivi',
    kavram: 'sivi',
    soru: 'Dibe batan bir cisme etki eden ağırlık (G) ile kaldırma kuvveti (F_k) arasındaki ilişki nedir?',
    secenekler: { a: 'G > F_k', b: 'F_k > G', c: 'F_k = G' },
    dogru: 'a',
  },
]

function BuoyancyCanvas({ vars }) {
  const animY = useRef(180)
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const obj = OBJECTS.find((o) => o.id === vars.cisim) ?? OBJECTS[1]
    const liq = LIQUIDS.find((l) => l.id === vars.sivi) ?? LIQUIDS[1]
    const subRatio = Math.min(1, obj.rho / liq.rho)

    const tankX = 160
    const tankY = 76
    const tankW = 240
    const tankH = 240
    const boxSize = 72
    const baseLiquidTop = tankY + 86
    const liquidRise = subRatio * 24
    const liquidTop = baseLiquidTop - liquidRise

    // Hedef y konumu
    let targetY
    if (obj.rho < liq.rho) targetY = liquidTop + subRatio * boxSize - boxSize
    else if (Math.abs(obj.rho - liq.rho) < 0.02) targetY = liquidTop + 56
    else targetY = tankY + tankH - boxSize - 4

    const bob = obj.rho <= liq.rho ? Math.sin(t * 2.4) * 3 : 0
    animY.current += (targetY - animY.current) * 0.08
    const boxY = animY.current + bob
    const boxX = tankX + tankW / 2 - boxSize / 2

    // Cisim
    ctx.fillStyle = obj.color
    ctx.beginPath()
    ctx.roundRect(boxX, boxY, boxSize, boxSize, 8)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = obj.id === 'buz' ? '#0f172a' : '#f8fafc'
    ctx.font = '700 11px Inter, system-ui'
    ctx.fillText(obj.ad, boxX + 8, boxY + 28)
    ctx.font = '600 11px "JetBrains Mono", monospace'
    ctx.fillText(`${obj.rho} g/cm³`, boxX + 8, boxY + 46)

    // Sıvı dolumu (saydam ön katman)
    ctx.fillStyle = liq.color
    ctx.fillRect(tankX + 2, liquidTop, tankW - 4, tankY + tankH - liquidTop - 2)
    ctx.strokeStyle = '#7dd3fc'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(tankX + 2, liquidTop)
    ctx.lineTo(tankX + tankW - 2, liquidTop)
    ctx.stroke()

    // Başlangıç seviyesi kesikli çizgi
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'
    ctx.setLineDash([5, 4])
    ctx.beginPath()
    ctx.moveTo(tankX - 18, baseLiquidTop)
    ctx.lineTo(tankX + tankW + 18, baseLiquidTop)
    ctx.stroke()
    ctx.setLineDash([])

    // Cam kap
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(tankX, tankY)
    ctx.lineTo(tankX, tankY + tankH)
    ctx.lineTo(tankX + tankW, tankY + tankH)
    ctx.lineTo(tankX + tankW, tankY)
    ctx.stroke()

    // Kuvvet vektörleri
    const drawArrow = (x, y1, y2, color, lbl) => {
      ctx.strokeStyle = color
      ctx.fillStyle = color
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(x, y1)
      ctx.lineTo(x, y2)
      ctx.stroke()
      const dir = y2 > y1 ? 1 : -1
      ctx.beginPath()
      ctx.moveTo(x, y2)
      ctx.lineTo(x - 6, y2 - dir * 9)
      ctx.lineTo(x + 6, y2 - dir * 9)
      ctx.closePath()
      ctx.fill()
      ctx.font = '700 12px "JetBrains Mono", monospace'
      ctx.fillText(lbl, x + 10, (y1 + y2) / 2 + 4)
    }

    const gLen = Math.min(82, 24 + obj.rho * 10)
    const fkLen = obj.rho < liq.rho ? gLen : Math.min(82, 24 + liq.rho * 10 * subRatio)
    drawArrow(boxX + boxSize / 2 - 14, boxY + boxSize / 2, boxY + boxSize / 2 + gLen, '#fb7185', 'G')
    drawArrow(boxX + boxSize / 2 + 14, boxY + boxSize / 2, boxY + boxSize / 2 - fkLen, '#34d399', 'F_k')

    // Sağ bilgi paneli
    const status = obj.rho < liq.rho ? 'YÜZÜYOR (G = F_k)' : Math.abs(obj.rho - liq.rho) < 0.02 ? 'ASKIDA (G = F_k)' : 'BATTI (G > F_k)'
    ctx.fillStyle = '#f3f3f4'
    ctx.font = '700 13px Inter, system-ui'
    ctx.fillText(`Sıvı: ${liq.ad} (${liq.rho} g/cm³)`, 22, 28)
    ctx.fillStyle = '#38bdf8'
    ctx.font = '700 13px "JetBrains Mono", monospace'
    ctx.fillText(status, 435, 130)
    ctx.fillStyle = '#d4d4d8'
    ctx.font = '600 12px "JetBrains Mono", monospace'
    ctx.fillText(`Batan Oran: %${Math.round(subRatio * 100)}`, 435, 162)
    ctx.fillText(`G  = ${(obj.rho * 10).toFixed(1)} N`, 435, 194)
    ctx.fillText(`F_k = ${(Math.min(obj.rho, liq.rho) * 10).toFixed(1)} N`, 435, 220)
    ctx.fillStyle = '#fde68a'
    ctx.fillText(`Yükselen ΔV ≈ ${Math.round(subRatio * 100)} mL`, 435, 252)
    ctx.fillStyle = '#a1a1aa'
    ctx.font = '500 11px Inter, system-ui'
    ctx.fillText('V_cisim = 1 L sabit alınmıştır.', 22, H - 16)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Yoğunluk ve Arşimet kaldırma kuvveti simülasyonu" />
    </div>
  )
}

export default function LabKaldirma({ nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ cisim: 'buz', sivi: 'su' })
  const obj = OBJECTS.find((o) => o.id === vars.cisim) ?? OBJECTS[1]
  const liq = LIQUIDS.find((l) => l.id === vars.sivi) ?? LIQUIDS[1]
  const subRatio = Math.min(1, obj.rho / liq.rho)

  return (
    <LabShell
      labId="lab_kaldirma"
      nodeId={nodeId}
      reportEvents={reportEvents ?? Boolean(nodeId)}
      title="Yoğunluk & Arşimet Kaldırma Kuvveti"
      subtitle="Fen (6. Sınıf) & Fizik (9–10. Sınıf) · Akışkanlarda Yüzme ve Batma"
      intro="Farklı yoğunluktaki cisimleri yağ, saf su, tuzlu su ve gliserine bırak; batan hacim oranını, yükselen sıvı seviyesini ve G / F_k vektörlerini karşılaştır."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Dengeyi Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <BuoyancyCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Cisim Yoğun.</small>
                <strong>{obj.rho}</strong>
              </div>
              <div className="telemetry-box">
                <small>Sıvı Yoğun.</small>
                <strong>{liq.rho}</strong>
              </div>
              <div className="telemetry-box">
                <small>Batan Hacim</small>
                <strong style={{ color: '#B45309' }}>%{Math.round(subRatio * 100)}</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Cisim Seç</span></label>
              <div className="toolbar" style={{ gap: 6 }}>
                {OBJECTS.map((o) => (
                  <button
                    key={o.id}
                    className={vars.cisim === o.id ? 'primary' : 'ghost'}
                    style={{ padding: '6px 10px', fontSize: '0.82em' }}
                    onClick={() => setVars((s) => ({ ...s, cisim: o.id }))}
                  >
                    {o.ad}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label><span>Sıvı Seç</span></label>
              <div className="toolbar" style={{ gap: 6 }}>
                {LIQUIDS.map((l) => (
                  <button
                    key={l.id}
                    className={vars.sivi === l.id ? 'primary' : 'ghost'}
                    style={{ padding: '6px 10px', fontSize: '0.82em' }}
                    onClick={() => setVars((s) => ({ ...s, sivi: l.id }))}
                  >
                    {l.ad}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
