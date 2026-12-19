// lab_optik: Işığın Kırılması (Snell Yasası) ve Prizma Renk Ayrışması (Fen s06–s07 & Fizik s11).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const MEDIA = {
  su: { ad: 'Su', n: 1.33, fill: 'rgba(56, 189, 248, 0.2)' },
  cam: { ad: 'Cam', n: 1.52, fill: 'rgba(167, 139, 250, 0.22)' },
  elmas: { ad: 'Elmas', n: 2.42, fill: 'rgba(34, 211, 238, 0.24)' },
}

const PREDICTIONS = [
  {
    id: 'p_kirilma',
    kavram: 'kirilma',
    soru: 'Işık havadan daha yoğun olan suya veya cama geçtiğinde normale göre nasıl kırılır?',
    secenekler: { a: 'Normale yaklaşarak kırılır', b: 'Normalden uzaklaşır', c: 'Doğrultu değiştirmez' },
    dogru: 'a',
  },
  {
    id: 'p_prizma',
    kavram: 'prizma',
    soru: 'Beyaz ışık cam prizmadan geçerken en çok kırılan renk hangisidir?',
    secenekler: { a: 'Mor', b: 'Kırmızı', c: 'Hepsi eşit kırılır' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_hiz',
    kavram: 'kirilma',
    soru: 'Kırılma indisi büyüdükçe (Su → Cam → Elmas) ışığın ortamdaki hızı nasıl değişir?',
    secenekler: { a: 'Azalır ve ışın normale daha çok yaklaşır', b: 'Artar', c: 'Değişmez' },
    dogru: 'a',
  },
  {
    id: 'e_prizma',
    kavram: 'prizma',
    soru: 'Beyaz ışığın prizmada renklere ayrılmasının nedeni nedir?',
    secenekler: {
      a: 'Farklı renklerin cam içinde farklı oranlarda kırılması',
      b: 'Prizmanın ışığı boyaması',
      c: 'Işığın durması',
    },
    dogru: 'a',
  },
]

function OpticsCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const cx = W / 2, cy = H / 2
    const med = MEDIA[vars.ortam]

    if (vars.mod === 'kirilma') {
      // Alt ortam (Su / Cam / Elmas)
      ctx.fillStyle = med.fill
      ctx.fillRect(0, cy, W, H - cy)
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, cy)
      ctx.lineTo(W, cy)
      ctx.stroke()

      // Normal çizgisi
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.setLineDash([6, 5])
      ctx.beginPath()
      ctx.moveTo(cx, 20)
      ctx.lineTo(cx, H - 20)
      ctx.stroke()
      ctx.setLineDash([])

      const th1 = (vars.aci * Math.PI) / 180
      const th2 = Math.asin(Math.min(1, Math.sin(th1) / med.n))
      const len = 165

      // Gelen ışın (lazer)
      ctx.save()
      ctx.shadowColor = '#f43f5e'
      ctx.shadowBlur = 14
      ctx.strokeStyle = '#fb7185'
      ctx.lineWidth = 3.5
      ctx.beginPath()
      ctx.moveTo(cx - Math.sin(th1) * len, cy - Math.cos(th1) * len)
      ctx.lineTo(cx, cy)
      ctx.stroke()

      // Kırılan ışın
      ctx.shadowColor = '#38bdf8'
      ctx.strokeStyle = '#38bdf8'
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + Math.sin(th2) * len, cy + Math.cos(th2) * len)
      ctx.stroke()

      // Zayıf yansıyan ışın
      ctx.shadowBlur = 0
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.35)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + Math.sin(th1) * len * 0.85, cy - Math.cos(th1) * len * 0.85)
      ctx.stroke()
      ctx.restore()

      ctx.fillStyle = '#d4d4d8'
      ctx.font = '600 12px "JetBrains Mono", monospace'
      ctx.fillText('Hava (n = 1.00)', 20, 30)
      ctx.fillText(`${med.ad} (n = ${med.n})`, 20, cy + 28)
      ctx.fillStyle = '#fda4af'
      ctx.fillText(`θ₁ = ${vars.aci}°`, cx - 88, cy - 36)
      ctx.fillStyle = '#7dd3fc'
      ctx.fillText(`θ₂ = ${((th2 * 180) / Math.PI).toFixed(1)}°`, cx + 22, cy + 56)
    } else {
      // Prizma modu: beyaz ışık → 6 renk tayfı
      ctx.fillStyle = 'rgba(167, 139, 250, 0.16)'
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(cx, 65)
      ctx.lineTo(cx - 115, 295)
      ctx.lineTo(cx + 115, 295)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      const shift = (vars.aci - 40) * 0.45
      // Gelen beyaz ışın
      ctx.save()
      ctx.shadowColor = '#ffffff'
      ctx.shadowBlur = 14
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(40, 210 + shift)
      ctx.lineTo(cx - 48, 185)
      ctx.stroke()
      ctx.restore()

      const colors = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7']
      colors.forEach((col, i) => {
        const spread = (i - 2.5) * (12 + (med.n - 1.2) * 14)
        const pulse = Math.sin(t * 3 + i) * 1.2
        ctx.save()
        ctx.shadowColor = col
        ctx.shadowBlur = 10
        ctx.strokeStyle = col
        ctx.lineWidth = 3.2
        ctx.beginPath()
        ctx.moveTo(cx - 48, 185)
        ctx.lineTo(cx + 46, 188 + i * 5)
        ctx.lineTo(W - 32, 210 + spread + pulse)
        ctx.stroke()
        ctx.restore()
      })
      ctx.fillStyle = '#d4d4d8'
      ctx.font = '600 12px "JetBrains Mono", monospace'
      ctx.fillText(`Prizma (${med.ad}, n = ${med.n}) · Kırmızı en az, Mor en çok kırılır`, 20, 30)
    }
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={355} className="lab-canvas" aria-label="Optik kırılma ve prizma simülasyonu" />
    </div>
  )
}

export default function LabOptik({ nodeId = null, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ mod: 'kirilma', ortam: 'cam', aci: 45 })
  const med = MEDIA[vars.ortam]
  const th2 = (Math.asin(Math.min(1, Math.sin((vars.aci * Math.PI) / 180) / med.n)) * 180) / Math.PI

  return (
    <LabShell
      labId="lab_optik"
      nodeId={nodeId}
      reportEvents={Boolean(nodeId)}
      title="Optik: Kırılma & Prizma"
      subtitle="Fen Bilimleri & Fizik · Snell Yasası ve Renk Ayrışması"
      intro="Işık ışınının geliş açısını ve ortamın kırılma indisini değiştirerek kırılma açısını ölç, ardından prizma modunda beyaz ışığın tayfını incele."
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
          <OpticsCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Geliş (θ₁)</small>
                <strong style={{ color: '#9A3F52' }}>{vars.aci}°</strong>
              </div>
              <div className="telemetry-box">
                <small>Kırılma (θ₂)</small>
                <strong>{th2.toFixed(1)}°</strong>
              </div>
              <div className="telemetry-box">
                <small>İndis (n)</small>
                <strong style={{ color: '#25567B' }}>{med.n}</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Deney Modu</span></label>
              <div className="seg">
                <button className={vars.mod === 'kirilma' ? 'active' : ''} onClick={() => setVars((s) => ({ ...s, mod: 'kirilma' }))}>
                  Kırılma (Snell)
                </button>
                <button className={vars.mod === 'prizma' ? 'active' : ''} onClick={() => setVars((s) => ({ ...s, mod: 'prizma' }))}>
                  Cam Prizma
                </button>
              </div>
            </div>

            <div className="control-group">
              <label><span>Ortam</span></label>
              <div className="seg">
                {Object.entries(MEDIA).map(([k, m]) => (
                  <button key={k} className={vars.ortam === k ? 'active' : ''} onClick={() => setVars((s) => ({ ...s, ortam: k }))}>
                    {m.ad}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label><span>Geliş Açısı</span><span className="mono">{vars.aci}°</span></label>
              <input type="range" min="10" max="75" step="5" value={vars.aci} onChange={(e) => setVars((s) => ({ ...s, aci: Number(e.target.value) }))} />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
