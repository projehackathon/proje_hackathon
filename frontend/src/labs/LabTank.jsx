// lab_tank: Delikli Su Tankı (Astra koyu stüdyo yükseltmesi). P = d·g·h, kap şekli basıncı DEĞİŞTİRMEZ.
import { useEffect, useRef, useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const G = 9.8
const LIQUIDS = {
  zeytinyagi: { ad: 'Zeytinyağı', d: 920, color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.45)' },
  su: { ad: 'Su', d: 1000, color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.5)' },
  tuzlu: { ad: 'Tuzlu Su', d: 1200, color: '#6366f1', glow: 'rgba(99, 102, 241, 0.55)' },
}
const DEPTHS = [0.5, 1.0, 1.5]
const LIQUID_H = 2.0
const SHAPES = { dar: { ad: 'Dar Kap', w: 88 }, genis: { ad: 'Geniş Kap', w: 220 } }
const P_MAX = LIQUIDS.tuzlu.d * G * DEPTHS[2]
const pressure = (liquid, hole) => LIQUIDS[liquid].d * G * DEPTHS[hole - 1]

const PREDICTIONS = [
  {
    id: 'p_derinlik',
    kavram: 'derinlik',
    soru: 'Derindeki delikten çıkan sıvı, sığdaki delikten çıkana göre…',
    secenekler: { a: 'Daha uzağa fışkırır', b: 'Daha yakına fışkırır', c: 'Aynı uzaklığa fışkırır' },
    dogru: 'a',
  },
  {
    id: 'p_kap',
    kavram: 'kap',
    soru: 'Aynı derinlikteki delikten sıvı hangi kapta daha uzağa fışkırır?',
    secenekler: { a: 'Geniş kapta (daha çok sıvı var)', b: 'Dar kapta', c: 'İkisinde de aynı' },
    dogru: 'c',
  },
]

const EXPLAINS = [
  {
    id: 'e_baraj',
    kavram: 'derinlik',
    soru: 'Barajların alt kısmı neden daha kalındır?',
    secenekler: {
      a: 'Derinlik arttıkça sıvı basıncı arttığı için',
      b: 'Altta su daha soğuk olduğu için',
      c: 'Üstte basınç daha büyük olduğu için',
    },
    dogru: 'a',
  },
  {
    id: 'e_kap',
    kavram: 'kap',
    soru: 'Geniş kapta, aynı derinlikte basınç daha mı fazladır?',
    secenekler: {
      a: 'Evet, geniş kapta daha çok sıvı var',
      b: 'Hayır, basınç yalnızca derinliğe ve sıvının yoğunluğuna bağlıdır',
      c: 'Dar kapta daha fazladır',
    },
    dogru: 'b',
  },
  {
    id: 'e_yogunluk',
    kavram: 'yogunluk',
    soru: 'Aynı derinlikte hangisi daha büyük basınç yapar?',
    secenekler: { a: 'Tuzlu su', b: 'Zeytinyağı', c: 'İkisi aynı' },
    dogru: 'a',
  },
]

function TankCanvas({ vars, lastRun, showNumbers }) {
  const runAt = useRef(0)
  useEffect(() => {
    runAt.current = performance.now()
  }, [lastRun])
  const active = lastRun && Object.keys(vars).every((k) => vars[k] === lastRun[k])

  const ref = useCanvasAnim((ctx, t, W, H) => {
    // İnce laboratuvar ızgarası
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)'
    ctx.lineWidth = 1
    for (let gx = 0; gx < W; gx += 32) {
      ctx.beginPath()
      ctx.moveTo(gx, 0)
      ctx.lineTo(gx, H)
      ctx.stroke()
    }
    for (let gy = 0; gy < H; gy += 32) {
      ctx.beginPath()
      ctx.moveTo(0, gy)
      ctx.lineTo(W, gy)
      ctx.stroke()
    }

    const liq = LIQUIDS[vars.sivi]
    const tankW = SHAPES[vars.kap].w
    const x0 = 56, top = 58, bottom = 278, ground = 334
    const pxPerM = (bottom - top) / LIQUID_H
    const right = x0 + tankW

    // Zemin platformu
    const floorGrad = ctx.createLinearGradient(0, ground, 0, H)
    floorGrad.addColorStop(0, '#1e293b')
    floorGrad.addColorStop(1, '#090d16')
    ctx.fillStyle = floorGrad
    ctx.fillRect(0, ground, W, H - ground)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(0, ground)
    ctx.lineTo(W, ground)
    ctx.stroke()

    // Tank ayakları
    ctx.fillStyle = '#334155'
    ctx.fillRect(x0 + 12, bottom, 10, ground - bottom)
    ctx.fillRect(right - 22, bottom, 10, ground - bottom)

    // Sıvı dolumu + yüzey dalgalanması
    const liqGrad = ctx.createLinearGradient(x0, top, x0, bottom)
    liqGrad.addColorStop(0, liq.color)
    liqGrad.addColorStop(1, '#0f172a')
    ctx.save()
    ctx.globalAlpha = 0.72
    ctx.fillStyle = liqGrad
    ctx.beginPath()
    ctx.moveTo(x0, bottom)
    ctx.lineTo(x0, top)
    for (let wx = 0; wx <= tankW; wx += 10) {
      const wave = Math.sin(t * 2.4 + wx * 0.06) * 2.2
      ctx.lineTo(x0 + wx, top + wave)
    }
    ctx.lineTo(right, bottom)
    ctx.closePath()
    ctx.fill()
    ctx.restore()

    // Cam kap çerçevesi
    ctx.strokeStyle = '#94a3b8'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(x0, top - 24)
    ctx.lineTo(x0, bottom)
    ctx.lineTo(right, bottom)
    ctx.lineTo(right, top - 24)
    ctx.stroke()

    // Delikler + parlak parabolik akış + sıçrama parçacıkları
    DEPTHS.forEach((h, i) => {
      const hole = i + 1
      const hy = top + h * pxPerM
      const open = hole === vars.delik
      ctx.fillStyle = open ? liq.color : '#334155'
      ctx.beginPath()
      ctx.arc(right, hy, 5.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#cbd5e1'
      ctx.font = '600 12px Inter, system-ui'
      ctx.fillText(`D${hole}`, right - 26, hy + 4)

      if (!open || !active) return
      const P = pressure(vars.sivi, hole)
      const dx = 42 + 275 * (P / P_MAX)
      const grow = Math.min(1, (performance.now() - runAt.current) / 650)

      ctx.save()
      ctx.shadowColor = liq.color
      ctx.shadowBlur = 14
      ctx.strokeStyle = liq.color
      ctx.lineWidth = 5
      ctx.beginPath()
      for (let s = 0; s <= grow; s += 0.02) {
        const x = right + dx * s
        const y = hy + (ground - hy) * s * s
        if (s === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.restore()

      // Akış damlacıkları
      ctx.fillStyle = '#ffffff'
      for (let k = 0; k < 6; k++) {
        const s = ((t * 1.45 + k / 6) % 1) * grow
        ctx.beginPath()
        ctx.arc(right + dx * s, hy + (ground - hy) * s * s, 2.3, 0, Math.PI * 2)
        ctx.fill()
      }

      // Zemin sıçrama parçacıkları
      if (grow >= 1) {
        const hitX = right + dx
        for (let p = 0; p < 5; p++) {
          const ph = (t * 3 + p * 0.6) % 1
          const sx = hitX + Math.cos(p * 1.3 - 2.3) * ph * 22
          const sy = ground - Math.sin(ph * Math.PI) * 16
          ctx.fillStyle = liq.color
          ctx.globalAlpha = 1 - ph
          ctx.beginPath()
          ctx.arc(sx, sy, 2.4, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalAlpha = 1
        ctx.fillStyle = '#f8fafc'
        ctx.font = '700 13px "JetBrains Mono", monospace'
        ctx.fillText(showNumbers ? `${Math.round(dx)} br` : 'menzil', hitX - 24, ground - 14)
      }
    })

    // Sağda canlı basınç barları
    const bx = W - 142
    ctx.fillStyle = '#94a3b8'
    ctx.font = '600 11px Inter, system-ui'
    ctx.fillText('BASINÇ (P = d·g·h)', bx - 10, 32)
    DEPTHS.forEach((_, i) => {
      const P = pressure(vars.sivi, i + 1)
      const bh = 200 * (P / P_MAX)
      const x = bx + i * 42
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)'
      ctx.fillRect(x, 48, 26, 200)
      ctx.fillStyle = i + 1 === vars.delik ? liq.color : '#475569'
      ctx.fillRect(x, 248 - bh, 26, bh)
      ctx.fillStyle = '#cbd5e1'
      ctx.font = '600 11px "JetBrains Mono", monospace'
      ctx.fillText(`D${i + 1}`, x + 5, 266)
      if (showNumbers) ctx.fillText(`${(P / 1000).toFixed(1)}`, x - 1, 282)
    })
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Delikli su tankı simülasyonu" />
    </div>
  )
}

export default function LabTank({ nodeId = 's08.fen.u03.k06', reportEvents = true, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ delik: 1, sivi: 'su', kap: 'dar' })
  const [showNumbers, setShowNumbers] = useState(true)
  const set = (k) => (v) => setVars((s) => ({ ...s, [k]: v }))
  const curP = pressure(vars.sivi, vars.delik)

  return (
    <LabShell
      labId="lab_tank"
      nodeId={nodeId}
      reportEvents={reportEvents}
      title="Delikli Su Tankı"
      subtitle="Fizik & Fen · Sıvı Basıncı (P = d · g · h)"
      intro="Tankın yan yüzünde üç farklı derinlikte delik bulunuyor. Derinlik, sıvının yoğunluğu ve kabın genişliği fışkırma mesafesini nasıl etkiler?"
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
          <TankCanvas vars={vars} lastRun={lastRun} showNumbers={showNumbers} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Basınç</small>
                <strong>{(curP / 1000).toFixed(2)} kPa</strong>
              </div>
              <div className="telemetry-box">
                <small>Derinlik</small>
                <strong>{DEPTHS[vars.delik - 1]} m</strong>
              </div>
              <div className="telemetry-box">
                <small>Yoğunluk</small>
                <strong>{LIQUIDS[vars.sivi].d}</strong>
              </div>
            </div>

            <div className="control-group">
              <label>
                <span>Açık Delik (Derinlik)</span>
                <span className="mono">D{vars.delik} ({DEPTHS[vars.delik - 1]} m)</span>
              </label>
              <input type="range" min="1" max="3" step="1" value={vars.delik} onChange={(e) => set('delik')(Number(e.target.value))} />
            </div>

            <div className="control-group">
              <label><span>Sıvı Türü</span></label>
              <div className="seg" role="group" aria-label="Sıvı türü">
                {Object.entries(LIQUIDS).map(([k, l]) => (
                  <button key={k} className={vars.sivi === k ? 'active' : ''} onClick={() => set('sivi')(k)}>
                    {l.ad}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label><span>Kap Şekli</span></label>
              <div className="seg" role="group" aria-label="Kap şekli">
                {Object.entries(SHAPES).map(([k, s]) => (
                  <button key={k} className={vars.kap === k ? 'active' : ''} onClick={() => set('kap')(k)}>
                    {s.ad}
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
