// lab_kum: Kumda Batma (Astra koyu stüdyo yükseltmesi). Katı basıncı P = F / A.
import { useEffect, useRef, useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const FACES = {
  kucuk: { ad: 'Küçük Yüz', A: 0.01, w: 48, h: 146 },
  orta: { ad: 'Orta Yüz', A: 0.02, w: 94, h: 90 },
  buyuk: { ad: 'Büyük Yüz', A: 0.04, w: 184, h: 48 },
}
const P_MAX = 50 / FACES.kucuk.A

const PREDICTIONS = [
  {
    id: 'p_yuz',
    kavram: 'yuzey',
    soru: 'Tuğlanın en az batması için kuma hangi yüzünü koyarsın?',
    secenekler: { a: 'Küçük yüzünü', b: 'Orta yüzünü', c: 'Büyük yüzünü', d: 'Fark etmez, ağırlık aynı' },
    dogru: 'c',
  },
  {
    id: 'p_agirlik',
    kavram: 'kuvvet',
    soru: 'Tuğlanın üstüne ağırlık eklersen ne olur?',
    secenekler: { a: 'Daha çok batar', b: 'Daha az batar', c: 'Değişmez' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_kar',
    kavram: 'yuzey',
    soru: 'Kar ayakkabısı neden kara batmayı azaltır?',
    secenekler: { a: 'Yüzeyi büyütüp basıncı azalttığı için', b: 'Kişinin ağırlığını azalttığı için', c: 'Karı ısıttığı için' },
    dogru: 'a',
  },
  {
    id: 'e_yuzey',
    kavram: 'yuzey',
    soru: 'Kuvvet aynıyken yüzey küçülürse basınç ne olur?',
    secenekler: { a: 'Artar', b: 'Azalır', c: 'Değişmez' },
    dogru: 'a',
  },
  {
    id: 'e_kuvvet',
    kavram: 'kuvvet',
    soru: 'Yüzey aynıyken kuvvet artarsa basınç ne olur?',
    secenekler: { a: 'Azalır', b: 'Artar', c: 'Değişmez' },
    dogru: 'b',
  },
]

function SandCanvas({ vars, lastRun, showNumbers }) {
  const runAt = useRef(0)
  useEffect(() => {
    runAt.current = performance.now()
  }, [lastRun])
  const active = lastRun && Object.keys(vars).every((k) => vars[k] === lastRun[k])

  const ref = useCanvasAnim((ctx, _t, W, H) => {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)'
    ctx.lineWidth = 1
    for (let gx = 0; gx < W; gx += 32) {
      ctx.beginPath()
      ctx.moveTo(gx, 0)
      ctx.lineTo(gx, H)
      ctx.stroke()
    }

    const face = FACES[vars.yuz]
    const P = vars.agirlik / face.A
    const sandTop = 228
    const depth = 94 * (P / P_MAX)
    const k = active ? Math.min(1, (performance.now() - runAt.current) / 850) : 0
    const ease = 1 - (1 - k) * (1 - k)
    const cx = 240
    const sink = active ? depth * ease : 0
    const fall = active ? (1 - Math.min(1, k * 2)) * 56 : 44

    // Kum yatağı
    const sandGrad = ctx.createLinearGradient(0, sandTop, 0, H)
    sandGrad.addColorStop(0, '#b48a4e')
    sandGrad.addColorStop(1, '#452c14')
    ctx.fillStyle = sandGrad
    ctx.fillRect(0, sandTop, W, H - sandTop)

    // Kum dokusu
    ctx.fillStyle = 'rgba(254, 243, 199, 0.25)'
    for (let i = 0; i < W; i += 14) ctx.fillRect(i, sandTop + 10 + ((i * 11) % 52), 2.5, 2.5)

    // Batma çukuru + kenar tümseği
    if (sink > 0) {
      ctx.fillStyle = '#3b2410'
      ctx.fillRect(cx - face.w / 2 - 4, sandTop, face.w + 8, sink + 2)
      // Sıçrayan kum tanecikleri
      if (k > 0.35 && k < 0.98) {
        const sp = (k - 0.35) / 0.63
        ctx.fillStyle = '#fcd34d'
        for (let p = -3; p <= 3; p++) {
          if (p === 0) continue
          const sx = cx + Math.sign(p) * (face.w / 2 + sp * 28 * Math.abs(p) * 0.45)
          const sy = sandTop - Math.sin(sp * Math.PI) * 26
          ctx.beginPath()
          ctx.arc(sx, sy, 2.5, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    // Tuğla bloğu
    const by = sandTop - face.h + sink - fall
    const brickGrad = ctx.createLinearGradient(cx - face.w / 2, by, cx + face.w / 2, by + face.h)
    brickGrad.addColorStop(0, '#f97316')
    brickGrad.addColorStop(1, '#9a3412')
    ctx.fillStyle = brickGrad
    ctx.fillRect(cx - face.w / 2, by, face.w, face.h)
    ctx.strokeStyle = '#fdba74'
    ctx.lineWidth = 2
    ctx.strokeRect(cx - face.w / 2, by, face.w, face.h)

    // Kuvvet vektörü oku
    ctx.strokeStyle = '#38bdf8'
    ctx.fillStyle = '#38bdf8'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx, by - 40)
    ctx.lineTo(cx, by - 8)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx - 6, by - 14)
    ctx.lineTo(cx + 6, by - 14)
    ctx.lineTo(cx, by - 4)
    ctx.closePath()
    ctx.fill()
    ctx.font = '700 13px "JetBrains Mono", monospace'
    ctx.fillText(`F = ${vars.agirlik} N`, cx + 12, by - 20)

    if (active && k >= 1) {
      ctx.fillStyle = '#fde68a'
      ctx.font = '700 13px "JetBrains Mono", monospace'
      ctx.fillText(showNumbers ? `Batma: ${depth.toFixed(0)} mm` : 'Batma', cx + face.w / 2 + 14, sandTop + sink / 2 + 4)
    }

    // Sağda termal basınç çubuğu
    const bx = W - 116
    ctx.fillStyle = '#94a3b8'
    ctx.font = '600 11px Inter, system-ui'
    ctx.fillText('BASINÇ (F/A)', bx - 16, 32)
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)'
    ctx.fillRect(bx, 48, 36, 165)
    const bh = 165 * (P / P_MAX)
    const barGrad = ctx.createLinearGradient(bx, 213, bx, 48)
    barGrad.addColorStop(0, '#10b981')
    barGrad.addColorStop(0.55, '#f59e0b')
    barGrad.addColorStop(1, '#ef4444')
    ctx.fillStyle = barGrad
    ctx.fillRect(bx, 213 - bh, 36, bh)
    if (showNumbers) {
      ctx.fillStyle = '#f8fafc'
      ctx.font = '700 12px "JetBrains Mono", monospace'
      ctx.fillText(`${Math.round(P)} Pa`, bx - 6, 232)
    }
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={350} className="lab-canvas" aria-label="Kumda batma simülasyonu" />
    </div>
  )
}

export default function LabKum({ nodeId = 's08.fen.u03.k03', reportEvents = true, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ agirlik: 30, yuz: 'orta' })
  const [showNumbers, setShowNumbers] = useState(true)
  const face = FACES[vars.yuz]
  const P = Math.round(vars.agirlik / face.A)

  return (
    <LabShell
      labId="lab_kum"
      nodeId={nodeId}
      reportEvents={reportEvents}
      title="Kumda Batma"
      subtitle="Fizik & Fen · Katı Basıncı (P = F / A)"
      intro="Aynı tuğlayı farklı yüzleri üstünde kuma bırakıyoruz. Yüzey alanı ve ağırlık değiştiğinde batma derinliği nasıl etkilenir?"
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {({ lastRun }) => (
        <div className="lab-stage-wrap">
          <SandCanvas vars={vars} lastRun={lastRun} showNumbers={showNumbers} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Basınç</small>
                <strong>{P} Pa</strong>
              </div>
              <div className="telemetry-box">
                <small>Kuvvet</small>
                <strong>{vars.agirlik} N</strong>
              </div>
              <div className="telemetry-box">
                <small>Alan</small>
                <strong>{face.A} m²</strong>
              </div>
            </div>

            <div className="control-group">
              <label>
                <span>Ağırlık (F)</span>
                <span className="mono">{vars.agirlik} N</span>
              </label>
              <input
                type="range"
                min="10"
                max="50"
                step="10"
                value={vars.agirlik}
                onChange={(e) => setVars((s) => ({ ...s, agirlik: Number(e.target.value) }))}
              />
            </div>

            <div className="control-group">
              <label><span>Kuma Değen Yüz (A)</span></label>
              <div className="seg" role="group" aria-label="Tuğla yüzü">
                {Object.entries(FACES).map(([k, f]) => (
                  <button key={k} className={vars.yuz === k ? 'active' : ''} onClick={() => setVars((s) => ({ ...s, yuz: k }))}>
                    {f.ad}
                  </button>
                ))}
              </div>
            </div>

            <label className="small muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={showNumbers} onChange={(e) => setShowNumbers(e.target.checked)} />
              Sayısal değerleri göster
            </label>
          </div>
        </div>
      )}
    </LabShell>
  )
}
