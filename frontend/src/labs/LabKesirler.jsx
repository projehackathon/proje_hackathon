// lab_kesirler: Kesirler, Ondalık Gösterim ve Denk Kesir Atölyesi (Matematik s02–s07).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_denk',
    kavram: 'denk',
    soru: 'Bir kesrin hem payını hem de paydasını aynı pozitif sayıyla (örneğin 2 ile) çarparsak kesrin değeri nasıl değişir?',
    secenekler: {
      a: 'Değişmez; aynı büyüklüğü temsil eden denk kesir elde edilir',
      b: 'İki katına çıkar',
      c: 'Yarısına düşer',
    },
    dogru: 'a',
  },
  {
    id: 'p_bilesik',
    kavram: 'bilesik',
    soru: 'Pay, paydadan büyük olduğunda (örneğin 5/4) kesir sayı doğrusunda nerede yer alır?',
    secenekler: {
      a: '1’in sağında (1 tamdan büyüktür)',
      b: '0 ile 1 arasında kalır',
      c: 'Her zaman tam olarak 1’e eşittir',
    },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_denk',
    kavram: 'denk',
    soru: '1/2 kesrini 3 ile genişlettiğimizde oluşan 3/6 kesri ile pasta üzerindeki boyalı alan nasıl karşılaştırılır?',
    secenekler: {
      a: 'Aynı alanı kaplar, yalnızca daha küçük eş parçalara bölünür',
      b: '3/6 kesri daha büyük bir alan kaplar',
      c: '1/2 kesri daha büyük bir alan kaplar',
    },
    dogru: 'a',
  },
  {
    id: 'e_bilesik',
    kavram: 'bilesik',
    soru: '6/4 kesri ondalık ve yüzde olarak aşağıdakilerden hangisine eşittir?',
    secenekler: { a: '1,5 ve %150', b: '0,64 ve %64', c: '2,0 ve %200' },
    dogru: 'a',
  },
]

function drawPie(ctx, cx, cy, r, filled, total, color) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = '#232327'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'
  ctx.lineWidth = 2
  ctx.stroke()

  const clamped = Math.min(filled, total)
  for (let i = 0; i < clamped; i++) {
    const a0 = -Math.PI / 2 + (i * Math.PI * 2) / total
    const a1 = -Math.PI / 2 + ((i + 1) * Math.PI * 2) / total
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, r - 2, a0, a1)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  }

  // Dilim sınır çizgileri
  ctx.strokeStyle = '#171719'
  ctx.lineWidth = total > 18 ? 1.2 : 2
  for (let i = 0; i < total; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / total
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    ctx.stroke()
  }
  ctx.restore()
}

function FractionsCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const { pay, payda, carpan } = vars
    const val = pay / payda
    const gPay = pay * carpan
    const gPayda = payda * carpan
    const pulse = 0.92 + Math.sin(t * 2.8) * 0.08

    // Başlık
    ctx.fillStyle = '#f3f3f4'
    ctx.font = '700 13px Inter, system-ui'
    ctx.fillText(`Temel Kesir: ${pay}/${payda}`, 28, 30)
    ctx.fillStyle = '#7dd3fc'
    ctx.font = '700 13px Inter, system-ui'
    ctx.fillText(`Genişletilmiş Denk Kesir (×${carpan}): ${gPay}/${gPayda}`, 362, 30)

    // Sol pasta(lar): Temel kesir (1 tamı aşarsa 2 pasta)
    const needsTwo = val > 1
    if (!needsTwo) {
      drawPie(ctx, 165, 118, 66, pay, payda, 'rgba(56, 189, 248, 0.85)')
    } else {
      drawPie(ctx, 108, 118, 52, payda, payda, 'rgba(56, 189, 248, 0.85)')
      drawPie(ctx, 224, 118, 52, Math.min(pay - payda, payda), payda, 'rgba(56, 189, 248, 0.65)')
    }

    // Eşittir işareti
    ctx.fillStyle = '#a1a1aa'
    ctx.font = '800 28px "JetBrains Mono", monospace'
    ctx.fillText('=', 322, 126)

    // Sağ pasta(lar): Genişletilmiş denk kesir
    if (!needsTwo) {
      drawPie(ctx, 505, 118, 66, gPay, gPayda, 'rgba(52, 211, 153, 0.82)')
    } else {
      drawPie(ctx, 448, 118, 52, gPayda, gPayda, 'rgba(52, 211, 153, 0.82)')
      drawPie(ctx, 564, 118, 52, Math.min(gPay - gPayda, gPayda), gPayda, 'rgba(52, 211, 153, 0.62)')
    }

    // Kesir çubukları (yan yana eşlik karşılaştırması)
    const barX = 40
    const barW = 600
    const halfW = barW / 2 // 1 tam = 300px, 2 tam = 600px
    const fillW = Math.min(val, 2) * halfW

    const drawBar = (y, totalParts, color, label) => {
      ctx.fillStyle = '#a1a1aa'
      ctx.font = '600 11px Inter, system-ui'
      ctx.fillText(label, barX, y - 6)
      ctx.fillStyle = '#232327'
      ctx.fillRect(barX, y, barW, 24)
      ctx.fillStyle = color
      ctx.fillRect(barX, y, fillW, 24)
      ctx.strokeStyle = '#171719'
      ctx.lineWidth = totalParts > 24 ? 0.9 : 1.5
      const step = halfW / totalParts
      for (let i = 1; i < totalParts * 2; i++) {
        ctx.beginPath()
        ctx.moveTo(barX + i * step, y)
        ctx.lineTo(barX + i * step, y + 24)
        ctx.stroke()
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(barX, y, barW, 24)
      // 1 tam sınırı
      ctx.strokeStyle = '#fbbf24'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(barX + halfW, y - 3)
      ctx.lineTo(barX + halfW, y + 27)
      ctx.stroke()
    }

    drawBar(216, payda, 'rgba(56, 189, 248, 0.85)', `Kesir Çubuğu: ${pay}/${payda}`)
    drawBar(264, gPayda, 'rgba(52, 211, 153, 0.82)', `Denk Çubuk: ${gPay}/${gPayda}`)

    // Sayı doğrusu (0 → 2)
    const nlY = 326
    ctx.strokeStyle = '#d4d4d8'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(barX, nlY)
    ctx.lineTo(barX + barW, nlY)
    ctx.stroke()

    for (let i = 0; i <= 4; i++) {
      const tx = barX + (i * barW) / 4
      ctx.strokeStyle = i % 2 === 0 ? '#f3f3f4' : '#71717a'
      ctx.lineWidth = i % 2 === 0 ? 2.5 : 1.5
      ctx.beginPath()
      ctx.moveTo(tx, nlY - 8)
      ctx.lineTo(tx, nlY + 8)
      ctx.stroke()
      ctx.fillStyle = '#d4d4d8'
      ctx.font = '600 11px "JetBrains Mono", monospace'
      ctx.fillText((i * 0.5).toFixed(1).replace('.', ','), tx - 10, nlY + 24)
    }

    // İşaret noktası
    const mx = barX + Math.min(val, 2) * halfW
    ctx.fillStyle = '#fbbf24'
    ctx.beginPath()
    ctx.arc(mx, nlY, 8 * pulse, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#171719'
    ctx.beginPath()
    ctx.arc(mx, nlY, 3, 0, Math.PI * 2)
    ctx.fill()

    // Tip rozeti
    const kind = pay < payda ? 'Basit Kesir' : pay === payda ? 'Tam (Birim Bütün)' : 'Bileşik Kesir'
    ctx.fillStyle = val > 1 ? '#fde68a' : '#7dd3fc'
    ctx.font = '700 12px "JetBrains Mono", monospace'
    ctx.fillText(`${kind} · ${val.toFixed(2).replace('.', ',')} · %${Math.round(val * 100)}`, barX, H - 10)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Kesirler ve denk kesir simülasyonu" />
    </div>
  )
}

export default function LabKesirler({ nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ pay: 3, payda: 4, carpan: 2 })
  const val = vars.pay / vars.payda
  const tam = Math.floor(vars.pay / vars.payda)
  const kalan = vars.pay % vars.payda
  const mixedText = tam > 0 ? (kalan > 0 ? `${tam} tam ${kalan}/${vars.payda}` : `${tam} tam`) : `${vars.pay}/${vars.payda}`

  return (
    <LabShell
      labId="lab_kesirler"
      nodeId={nodeId}
      reportEvents={reportEvents ?? Boolean(nodeId)}
      title="Kesirler, Ondalık & Denk Kesir Atölyesi"
      subtitle="Matematik (2–7. Sınıf) · Pasta Modeli, Çubuk Eşliği ve Sayı Doğrusu"
      intro="Pay, payda ve genişletme çarpanını değiştirerek basit/bileşik kesirlerin pasta modelini, denk kesir çubuğunu, ondalık ve yüzde karşılıklarını canlı karşılaştır."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Kesri Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <FractionsCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Denk Kesir</small>
                <strong style={{ color: '#34d399' }}>
                  {vars.pay * vars.carpan}/{vars.payda * vars.carpan}
                </strong>
              </div>
              <div className="telemetry-box">
                <small>Ondalık</small>
                <strong>{val.toFixed(2).replace('.', ',')}</strong>
              </div>
              <div className="telemetry-box">
                <small>Yüzde</small>
                <strong style={{ color: '#fbbf24' }}>%{Math.round(val * 100)}</strong>
              </div>
            </div>

            <div className="control-group">
              <label>
                <span>Pay (Seçilen Parça)</span>
                <span className="mono">{vars.pay}</span>
              </label>
              <input
                type="range"
                min="1"
                max="12"
                value={vars.pay}
                onChange={(e) => setVars((s) => ({ ...s, pay: Number(e.target.value) }))}
              />
            </div>

            <div className="control-group">
              <label>
                <span>Payda (Bütündeki Eş Parça)</span>
                <span className="mono">{vars.payda}</span>
              </label>
              <input
                type="range"
                min="1"
                max="12"
                value={vars.payda}
                onChange={(e) => setVars((s) => ({ ...s, payda: Number(e.target.value) }))}
              />
            </div>

            <div className="control-group">
              <label><span>Genişletme Çarpanı</span></label>
              <div className="toolbar" style={{ gap: 8 }}>
                {[1, 2, 3].map((k) => (
                  <button
                    key={k}
                    className={vars.carpan === k ? 'primary' : 'ghost'}
                    onClick={() => setVars((s) => ({ ...s, carpan: k }))}
                  >
                    ×{k}
                  </button>
                ))}
              </div>
            </div>

            <div className="banner info" style={{ padding: '10px 12px', fontSize: '0.88em' }}>
              <span>Tam sayılı karşılığı: <b>{mixedText}</b></span>
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
