// lab_mevsimler: Mevsimler, Eksen Eğikliği ve Güneş Işınlarının Geliş Açısı (Fen s05–s08 & Coğrafya).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const DATES = [
  { id: 'mart', ad: '21 Mart', angle: 0, ky: 'İlkbahar', gy: 'Sonbahar', dayN: 12 },
  { id: 'haziran', ad: '21 Haziran', angle: 1, ky: 'Yaz', gy: 'Kış', dayN: 15 },
  { id: 'eylul', ad: '23 Eylül', angle: 0, ky: 'Sonbahar', gy: 'İlkbahar', dayN: 12 },
  { id: 'aralik', ad: '21 Aralık', angle: -1, ky: 'Kış', gy: 'Yaz', dayN: 9 },
]

const PREDICTIONS = [
  {
    id: 'p_neden',
    kavram: 'eksen',
    soru: 'Dünya’da mevsimlerin oluşmasının temel nedeni nedir?',
    secenekler: {
      a: 'Dünya’nın dönme ekseninin eğik olması ve Güneş etrafında dolanması',
      b: 'Dünya’nın yazın Güneş’e çok yaklaşması',
      c: 'Ay’ın Dünya etrafında dönmesi',
    },
    dogru: 'a',
  },
  {
    id: 'p_sifir',
    kavram: 'egiklik',
    soru: 'Dünya’nın eksen eğikliği 0° olsaydı ne olurdu?',
    secenekler: { a: 'Mevsimler oluşmaz, yıl boyu gece-gündüz eşit olurdu', b: 'Yazlar çok daha sıcak olurdu', c: 'Hiçbir şey değişmezdi' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_haziran',
    kavram: 'eksen',
    soru: '21 Haziran’da Kuzey Yarımküre’de yaz yaşanırken Güney Yarımküre’de hangi mevsim yaşanır?',
    secenekler: { a: 'Kış', b: 'Yaz', c: 'İlkbahar' },
    dogru: 'a',
  },
  {
    id: 'e_aci',
    kavram: 'egiklik',
    soru: 'Güneş ışınları bir bölgeye daha dik (büyük açıyla) geldiğinde birim yüzeye düşen enerji nasıl değişir?',
    secenekler: { a: 'Artar ve sıcaklık yükselir', b: 'Azalır', c: 'Değişmez' },
    dogru: 'a',
  },
]

function SeasonsCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const d = DATES.find((x) => x.id === vars.tarih) ?? DATES[1]
    const tiltRad = (vars.egiklik * Math.PI) / 180
    const sunX = 128, sunY = H / 2
    const earthX = 465, earthY = H / 2, earthR = 82

    // Yıldızlı uzay dokusu
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'
    for (let i = 0; i < 36; i++) {
      const sx = (i * 97 + 19) % W
      const sy = (i * 53 + 29) % H
      ctx.fillRect(sx, sy, 1.8, 1.8)
    }

    // Güneş & ışın demeti
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 120)
    sunGlow.addColorStop(0, '#fef08a')
    sunGlow.addColorStop(0.4, 'rgba(251, 191, 36, 0.55)')
    sunGlow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = sunGlow
    ctx.beginPath()
    ctx.arc(sunX, sunY, 120, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#facc15'
    ctx.beginPath()
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2)
    ctx.fill()

    // Paralel Güneş ışınları
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)'
    ctx.lineWidth = 2
    for (let ry = -62; ry <= 62; ry += 25) {
      const dash = (t * 48) % 24
      ctx.setLineDash([12, 12])
      ctx.lineDashOffset = -dash
      ctx.beginPath()
      ctx.moveTo(sunX + 52, sunY + ry)
      ctx.lineTo(earthX - earthR - 6, earthY + ry)
      ctx.stroke()
    }
    ctx.setLineDash([])

    // Dünya gövdesi + aydınlanma (gündüz/gece)
    ctx.save()
    ctx.translate(earthX, earthY)

    // Gündüz (sol) / Gece (sağ)
    const eGrad = ctx.createLinearGradient(-earthR, 0, earthR, 0)
    eGrad.addColorStop(0, '#38bdf8')
    eGrad.addColorStop(0.5, '#0369a1')
    eGrad.addColorStop(0.55, '#1e293b')
    eGrad.addColorStop(1, '#0f172a')
    ctx.fillStyle = eGrad
    ctx.beginPath()
    ctx.arc(0, 0, earthR, 0, Math.PI * 2)
    ctx.fill()

    // Eğik eksen ve ekvator çizgisi
    const effTilt = d.angle === 0 ? 0 : d.angle * tiltRad
    ctx.rotate(-effTilt)

    // Kıta lekeleri (dönen efekt)
    ctx.fillStyle = 'rgba(52, 211, 153, 0.48)'
    const spin = Math.sin(t * 0.9) * 18
    ctx.beginPath()
    ctx.ellipse(-22 + spin * 0.4, -26, 26, 15, 0.3, 0, Math.PI * 2)
    ctx.ellipse(18 + spin * 0.4, 24, 22, 16, -0.2, 0, Math.PI * 2)
    ctx.fill()

    // Ekvator
    ctx.strokeStyle = '#fb923c'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(-earthR, 0)
    ctx.lineTo(earthR, 0)
    ctx.stroke()

    // Dönme ekseni
    ctx.strokeStyle = '#f8fafc'
    ctx.lineWidth = 2.5
    ctx.setLineDash([5, 4])
    ctx.beginPath()
    ctx.moveTo(0, -earthR - 26)
    ctx.lineTo(0, earthR + 26)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = '#f8fafc'
    ctx.font = '700 12px "JetBrains Mono", monospace'
    ctx.fillText('K', -4, -earthR - 32)
    ctx.fillText('G', -4, earthR + 40)
    ctx.restore()

    // Açıklama metinleri
    ctx.fillStyle = '#f4f4f5'
    ctx.font = '700 13px Inter, system-ui'
    ctx.fillText(`${d.ad} · Eksen Eğikliği: ${vars.egiklik}°`, 20, 30)
    ctx.fillStyle = '#fde68a'
    ctx.font = '600 12px "JetBrains Mono", monospace'
    ctx.fillText(
      vars.egiklik === 0 ? 'Eksen eğikliği 0° → Mevsim farkı yok!' : `Kuzey: ${d.ky} · Güney: ${d.gy}`,
      20,
      H - 18,
    )
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Mevsimler ve eksen eğikliği simülasyonu" />
    </div>
  )
}

export default function LabMevsimler({ nodeId = null, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ tarih: 'haziran', egiklik: 23.5 })
  const d = DATES.find((x) => x.id === vars.tarih) ?? DATES[1]
  const dayLen = vars.egiklik === 0 ? 12 : Math.round((12 + d.angle * (vars.egiklik / 23.5) * 3) * 10) / 10
  const beamAngle = Math.round(90 - Math.abs(40 - d.angle * vars.egiklik))

  return (
    <LabShell
      labId="lab_mevsimler"
      nodeId={nodeId}
      reportEvents={Boolean(nodeId)}
      title="Mevsimler & Eksen Eğikliği"
      subtitle="Fen Bilimleri & Coğrafya · Yörünge Konumu ve Güneş Işınları"
      intro="Dünya’nın Güneş etrafındaki 4 özel tarihini ve eksen eğikliğini değiştirerek Kuzey/Güney yarımküredeki mevsimleri ve gündüz süresini gözlemle."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Konumu Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <SeasonsCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Kuzey YK</small>
                <strong style={{ color: '#fbbf24' }}>{vars.egiklik === 0 ? 'Sabit' : d.ky}</strong>
              </div>
              <div className="telemetry-box">
                <small>Gündüz (KYK)</small>
                <strong>{dayLen} sa</strong>
              </div>
              <div className="telemetry-box">
                <small>Işın Açısı</small>
                <strong style={{ color: '#34d399' }}>{beamAngle}°</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Özel Tarih Seç</span></label>
              <div className="toolbar" style={{ gap: 6 }}>
                {DATES.map((item) => (
                  <button
                    key={item.id}
                    className={vars.tarih === item.id ? 'primary' : 'ghost'}
                    style={{ padding: '7px 11px', fontSize: '0.86em' }}
                    onClick={() => setVars((s) => ({ ...s, tarih: item.id }))}
                  >
                    {item.ad}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label>
                <span>Eksen Eğikliği (Gerçek: 23.5°)</span>
                <span className="mono">{vars.egiklik}°</span>
              </label>
              <input
                type="range"
                min="0"
                max="35"
                step="0.5"
                value={vars.egiklik}
                onChange={(e) => setVars((s) => ({ ...s, egiklik: Number(e.target.value) }))}
              />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
