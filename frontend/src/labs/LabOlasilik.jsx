// lab_olasilik: Olasılık & Galton Tahtası — Binom Dağılımı ve Büyük Sayılar Yasası (Matematik s04–s10).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_merkez',
    kavram: 'dagilim',
    soru: 'Galton tahtasından 100 top bırakıldığında toplar en çok hangi haznelerde birikir?',
    secenekler: { a: 'Ortadaki haznelerde (çan eğrisi)', b: 'En sol ve en sağ köşelerde', c: 'Her haznede tamamen eşit' },
    dogru: 'a',
  },
  {
    id: 'p_ornek',
    kavram: 'buyuk_sayi',
    soru: 'Deneydeki top (deneme) sayısı arttıkça deneysel olasılık dağılımı neye yaklaşır?',
    secenekler: { a: 'Teorik (beklenen) olasılık dağılımına', b: 'Tamamen rastgele bozulur', c: 'Sıfıra iner' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_merkez',
    kavram: 'dagilim',
    soru: 'Ortadaki haznelere neden daha çok top düşer?',
    secenekler: {
      a: 'Ortaya ulaşan farklı yol (kombinasyon) sayısı uçlara göre çok daha fazla olduğu için',
      b: 'Ortadaki çiviler mıknatıslı olduğu için',
      c: 'Toplar ağır olduğu için',
    },
    dogru: 'a',
  },
  {
    id: 'e_teorik',
    kavram: 'buyuk_sayi',
    soru: 'p = 0.50 (eşit sağ/sol olasılığı) iken dağılım grafiği nasıldır?',
    secenekler: { a: 'Ortaya göre simetrik', b: 'Sadece sağa yatık', c: 'Düz yatay çizgi' },
    dogru: 'a',
  },
]

function comb(n, k) {
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - i + 1)) / i
  return r
}

function GaltonCanvas({ vars, bins }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const rows = vars.satir
    const cols = rows + 1
    const total = bins.reduce((a, b) => a + b, 0)
    const maxBin = Math.max(1, ...bins)
    const cx = W / 2
    const pegStepX = 48, pegStepY = 25

    // Çiviler (Pascal üçgeni dizilimi)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c <= r; c++) {
        const px = cx + (c - r / 2) * pegStepX
        const py = 40 + r * pegStepY
        ctx.fillStyle = '#a1a1aa'
        ctx.beginPath()
        ctx.arc(px, py, 3.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Düşen canlı simgesel top animasyonu
    if (total > 0) {
      const p = (t * 1.4) % 1
      const fallY = 20 + p * (rows * pegStepY + 25)
      const drift = Math.sin(p * Math.PI * rows) * 14 + (vars.pSag - 0.5) * 120 * p
      ctx.fillStyle = '#fbbf24'
      ctx.beginPath()
      ctx.arc(cx + drift, fallY, 5.5, 0, Math.PI * 2)
      ctx.fill()
    }

    // Histogram çubukları + teorik binom eğrisi
    const baseY = H - 30
    const histH = 120
    const startX = cx - ((cols - 1) * pegStepX) / 2

    bins.forEach((cnt, i) => {
      const bx = startX + i * pegStepX
      const h = total > 0 ? (cnt / maxBin) * histH : 0
      ctx.fillStyle = 'rgba(56, 189, 248, 0.72)'
      ctx.fillRect(bx - 16, baseY - h, 32, h)
      ctx.fillStyle = '#d4d4d8'
      ctx.font = '600 11px "JetBrains Mono", monospace'
      ctx.fillText(String(cnt), bx - 6, baseY - h - 6)
      ctx.fillStyle = '#a1a1aa'
      ctx.fillText(String(i), bx - 3, baseY + 16)
    })

    // Teorik binom eğrisi (sarı kesikli çizgi)
    const probs = Array.from({ length: cols }, (_, k) => comb(rows, k) * vars.pSag ** k * (1 - vars.pSag) ** (rows - k))
    const maxP = Math.max(...probs)
    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 2.5
    ctx.setLineDash([5, 4])
    ctx.beginPath()
    probs.forEach((pr, i) => {
      const x = startX + i * pegStepX
      const y = baseY - (pr / maxP) * histH
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = '#f4f4f5'
    ctx.font = '700 12px "JetBrains Mono", monospace'
    ctx.fillText(`Toplam Top: ${total} · Sarı eğri: Teorik Binom (p=${vars.pSag})`, 20, 22)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Galton tahtası olasılık simülasyonu" />
    </div>
  )
}

export default function LabOlasilik({ nodeId = null, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ satir: 6, pSag: 0.5 })
  const [bins, setBins] = useState(() => Array(7).fill(0))

  function drop(n) {
    setBins((prev) => {
      const next = prev.length === vars.satir + 1 ? [...prev] : Array(vars.satir + 1).fill(0)
      for (let i = 0; i < n; i++) {
        let right = 0
        for (let r = 0; r < vars.satir; r++) if (Math.random() < vars.pSag) right++
        next[right]++
      }
      return next
    })
  }

  const total = bins.reduce((a, b) => a + b, 0)

  return (
    <LabShell
      labId="lab_olasilik"
      nodeId={nodeId}
      reportEvents={Boolean(nodeId)}
      title="Olasılık & Galton Tahtası"
      subtitle="Matematik · Deneysel Olasılık, Binom ve Çan Eğrisi"
      intro="Çivi satırlarını ve sağa düşme olasılığını (p) ayarla; +25 top bırakarak deneysel dağılımın teorik binom eğrisine nasıl yaklaştığını gözlemle."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="+25 Top Bırak"
      allowRepeatRun
      onRun={(v) => drop(v?.batch ?? 25)}
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {({ run }) => (
        <div className="lab-stage-wrap">
          <GaltonCanvas vars={vars} bins={bins} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Bırakılan Top</small>
                <strong>{total}</strong>
              </div>
              <div className="telemetry-box">
                <small>Sağ Olasılık p</small>
                <strong style={{ color: '#fde68a' }}>{Math.round(vars.pSag * 100)}%</strong>
              </div>
            </div>

            <div className="toolbar" style={{ gap: 8 }}>
              <button className="primary" onClick={() => run({ ...vars, batch: 25 })}>+25 Top</button>
              <button className="ghost" onClick={() => run({ ...vars, batch: 100 })}>+100 Top</button>
              <button className="ghost" onClick={() => setBins(Array(vars.satir + 1).fill(0))}>Sıfırla</button>
            </div>

            <div className="control-group">
              <label><span>Çivi Satırı</span><span className="mono">{vars.satir}</span></label>
              <input
                type="range"
                min="4"
                max="8"
                step="1"
                value={vars.satir}
                onChange={(e) => {
                  const s = Number(e.target.value)
                  setVars((v) => ({ ...v, satir: s }))
                  setBins(Array(s + 1).fill(0))
                }}
              />
            </div>

            <div className="control-group">
              <label><span>Sağa Düşme Olasılığı (p)</span><span className="mono">{vars.pSag}</span></label>
              <input
                type="range"
                min="0.2"
                max="0.8"
                step="0.1"
                value={vars.pSag}
                onChange={(e) => {
                  setVars((v) => ({ ...v, pSag: Number(e.target.value) }))
                  setBins(Array(vars.satir + 1).fill(0))
                }}
              />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
