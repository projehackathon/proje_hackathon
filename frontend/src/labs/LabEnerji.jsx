// lab_enerji: Yay, Sarkaç ve Mekanik Enerji Korunumu (Fen s05, s07 & Fizik s10–s12).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_tepe',
    kavram: 'donusum',
    soru: 'Sürtünmesiz bir sarkaç en yüksek noktaya ulaştığında kinetik ve potansiyel enerjisi nasıldır?',
    secenekler: {
      a: 'Kinetik enerji 0, potansiyel enerji en büyüktür',
      b: 'Kinetik enerji en büyük, potansiyel enerji 0’dır',
      c: 'İkisi de 0 olur',
    },
    dogru: 'a',
  },
  {
    id: 'p_surtunme',
    kavram: 'surtunme',
    soru: 'Sürtünme eklendiğinde salınım sırasında toplam mekanik enerji (E_pot + E_kin) ne olur?',
    secenekler: { a: 'Zamanla azalarak ısı enerjisine dönüşür', b: 'Giderek artar', c: 'Hiç değişmez' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_tepe',
    kavram: 'donusum',
    soru: 'Sarkaç ya da yaylı kütle denge konumundan geçerken hangi enerji türü maksimum olur?',
    secenekler: { a: 'Kinetik enerji (hareket enerjisi)', b: 'Potansiyel enerji', c: 'Isı enerjisi' },
    dogru: 'a',
  },
  {
    id: 'e_surtunme',
    kavram: 'surtunme',
    soru: 'Sürtünmeli ortamda azalan mekanik enerji yok olur mu?',
    secenekler: { a: 'Hayır; ısıya dönüşür, evrendeki toplam enerji korunur', b: 'Evet, tamamen yok olur', c: 'Kütleye dönüşür' },
    dogru: 'a',
  },
]

function EnergyCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const { mod, kutle, yay, surtunme } = vars
    const damping = Math.exp(-surtunme * 0.32 * (t % 14))
    const omega = mod === 'sarkac' ? Math.sqrt(9.8 / (0.8 + (100 - yay) * 0.015)) : Math.sqrt((yay * 0.45) / kutle)
    const phase = omega * t
    const amp = Math.cos(phase) * damping
    const vel = -Math.sin(phase) * damping

    const totalE = 100
    const mechRatio = damping * damping
    const ePot = Math.round(totalE * mechRatio * amp * amp)
    const eKin = Math.round(totalE * mechRatio * vel * vel)
    const eHeat = Math.max(0, totalE - ePot - eKin)

    // Sol sahne: Sarkaç veya Yaylı kütle
    ctx.fillStyle = '#f3f3f4'
    ctx.font = '700 13px Inter, system-ui'
    ctx.fillText(mod === 'sarkac' ? 'Basit Sarkaç Salınımı' : 'Yaylı Kütle (Hooke: F = −k·x)', 22, 28)

    if (mod === 'sarkac') {
      const pivX = 185
      const pivY = 56
      const L = 190
      const maxAng = 0.68
      const ang = amp * maxAng
      const bx = pivX + Math.sin(ang) * L
      const by = pivY + Math.cos(ang) * L

      // Tavan
      ctx.fillStyle = '#3f3f46'
      ctx.fillRect(pivX - 60, pivY - 10, 120, 10)

      // Yörünge yayı
      ctx.strokeStyle = 'rgba(255,255,255,0.14)'
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.arc(pivX, pivY, L, Math.PI / 2 - maxAng, Math.PI / 2 + maxAng)
      ctx.stroke()
      ctx.setLineDash([])

      // İp
      ctx.strokeStyle = '#d4d4d8'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(pivX, pivY)
      ctx.lineTo(bx, by)
      ctx.stroke()

      // Kütle topu
      const r = 16 + kutle * 3
      const grad = ctx.createRadialGradient(bx - 5, by - 5, 3, bx, by, r)
      grad.addColorStop(0, '#7dd3fc')
      grad.addColorStop(1, '#0284c7')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(bx, by, r, 0, Math.PI * 2)
      ctx.fill()
    } else {
      const ancX = 185
      const ancY = 56
      const restLen = 155
      const curY = ancY + restLen + amp * 82

      ctx.fillStyle = '#3f3f46'
      ctx.fillRect(ancX - 60, ancY - 10, 120, 10)

      // Zikzak yay
      ctx.strokeStyle = '#a78bfa'
      ctx.lineWidth = 2.6
      ctx.beginPath()
      ctx.moveTo(ancX, ancY)
      const coils = 12
      for (let i = 1; i < coils; i++) {
        const y = ancY + ((curY - 22 - ancY) * i) / coils
        const x = ancX + (i % 2 === 0 ? -18 : 18)
        ctx.lineTo(x, y)
      }
      ctx.lineTo(ancX, curY - 22)
      ctx.stroke()

      // Denge çizgisi
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'
      ctx.setLineDash([5, 4])
      ctx.beginPath()
      ctx.moveTo(80, ancY + restLen)
      ctx.lineTo(290, ancY + restLen)
      ctx.stroke()
      ctx.setLineDash([])

      // Blok
      const bw = 46 + kutle * 5
      ctx.fillStyle = '#0ea5e9'
      ctx.beginPath()
      ctx.roundRect(ancX - bw / 2, curY - 22, bw, 44, 8)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = '700 12px "JetBrains Mono", monospace'
      ctx.fillText(`${kutle} kg`, ancX - 18, curY + 5)
    }

    // Sağ panel: Canlı enerji sütunları
    const gx = 370
    const baseY = 300
    const maxH = 210
    ctx.fillStyle = '#d4d4d8'
    ctx.font = '700 13px Inter, system-ui'
    ctx.fillText('Anlık Enerji Dağılımı (%)', gx, 28)

    const bars = [
      { label: 'E_pot', val: ePot, color: '#38bdf8' },
      { label: 'E_kin', val: eKin, color: '#34d399' },
      { label: 'E_ısı', val: eHeat, color: '#fb7185' },
      { label: 'E_top', val: totalE, color: '#fbbf24' },
    ]
    bars.forEach((b, idx) => {
      const bx = gx + idx * 72
      const bh = (b.val / 100) * maxH
      ctx.fillStyle = '#232327'
      ctx.fillRect(bx, baseY - maxH, 48, maxH)
      ctx.fillStyle = b.color
      ctx.fillRect(bx, baseY - bh, 48, bh)
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'
      ctx.strokeRect(bx, baseY - maxH, 48, maxH)
      ctx.fillStyle = '#f3f3f4'
      ctx.font = '700 11px "JetBrains Mono", monospace'
      ctx.fillText(`${b.val}%`, bx + 10, baseY - bh - 8)
      ctx.fillStyle = '#a1a1aa'
      ctx.fillText(b.label, bx + 5, baseY + 20)
    })

    ctx.fillStyle = surtunme === 0 ? '#34d399' : '#fde68a'
    ctx.font = '600 12px "JetBrains Mono", monospace'
    ctx.fillText(
      surtunme === 0 ? 'Sürtünmesiz → Mekanik enerji %100 korunur' : 'Sürtünmeli → Mekanik enerji ısıya dönüşüyor',
      22,
      H - 18,
    )
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Sarkaç ve yay enerji korunumu simülasyonu" />
    </div>
  )
}

export default function LabEnerji({ nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ mod: 'sarkac', kutle: 2, yay: 50, surtunme: 0 })

  return (
    <LabShell
      labId="lab_enerji"
      nodeId={nodeId}
      reportEvents={reportEvents ?? Boolean(nodeId)}
      title="Yay, Sarkaç & Mekanik Enerji Korunumu"
      subtitle="Fen (5, 7. Sınıf) & Fizik (10–12. Sınıf) · Kinetik, Potansiyel ve Isı Dönüşümü"
      intro="Sarkaç ve yaylı kütle arasında geçiş yaparak kütleyi, yay sertliğini ve sürtünmeyi ayarla; potansiyel, kinetik ve ısı enerjisinin anlık dönüşümünü canlı izle."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Gözlemi Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <EnergyCanvas vars={vars} />
          <div className="controls-deck">
            <div className="control-group">
              <label><span>Düzenek Seç</span></label>
              <div className="toolbar" style={{ gap: 8 }}>
                <button
                  className={vars.mod === 'sarkac' ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, mod: 'sarkac' }))}
                >
                  Basit Sarkaç
                </button>
                <button
                  className={vars.mod === 'yay' ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, mod: 'yay' }))}
                >
                  Yaylı Kütle
                </button>
              </div>
            </div>

            <div className="control-group">
              <label>
                <span>Kütle (m)</span>
                <span className="mono">{vars.kutle} kg</span>
              </label>
              <input
                type="range"
                min="1"
                max="5"
                step="0.5"
                value={vars.kutle}
                onChange={(e) => setVars((s) => ({ ...s, kutle: Number(e.target.value) }))}
              />
            </div>

            <div className="control-group">
              <label>
                <span>{vars.mod === 'sarkac' ? 'Frekans Ayarı' : 'Yay Sabiti (k)'}</span>
                <span className="mono">{vars.yay} N/m</span>
              </label>
              <input
                type="range"
                min="20"
                max="100"
                step="10"
                value={vars.yay}
                onChange={(e) => setVars((s) => ({ ...s, yay: Number(e.target.value) }))}
              />
            </div>

            <div className="control-group">
              <label>
                <span>Sürtünme Katsayısı</span>
                <span className="mono">{vars.surtunme === 0 ? 'Yok' : vars.surtunme.toFixed(1)}</span>
              </label>
              <input
                type="range"
                min="0"
                max="0.5"
                step="0.1"
                value={vars.surtunme}
                onChange={(e) => setVars((s) => ({ ...s, surtunme: Number(e.target.value) }))}
              />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
