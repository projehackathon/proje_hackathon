// lab_trigonometri: Birim Çember, Dik Üçgen ve Trigonometrik Fonksiyonlar (Matematik s08–s12 & Fizik).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_kare',
    kavram: 'ozdeslik',
    soru: 'Birim çemberde açı θ ne olursa olsun sin²θ + cos²θ toplamı neye eşittir?',
    secenekler: { a: 'Her zaman 1’e (Pisagor teoreminden)', b: 'Açıya göre 0 ile 2 arasında değişir', c: 'Her zaman 0’a' },
    dogru: 'a',
  },
  {
    id: 'p_isaret',
    kavram: 'bolge',
    soru: 'Açı 90° ile 180° arasında (2. bölgede) olduğunda sin θ ve cos θ işaretleri nasıldır?',
    secenekler: { a: 'sin θ pozitif (+), cos θ negatif (−)', b: 'İkisi de negatif (−)', c: 'İkisi de pozitif (+)' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_kare',
    kavram: 'ozdeslik',
    soru: 'Birim çemberin yarıçapı r = 1 olduğundan dik üçgende dik kenarlar cos θ ve sin θ iken hipotenüs kaçtır?',
    secenekler: { a: '1 (bu yüzden cos²θ + sin²θ = 1)', b: 'θ / 90', c: 'tan θ' },
    dogru: 'a',
  },
  {
    id: 'e_bolge',
    kavram: 'bolge',
    soru: 'Hangi açıda sin θ en büyük değerini (+1) alır ve cos θ sıfır olur?',
    secenekler: { a: '90°', b: '0°', c: '180°' },
    dogru: 'a',
  },
]

function TrigCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const deg = vars.auto ? (vars.aci + t * 38) % 360 : vars.aci
    const rad = (deg * Math.PI) / 180
    const s = Math.sin(rad)
    const c = Math.cos(rad)

    const cx = 160
    const cy = H / 2 + 8
    const R = 98

    // Başlık
    ctx.fillStyle = '#f3f3f4'
    ctx.font = '700 13px Inter, system-ui'
    ctx.fillText('Birim Çember (r = 1)', 22, 28)
    ctx.fillStyle = '#a1a1aa'
    ctx.fillText('sin θ (mavi) & cos θ (turuncu) Dalgaları', 330, 28)

    // Eksenler
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx - R - 26, cy)
    ctx.lineTo(cx + R + 32, cy)
    ctx.moveTo(cx, cy - R - 26)
    ctx.lineTo(cx, cy + R + 26)
    ctx.stroke()

    // tan(θ) teğet doğrusu x = 1
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)'
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(cx + R, cy - R - 28)
    ctx.lineTo(cx + R, cy + R + 28)
    ctx.stroke()
    ctx.setLineDash([])

    // Çember
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, R, 0, Math.PI * 2)
    ctx.stroke()

    const px = cx + c * R
    const py = cy - s * R

    // Dik üçgen gölgesi
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(px, cy)
    ctx.lineTo(px, py)
    ctx.closePath()
    ctx.fill()

    // Açı yayı
    ctx.strokeStyle = '#c084fc'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, 24, 0, -rad, true)
    ctx.stroke()

    // cos θ (yatay)
    ctx.strokeStyle = '#fb923c'
    ctx.lineWidth = 3.5
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(px, cy)
    ctx.stroke()

    // sin θ (düşey)
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 3.5
    ctx.beginPath()
    ctx.moveTo(px, cy)
    ctx.lineTo(px, py)
    ctx.stroke()

    // tan θ (teğet uzantısı)
    if (Math.abs(c) > 0.16) {
      const tanVal = Math.max(-1.45, Math.min(1.45, s / c))
      const ty = cy - tanVal * R
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(cx + R, cy)
      ctx.lineTo(cx + R, ty)
      ctx.stroke()
    }

    // Yarıçap vektörü
    ctx.strokeStyle = '#f3f3f4'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(px, py)
    ctx.stroke()

    // Çember üzerindeki nokta
    ctx.fillStyle = '#34d399'
    ctx.beginPath()
    ctx.arc(px, py, 6, 0, Math.PI * 2)
    ctx.fill()

    // Sağ panel: Dalga grafiği
    const gx = 330
    const gw = 324
    const gy = cy
    const gh = 92

    ctx.strokeStyle = 'rgba(255,255,255,0.2)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(gx, gy)
    ctx.lineTo(gx + gw, gy)
    ctx.moveTo(gx, gy - gh - 12)
    ctx.lineTo(gx, gy + gh + 12)
    ctx.stroke()

    // sinüs eğrisi
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    for (let i = 0; i <= gw; i += 2) {
      const a = (i / gw) * Math.PI * 2
      const y = gy - Math.sin(a) * gh
      if (i === 0) ctx.moveTo(gx + i, y)
      else ctx.lineTo(gx + i, y)
    }
    ctx.stroke()

    // kosinüs eğrisi
    ctx.strokeStyle = '#fb923c'
    ctx.lineWidth = 2
    ctx.setLineDash([6, 4])
    ctx.beginPath()
    for (let i = 0; i <= gw; i += 2) {
      const a = (i / gw) * Math.PI * 2
      const y = gy - Math.cos(a) * gh
      if (i === 0) ctx.moveTo(gx + i, y)
      else ctx.lineTo(gx + i, y)
    }
    ctx.stroke()
    ctx.setLineDash([])

    // İmleç ve çemberden yatay bağlantı
    const mx = gx + (deg / 360) * gw
    const mSinY = gy - s * gh
    const mCosY = gy - c * gh

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)'
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.lineTo(mx, mSinY)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = '#38bdf8'
    ctx.beginPath()
    ctx.arc(mx, mSinY, 5.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fb923c'
    ctx.beginPath()
    ctx.arc(mx, mCosY, 5, 0, Math.PI * 2)
    ctx.fill()

    // Alt etiketler
    ctx.fillStyle = '#d4d4d8'
    ctx.font = '600 12px "JetBrains Mono", monospace'
    ctx.fillText(
      `θ=${Math.round(deg)}°  sin=${s.toFixed(2)}  cos=${c.toFixed(2)}  sin²+cos²=${(s * s + c * c).toFixed(2)}`,
      22,
      H - 18,
    )
    ctx.fillStyle = '#a1a1aa'
    ctx.font = '500 11px "JetBrains Mono", monospace'
    ctx.fillText('0°', gx, gy + gh + 26)
    ctx.fillText('180°', gx + gw / 2 - 12, gy + gh + 26)
    ctx.fillText('360°', gx + gw - 26, gy + gh + 26)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Birim çember ve trigonometri simülasyonu" />
    </div>
  )
}

export default function LabTrigonometri({ nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ aci: 45, auto: false })
  const rad = (vars.aci * Math.PI) / 180
  const s = Math.sin(rad)
  const c = Math.cos(rad)
  const tanText = Math.abs(c) < 0.02 ? 'Tanımsız' : (s / c).toFixed(2)
  const bolge = vars.aci < 90 ? '1. Bölge' : vars.aci < 180 ? '2. Bölge' : vars.aci < 270 ? '3. Bölge' : '4. Bölge'

  return (
    <LabShell
      labId="lab_trigonometri"
      nodeId={nodeId}
      reportEvents={reportEvents ?? Boolean(nodeId)}
      title="Birim Çember, Dik Üçgen & Trigonometri"
      subtitle="Matematik (8–12. Sınıf) · sin θ, cos θ, tan θ ve Pisagor Özdeşliği"
      intro="Açıyı 0° ile 360° arasında değiştirerek birim çemberdeki dik üçgenin kenarlarını, bölgelere göre işaret değişimini ve sinüs/kosinüs dalgalarını canlı incele."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Açıyı Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <TrigCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>sin θ</small>
                <strong style={{ color: '#25567B' }}>{s.toFixed(2)}</strong>
              </div>
              <div className="telemetry-box">
                <small>cos θ</small>
                <strong style={{ color: '#C2410C' }}>{c.toFixed(2)}</strong>
              </div>
              <div className="telemetry-box">
                <small>tan θ</small>
                <strong style={{ color: '#7C4F2B' }}>{tanText}</strong>
              </div>
            </div>

            <div className="control-group">
              <label>
                <span>Açı (θ) — {bolge}</span>
                <span className="mono">{vars.aci}°</span>
              </label>
              <input
                type="range"
                min="0"
                max="360"
                value={vars.aci}
                onChange={(e) => setVars((st) => ({ ...st, aci: Number(e.target.value), auto: false }))}
              />
            </div>

            <div className="control-group">
              <label><span>Özel Açılar</span></label>
              <div className="toolbar" style={{ gap: 6 }}>
                {[0, 30, 45, 60, 90, 180, 270].map((a) => (
                  <button
                    key={a}
                    className={!vars.auto && vars.aci === a ? 'primary' : 'ghost'}
                    style={{ padding: '6px 9px', fontSize: '0.84em' }}
                    onClick={() => setVars((st) => ({ ...st, aci: a, auto: false }))}
                  >
                    {a}°
                  </button>
                ))}
              </div>
            </div>

            <button
              className={vars.auto ? 'primary' : 'ghost'}
              onClick={() => setVars((st) => ({ ...st, auto: !st.auto }))}
            >
              {vars.auto ? 'Otomatik Dönüşü Durdur' : 'Otomatik Döndür'}
            </button>
          </div>
        </div>
      )}
    </LabShell>
  )
}
