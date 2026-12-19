// lab_fotosentez: Fotosentez Hızı ve O₂ Kabarcık Deneyi (Fen s08 & Biyoloji s10).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const COLORS = [
  { id: 'mor', ad: 'Mor–Mavi', factor: 1.0, hex: '#818cf8', beam: 'rgba(129, 140, 248, 0.25)' },
  { id: 'kirmizi', ad: 'Kırmızı', factor: 0.9, hex: '#f87171', beam: 'rgba(248, 113, 113, 0.25)' },
  { id: 'yesil', ad: 'Yeşil', factor: 0.18, hex: '#4ade80', beam: 'rgba(74, 222, 128, 0.2)' },
]

function calcRate({ isik, renk, co2, sicaklik }) {
  const c = COLORS.find((x) => x.id === renk) ?? COLORS[0]
  const lightEff = (isik / 100) * c.factor
  const co2Eff = co2 / 100
  // Sıcaklık eğrisi: 28-32 °C optimum, >42 °C enzim denatürasyonu
  let tempEff
  if (sicaklik <= 30) tempEff = Math.max(0.05, (sicaklik - 2) / 28)
  else if (sicaklik <= 40) tempEff = 1 - ((sicaklik - 30) / 15) * 0.45
  else tempEff = Math.max(0.02, 0.55 - (sicaklik - 40) * 0.06)
  return Math.round(Math.min(1, Math.min(lightEff, co2Eff) * 1.15) * tempEff * 100)
}

const PREDICTIONS = [
  {
    id: 'p_renk',
    kavram: 'renk',
    soru: 'Aynı şiddette hangi renk ışık altında yeşil su bitkisi EN YAVAŞ fotosentez yapar?',
    secenekler: { a: 'Yeşil ışıkta (büyük kısmını yansıttığı için)', b: 'Mor-mavi ışıkta', c: 'Kırmızı ışıkta' },
    dogru: 'a',
  },
  {
    id: 'p_sicak',
    kavram: 'sicaklik',
    soru: 'Sıcaklık 45 °C’nin üzerine çıktığında fotosentez hızı neden hızla düşer?',
    secenekler: {
      a: 'Fotosentezde görevli enzimlerin yapısı bozulduğu (denatürasyon) için',
      b: 'Su buharlaşıp oksijene dönüştüğü için',
      c: 'Işık hızı azaldığı için',
    },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_renk',
    kavram: 'renk',
    soru: 'Bitkilerin mor-mavi ve kırmızı ışığı soğurup yeşil ışığı yansıtması nedeniyle yapraklar hangi renkte görünür?',
    secenekler: { a: 'Yeşil', b: 'Mor', c: 'Kırmızı' },
    dogru: 'a',
  },
  {
    id: 'e_sicak',
    kavram: 'sicaklik',
    soru: 'Grafikte optimum (en yüksek) fotosentez sıcaklığı yaklaşık hangi aralıktadır?',
    secenekler: { a: '25–32 °C arası', b: '0–5 °C arası', c: '48–50 °C arası' },
    dogru: 'a',
  },
]

function PhotoCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const rate = calcRate(vars)
    const c = COLORS.find((x) => x.id === vars.renk) ?? COLORS[0]

    // Işık kaynağı (solda)
    ctx.fillStyle = '#27272a'
    ctx.beginPath()
    ctx.roundRect(22, 118, 42, 72, 8)
    ctx.fill()
    if (vars.isik > 5) {
      ctx.fillStyle = c.beam
      ctx.beginPath()
      ctx.moveTo(64, 130)
      ctx.lineTo(250, 72)
      ctx.lineTo(250, 290)
      ctx.lineTo(64, 178)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = c.hex
      ctx.beginPath()
      ctx.arc(64, 154, 10 + (vars.isik / 100) * 8, 0, Math.PI * 2)
      ctx.fill()
    }

    // Beher ve su
    const bx = 148
    const by = 82
    const bw = 180
    const bh = 228
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)'
    ctx.fillRect(bx + 2, by + 40, bw - 4, bh - 42)
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(bx, by)
    ctx.lineTo(bx, by + bh)
    ctx.lineTo(bx + bw, by + bh)
    ctx.lineTo(bx + bw, by)
    ctx.stroke()

    // Su bitkisi (Elodea)
    const px = bx + bw / 2
    ctx.strokeStyle = '#10b981'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(px, by + bh - 6)
    ctx.quadraticCurveTo(px + Math.sin(t * 1.4) * 6, by + 165, px, by + 120)
    ctx.stroke()
    for (let i = 0; i < 6; i++) {
      const ly = by + bh - 26 - i * 16
      const side = i % 2 === 0 ? -1 : 1
      ctx.fillStyle = vars.sicaklik > 42 ? '#84cc16' : '#34d399'
      ctx.beginPath()
      ctx.ellipse(px + side * 16, ly, 16, 6, side * 0.4, 0, Math.PI * 2)
      ctx.fill()
    }

    // Dereceli tüp (O₂ birikimi)
    ctx.strokeStyle = 'rgba(255,255,255,0.38)'
    ctx.lineWidth = 2
    ctx.strokeRect(px - 18, by - 36, 36, 98)
    const gasH = 8 + (rate / 100) * 58
    ctx.fillStyle = 'rgba(248, 250, 252, 0.28)'
    ctx.fillRect(px - 16, by - 34, 32, gasH)
    ctx.fillStyle = '#d4d4d8'
    ctx.font = '700 10px "JetBrains Mono", monospace'
    ctx.fillText('O₂', px - 7, by - 16)

    // O₂ kabarcıkları
    const count = Math.max(1, Math.round((rate / 100) * 18))
    if (rate > 2) {
      for (let i = 0; i < count; i++) {
        const prog = ((t * (0.35 + rate * 0.012) + i / count) % 1)
        const bubY = by + 126 - prog * 150
        const bubX = px + Math.sin(t * 4 + i * 2) * 8
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)'
        ctx.fillStyle = 'rgba(224, 242, 254, 0.35)'
        ctx.beginPath()
        ctx.arc(bubX, bubY, 2.5 + (i % 3), 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
    }

    // Sağ panel: Sıcaklık → Hız eğrisi
    const gx = 378
    const gy = 286
    const gw = 268
    const gh = 175
    ctx.fillStyle = '#f3f3f4'
    ctx.font = '700 12px Inter, system-ui'
    ctx.fillText('Sıcaklık – Fotosentez Hızı Eğrisi', gx, 76)
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(gx, gy - gh)
    ctx.lineTo(gx, gy)
    ctx.lineTo(gx + gw, gy)
    ctx.stroke()

    ctx.strokeStyle = '#34d399'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    for (let temp = 5; temp <= 50; temp += 1) {
      const r = calcRate({ ...vars, sicaklik: temp })
      const x = gx + ((temp - 5) / 45) * gw
      const y = gy - (r / 100) * gh
      if (temp === 5) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()

    // Mevcut sıcaklık noktası
    const curX = gx + ((vars.sicaklik - 5) / 45) * gw
    const curY = gy - (rate / 100) * gh
    ctx.fillStyle = vars.sicaklik > 42 ? '#fb7185' : '#fde047'
    ctx.beginPath()
    ctx.arc(curX, curY, 6.5, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#a1a1aa'
    ctx.font = '500 11px "JetBrains Mono", monospace'
    ctx.fillText('5°C', gx - 4, gy + 18)
    ctx.fillText('30°C', gx + gw * 0.52, gy + 18)
    ctx.fillText('50°C', gx + gw - 28, gy + 18)

    ctx.fillStyle = vars.sicaklik > 42 ? '#fb7185' : '#34d399'
    ctx.font = '700 12px "JetBrains Mono", monospace'
    ctx.fillText(
      `Hız: ${rate} kabarcık/dk · ${vars.sicaklik > 42 ? 'Enzim bozulma riski!' : c.ad + ' ışık'}`,
      22,
      H - 16,
    )
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Fotosentez hızı ve oksijen kabarcık simülasyonu" />
    </div>
  )
}

export default function LabFotosentez({ nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ isik: 80, renk: 'mor', co2: 80, sicaklik: 28 })
  const rate = calcRate(vars)

  return (
    <LabShell
      labId="lab_fotosentez"
      nodeId={nodeId}
      reportEvents={reportEvents ?? Boolean(nodeId)}
      title="Fotosentez Hızı & O₂ Kabarcık Deneyi"
      subtitle="Fen (8. Sınıf) & Biyoloji (10. Sınıf) · Işık Rengi, CO₂ ve Sıcaklık"
      intro="Işık şiddetini, dalga boyunu (rengini), CO₂ düzeyini ve sıcaklığı değiştirerek su bitkisinden çıkan O₂ kabarcık hızını ve sıcaklık grafiğini incele."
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
          <PhotoCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>O₂ Hızı</small>
                <strong style={{ color: '#34d399' }}>{rate}/dk</strong>
              </div>
              <div className="telemetry-box">
                <small>Sıcaklık</small>
                <strong style={{ color: vars.sicaklik > 42 ? '#fb7185' : '#fbbf24' }}>{vars.sicaklik} °C</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Işık Rengi</span></label>
              <div className="toolbar" style={{ gap: 6 }}>
                {COLORS.map((c) => (
                  <button
                    key={c.id}
                    className={vars.renk === c.id ? 'primary' : 'ghost'}
                    style={{ padding: '6px 10px', fontSize: '0.84em' }}
                    onClick={() => setVars((s) => ({ ...s, renk: c.id }))}
                  >
                    {c.ad}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label><span>Işık Şiddeti</span><span className="mono">%{vars.isik}</span></label>
              <input type="range" min="0" max="100" step="10" value={vars.isik} onChange={(e) => setVars((s) => ({ ...s, isik: Number(e.target.value) }))} />
            </div>

            <div className="control-group">
              <label><span>CO₂ Derişimi</span><span className="mono">%{vars.co2}</span></label>
              <input type="range" min="10" max="100" step="10" value={vars.co2} onChange={(e) => setVars((s) => ({ ...s, co2: Number(e.target.value) }))} />
            </div>

            <div className="control-group">
              <label><span>Ortam Sıcaklığı</span><span className="mono">{vars.sicaklik} °C</span></label>
              <input type="range" min="5" max="50" step="1" value={vars.sicaklik} onChange={(e) => setVars((s) => ({ ...s, sicaklik: Number(e.target.value) }))} />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
