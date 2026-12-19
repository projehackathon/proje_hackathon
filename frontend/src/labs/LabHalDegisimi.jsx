// lab_hal: Isı, Sıcaklık ve Hâl Değişimi Grafiği (Katı → Sıvı → Gaz, 0°C ve 100°C platoları).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_plato',
    kavram: 'plato',
    soru: 'Saf buz erirken (0 °C’de) ısı vermeye devam edersen sıcaklık nasıl değişir?',
    secenekler: { a: 'Erime bitene kadar sabit (0 °C) kalır', b: 'Hızla 50 °C’ye fırlar', c: 'Düşer' },
    dogru: 'a',
  },
  {
    id: 'p_tanecik',
    kavram: 'tanecik',
    soru: 'Madde katı hâlden gaz hâline geçerken taneciklerin hareket hızı ve aralarındaki boşluk nasıl değişir?',
    secenekler: { a: 'İkisi de artar', b: 'İkisi de azalır', c: 'Değişmez' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_plato',
    kavram: 'plato',
    soru: 'Hâl değişimi sırasında verilen ısı sıcaklığı artırmıyorsa nereye harcanır?',
    secenekler: { a: 'Tanecikler arasındaki bağları koparmaya (hâl değiştirmeye)', b: 'Yok olur', c: 'Kabın ağırlığını artırmaya' },
    dogru: 'a',
  },
  {
    id: 'e_kaynama',
    kavram: 'tanecik',
    soru: 'Sıcaklık–Isı grafiğindeki iki yatay (düz) çizgi neyi gösterir?',
    secenekler: { a: 'Erime (0 °C) ve kaynama (100 °C) hâl değişimlerini', b: 'Isıtıcının bozulduğunu', c: 'Maddenin soğuduğunu' },
    dogru: 'a',
  },
]

/** Verilen ısı birimine (0..100) göre suyun sıcaklığı (°C) ve hâli. */
function stateAtHeat(q) {
  if (q < 15) return { temp: -20 + (q / 15) * 20, phase: 'Katı (Buz)', color: '#38bdf8', textColor: '#25567B' }
  if (q < 35) return { temp: 0, phase: 'Katı + Sıvı (Erime)', color: '#7dd3fc', textColor: '#1F5F5B' }
  if (q < 65) return { temp: ((q - 35) / 30) * 100, phase: 'Sıvı (Su)', color: '#34d399', textColor: '#15803D' }
  if (q < 85) return { temp: 100, phase: 'Sıvı + Gaz (Kaynama)', color: '#fbbf24', textColor: '#B45309' }
  return { temp: 100 + ((q - 85) / 15) * 30, phase: 'Gaz (Su Buharı)', color: '#fb7185', textColor: '#991B1B' }
}

function PhaseCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const st = stateAtHeat(vars.isi)

    // Sol kutu: molekül simülasyonu
    const bx = 24, by = 42, bw = 248, bh = 278
    ctx.fillStyle = '#1b1b1e'
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'
    ctx.lineWidth = 2
    ctx.fillRect(bx, by, bw, bh)
    ctx.strokeRect(bx, by, bw, bh)
    ctx.fillStyle = '#d4d4d8'
    ctx.font = '700 12px Inter, system-ui'
    ctx.fillText(`Molekül Hareketi · ${st.phase}`, bx, 28)

    const count = 24
    for (let i = 0; i < count; i++) {
      let mx, my
      if (vars.isi < 25) {
        // Düzenli kristal örgü + küçük titreşim
        const col = i % 6, row = Math.floor(i / 6)
        const jit = 1.5 + (vars.isi / 25) * 4
        mx = bx + 44 + col * 32 + Math.sin(t * 14 + i * 2) * jit
        my = by + 135 + row * 30 + Math.cos(t * 13 + i * 3) * jit
      } else if (vars.isi < 75) {
        // Akışkan sıvı — tabana yakın dolaşım
        mx = bx + 26 + ((i * 41 + Math.sin(t * 2.2 + i) * 36 + 220) % (bw - 52))
        my = by + 130 + ((i * 23 + Math.cos(t * 2.5 + i * 1.4) * 28 + 140) % (bh - 150))
      } else {
        // Gaz — tüm hacme hızlı yayılım
        mx = bx + 20 + ((i * 61 + t * (70 + (i % 5) * 18) * (i % 2 ? 1 : -1) + 4000) % (bw - 40))
        my = by + 20 + ((i * 43 + t * (62 + (i % 4) * 22) * (i % 3 ? 1 : -1) + 4000) % (bh - 40))
      }
      ctx.fillStyle = st.color
      ctx.beginPath()
      ctx.arc(mx, my, 7, 0, Math.PI * 2)
      ctx.fill()
    }

    // Sağ kutu: Sıcaklık–Isı Grafiği
    const gx = 316, gy = 42, gw = W - gx - 24, gh = 278
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.moveTo(gx, gy)
    ctx.lineTo(gx, gy + gh)
    ctx.lineTo(gx + gw, gy + gh)
    ctx.stroke()

    const mapX = (q) => gx + (q / 100) * gw
    const mapY = (temp) => gy + gh - ((temp + 30) / 170) * gh

    // 0°C ve 100°C kılavuz çizgileri
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'
    ctx.setLineDash([4, 4])
    ;[0, 100].forEach((c) => {
      const y = mapY(c)
      ctx.beginPath()
      ctx.moveTo(gx, y)
      ctx.lineTo(gx + gw, y)
      ctx.stroke()
      ctx.fillStyle = '#a1a1aa'
      ctx.font = '600 11px "JetBrains Mono", monospace'
      ctx.fillText(`${c}°C`, gx - 34, y + 4)
    })
    ctx.setLineDash([])

    // Grafik eğrisi (vars.isi'ye kadar parlak)
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let q = 0; q <= 100; q += 1) {
      const px = mapX(q), py = mapY(stateAtHeat(q).temp)
      if (q === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()

    ctx.save()
    ctx.shadowColor = st.color
    ctx.shadowBlur = 12
    ctx.strokeStyle = st.color
    ctx.lineWidth = 3.5
    ctx.beginPath()
    for (let q = 0; q <= vars.isi; q += 1) {
      const px = mapX(q), py = mapY(stateAtHeat(q).temp)
      if (q === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
    ctx.restore()

    // Mevcut nokta
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(mapX(vars.isi), mapY(st.temp), 6, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#d4d4d8'
    ctx.font = '700 12px Inter, system-ui'
    ctx.fillText('Sıcaklık – Verilen Isı Grafiği', gx, 28)
    ctx.fillStyle = '#a1a1aa'
    ctx.fillText('Verilen Isı (Q) →', gx + gw - 105, H - 10)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={350} className="lab-canvas" aria-label="Hâl değişimi ve sıcaklık grafiği" />
    </div>
  )
}

export default function LabHalDegisimi({ nodeId = null, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ isi: 10 })
  const st = stateAtHeat(vars.isi)

  return (
    <LabShell
      labId="lab_hal"
      nodeId={nodeId}
      reportEvents={Boolean(nodeId)}
      title="Isı, Sıcaklık & Hâl Değişimi"
      subtitle="Fen, Kimya & Fizik · Molekül Hareketi ve Erime/Kaynama Platoları"
      intro="Buz parçasına ısı verdikçe moleküllerin düzenini ve sıcaklık–ısı grafiğindeki 0 °C (erime) ile 100 °C (kaynama) sabit sıcaklık platolarını keşfet."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Isı Durumunu Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <PhaseCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Sıcaklık</small>
                <strong style={{ color: st.textColor }}>{st.temp.toFixed(0)} °C</strong>
              </div>
              <div className="telemetry-box">
                <small>Fiziksel Hâl</small>
                <strong style={{ fontSize: '0.92em' }}>{st.phase}</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Verilen Isı (Q)</span><span className="mono">{vars.isi} kJ</span></label>
              <input type="range" min="0" max="100" step="5" value={vars.isi} onChange={(e) => setVars((s) => ({ ...s, isi: Number(e.target.value) }))} />
            </div>

            <div className="toolbar" style={{ gap: 6 }}>
              {[
                [5, 'Buz (-13°C)'],
                [25, 'Erime (0°C)'],
                [50, 'Sıvı (50°C)'],
                [75, 'Kaynama (100°C)'],
                [95, 'Buhar'],
              ].map(([q, lbl]) => (
                <button key={q} className="ghost" style={{ padding: '6px 10px', fontSize: '0.82em' }} onClick={() => setVars({ isi: q })}>
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
