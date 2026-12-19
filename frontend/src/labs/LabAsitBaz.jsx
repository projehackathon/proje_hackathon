// lab_asitbaz: Asit–Baz Titrasyon & pH Skalası (Fen s08 Madde ve Endüstri & Kimya s09–s12).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_notr',
    kavram: 'notrallesme',
    soru: 'Asidik (pH = 2) bir çözeltiye eşit miktarda kuvvetli baz (NaOH) eklendiğinde pH değeri neye yaklaşır?',
    secenekler: { a: '7 (Nötr, tuz ve su oluşur)', b: '0 (Daha asidik olur)', c: 'Değişmez' },
    dogru: 'a',
  },
  {
    id: 'p_turnusol',
    kavram: 'indikator',
    soru: 'pH değeri 7’den büyük olan bazik çözeltiler kırmızı turnusol kâğıdını hangi renge çevirir?',
    secenekler: { a: 'Maviye', b: 'Kırmızıya', c: 'Renksiz kalır' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_iyon',
    kavram: 'notrallesme',
    soru: 'Asitler suya hangi iyonu, bazlar ise hangi iyonu verir?',
    secenekler: { a: 'Asitler H⁺, bazlar OH⁻ iyonu verir', b: 'Asitler OH⁻, bazlar H⁺ verir', c: 'İkisi de iyon vermez' },
    dogru: 'a',
  },
  {
    id: 'e_ph',
    kavram: 'indikator',
    soru: 'pH = 3 ile pH = 6 çözeltilerinden hangisi daha kuvvetli asittir?',
    secenekler: { a: 'pH = 3 (0’a yaklaştıkça asitlik artar)', b: 'pH = 6', c: 'İkisi de bazdır' },
    dogru: 'a',
  },
]

function phColor(ph) {
  if (ph < 3.5) return '#ef4444'
  if (ph < 5.5) return '#f97316'
  if (ph < 6.6) return '#eab308'
  if (ph <= 7.4) return '#22c55e'
  if (ph < 10) return '#06b6d4'
  if (ph < 12) return '#3b82f6'
  return '#a855f7'
}

function AcidBaseCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W) => {
    const net = vars.baz - vars.asit // -10 .. +10
    const ph = Math.max(1, Math.min(13.5, 7 + net * 0.6))
    const col = phColor(ph)

    // Büret (üstte damlatıcı)
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'
    ctx.lineWidth = 2.5
    ctx.strokeRect(322, 18, 36, 86)
    const dropY = 108 + ((t * 90) % 72)
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.arc(340, dropY, 4.2, 0, Math.PI * 2)
    ctx.fill()

    // Beher & sıvı
    const bx = 210, by = 140, bw = 260, bh = 165
    const levelH = 75 + Math.min(70, (vars.asit + vars.baz) * 3.2)
    const waterY = by + bh - levelH

    ctx.fillStyle = col
    ctx.globalAlpha = 0.45
    ctx.fillRect(bx + 4, waterY, bw - 8, levelH - 4)
    ctx.globalAlpha = 1

    // Yüzen H+ ve OH- iyonları
    const hCount = Math.max(2, vars.asit)
    const ohCount = Math.max(2, vars.baz)
    for (let i = 0; i < hCount; i++) {
      const ix = bx + 24 + ((i * 53 + Math.sin(t * 2 + i) * 18 + 200) % (bw - 48))
      const iy = waterY + 18 + ((i * 29 + Math.cos(t * 1.8 + i) * 10 + 100) % Math.max(22, levelH - 32))
      ctx.fillStyle = '#fca5a5'
      ctx.font = '700 11px "JetBrains Mono", monospace'
      ctx.fillText('H⁺', ix, iy)
    }
    for (let i = 0; i < ohCount; i++) {
      const ix = bx + 24 + ((i * 67 + Math.cos(t * 2.1 + i) * 18 + 200) % (bw - 48))
      const iy = waterY + 18 + ((i * 37 + Math.sin(t * 1.6 + i) * 10 + 100) % Math.max(22, levelH - 32))
      ctx.fillStyle = '#93c5fd'
      ctx.font = '700 11px "JetBrains Mono", monospace'
      ctx.fillText('OH⁻', ix, iy)
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.6)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(bx, by)
    ctx.lineTo(bx, by + bh)
    ctx.lineTo(bx + bw, by + bh)
    ctx.lineTo(bx + bw, by)
    ctx.stroke()

    // Alt pH 0–14 renk şeridi + işaretçi
    const sx = 60, sy = 326, sw = W - 120
    const grad = ctx.createLinearGradient(sx, sy, sx + sw, sy)
    grad.addColorStop(0, '#ef4444')
    grad.addColorStop(0.28, '#f59e0b')
    grad.addColorStop(0.5, '#22c55e')
    grad.addColorStop(0.75, '#3b82f6')
    grad.addColorStop(1, '#a855f7')
    ctx.fillStyle = grad
    ctx.fillRect(sx, sy, sw, 14)

    const markerX = sx + (ph / 14) * sw
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.moveTo(markerX, sy - 4)
    ctx.lineTo(markerX - 7, sy - 14)
    ctx.lineTo(markerX + 7, sy - 14)
    ctx.closePath()
    ctx.fill()
    ctx.font = '700 12px "JetBrains Mono", monospace'
    ctx.fillText(`pH ${ph.toFixed(1)}`, markerX - 22, sy - 20)
    ctx.fillStyle = '#a1a1aa'
    ctx.fillText('ASİT (0)', sx, sy + 28)
    ctx.fillText('NÖTR (7)', sx + sw / 2 - 28, sy + 28)
    ctx.fillText('BAZ (14)', sx + sw - 58, sy + 28)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Asit baz titrasyon simülasyonu" />
    </div>
  )
}

export default function LabAsitBaz({ nodeId = null, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ asit: 6, baz: 2 })
  const ph = Math.max(1, Math.min(13.5, 7 + (vars.baz - vars.asit) * 0.6))
  const label = ph < 6.6 ? 'Asidik' : ph > 7.4 ? 'Bazik' : 'Nötr'

  return (
    <LabShell
      labId="lab_asitbaz"
      nodeId={nodeId}
      reportEvents={Boolean(nodeId)}
      title="Asit–Baz Titrasyon & pH Skalası"
      subtitle="Kimya & Fen · H⁺ / OH⁻ Dengesi ve Nötralleşme"
      intro="Çözeltiye HCl (Asit) ve NaOH (Baz) ekleyerek pH skalasındaki renk değişimini ve pH = 7.0 nötralleşme noktasını yakala."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="pH Ölçümünü Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <AcidBaseCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>pH Değeri</small>
                <strong style={{ color: phColor(ph) }}>{ph.toFixed(1)}</strong>
              </div>
              <div className="telemetry-box">
                <small>Karakter</small>
                <strong>{label}</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Asit (HCl) Miktarı</span><span className="mono">{vars.asit} birim</span></label>
              <input type="range" min="0" max="10" step="1" value={vars.asit} onChange={(e) => setVars((s) => ({ ...s, asit: Number(e.target.value) }))} />
            </div>

            <div className="control-group">
              <label><span>Baz (NaOH) Miktarı</span><span className="mono">{vars.baz} birim</span></label>
              <input type="range" min="0" max="10" step="1" value={vars.baz} onChange={(e) => setVars((s) => ({ ...s, baz: Number(e.target.value) }))} />
            </div>

            <div className="toolbar" style={{ gap: 8 }}>
              <button className="ghost" onClick={() => setVars({ asit: 5, baz: 5 })}>Nötrle (pH 7)</button>
              <button className="ghost" onClick={() => setVars({ asit: 9, baz: 1 })}>Kuvvetli Asit</button>
              <button className="ghost" onClick={() => setVars({ asit: 1, baz: 9 })}>Kuvvetli Baz</button>
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
