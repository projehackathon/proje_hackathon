// lab_matematik: İnteraktif Fonksiyon & Geometri Grafik Laboratuvarı.
// Parabol (ax²+bx+c), Sinüs (a·sin(bx)+c) ve Doğrusal (ax+b) eğrileri, tepe/kök noktaları ve anlık teğet eğimi.
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_a',
    kavram: 'parabol',
    soru: 'f(x) = ax² + bx + c parabolünde "a" katsayısı negatif yapılırsa parabolün kolları ne yöne bakar?',
    secenekler: { a: 'Aşağı doğru açılır', b: 'Yukarı doğru açılır', c: 'Düz çizgi olur' },
    dogru: 'a',
  },
  {
    id: 'p_c',
    kavram: 'oteleme',
    soru: 'Sabit terim "c" artırıldığında fonksiyon grafiği nasıl hareket eder?',
    secenekler: { a: 'Yukarı doğru ötelenir', b: 'Sağa doğru ötelenir', c: 'Daralır' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_tepe',
    kavram: 'parabol',
    soru: 'Parabolün tepe noktasında (ekstremum) teğet doğrusunun eğimi f\'(x) kaç olur?',
    secenekler: { a: '0 (yatay teğet)', b: '1', c: 'Sonsuz' },
    dogru: 'a',
  },
  {
    id: 'e_oteleme',
    kavram: 'oteleme',
    soru: 'Grafiğin y-eksenini kestiği nokta (x = 0) hangi katsayıya eşittir?',
    secenekler: { a: 'c (sabit terim)', b: 'a (baş katsayı)', c: 'b' },
    dogru: 'a',
  },
]

function evalFn(v, x) {
  if (v.tur === 'parabol') return v.a * x * x + v.b * x + v.c
  if (v.tur === 'sinus') return v.a * Math.sin(v.b * x) + v.c
  return v.a * x + v.c
}

function evalDeriv(v, x) {
  if (v.tur === 'parabol') return 2 * v.a * x + v.b
  if (v.tur === 'sinus') return v.a * v.b * Math.cos(v.b * x)
  return v.a
}

function MathCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, _t, W, H) => {
    const cx = W / 2, cy = H / 2, scale = 36

    // Koordinat ızgarası
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)'
    ctx.lineWidth = 1
    for (let gx = -10; gx <= 10; gx++) {
      ctx.beginPath()
      ctx.moveTo(cx + gx * scale, 0)
      ctx.lineTo(cx + gx * scale, H)
      ctx.stroke()
    }
    for (let gy = -6; gy <= 6; gy++) {
      ctx.beginPath()
      ctx.moveTo(0, cy - gy * scale)
      ctx.lineTo(W, cy - gy * scale)
      ctx.stroke()
    }

    // X & Y eksenleri
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)'
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.moveTo(0, cy)
    ctx.lineTo(W, cy)
    ctx.moveTo(cx, 0)
    ctx.lineTo(cx, H)
    ctx.stroke()

    ctx.fillStyle = '#64748b'
    ctx.font = '600 11px "JetBrains Mono", monospace'
    for (let gx = -8; gx <= 8; gx += 2) {
      if (gx !== 0) ctx.fillText(String(gx), cx + gx * scale - 6, cy + 15)
    }

    // Parıltılı fonksiyon eğrisi
    ctx.save()
    ctx.shadowColor = '#38bdf8'
    ctx.shadowBlur = 14
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 3
    ctx.beginPath()
    let started = false
    for (let px = 0; px <= W; px += 2) {
      const x = (px - cx) / scale
      const y = evalFn(vars, x)
      const py = cy - y * scale
      if (py < -200 || py > H + 200) {
        started = false
        continue
      }
      if (!started) {
        ctx.moveTo(px, py)
        started = true
      } else ctx.lineTo(px, py)
    }
    ctx.stroke()
    ctx.restore()

    // Parabol tepe noktası
    if (vars.tur === 'parabol' && Math.abs(vars.a) > 0.05) {
      const vx = -vars.b / (2 * vars.a)
      const vy = evalFn(vars, vx)
      ctx.fillStyle = '#34d399'
      ctx.beginPath()
      ctx.arc(cx + vx * scale, cy - vy * scale, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#6ee7b7'
      ctx.font = '700 12px "JetBrains Mono", monospace'
      ctx.fillText(`Tepe (${vx.toFixed(1)}, ${vy.toFixed(1)})`, cx + vx * scale + 10, cy - vy * scale - 8)
    }

    // İnteraktif x noktası + teğet doğrusu
    const px = vars.probeX
    const py = evalFn(vars, px)
    const slope = evalDeriv(vars, px)
    const x1 = px - 2.2, y1 = py + slope * (x1 - px)
    const x2 = px + 2.2, y2 = py + slope * (x2 - px)
    ctx.strokeStyle = '#f472b6'
    ctx.lineWidth = 2
    ctx.setLineDash([6, 4])
    ctx.beginPath()
    ctx.moveTo(cx + x1 * scale, cy - y1 * scale)
    ctx.lineTo(cx + x2 * scale, cy - y2 * scale)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = '#f472b6'
    ctx.beginPath()
    ctx.arc(cx + px * scale, cy - py * scale, 6.5, 0, Math.PI * 2)
    ctx.fill()
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="İnteraktif fonksiyon grafiği" />
    </div>
  )
}

export default function LabMatematik({ nodeId = null, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ tur: 'parabol', a: 0.5, b: 0, c: -1, probeX: 1 })
  const fx = evalFn(vars, vars.probeX)
  const slope = evalDeriv(vars, vars.probeX)
  const formula =
    vars.tur === 'parabol'
      ? `f(x) = ${vars.a}x² + ${vars.b}x + ${vars.c}`
      : vars.tur === 'sinus'
        ? `f(x) = ${vars.a}·sin(${vars.b}x) + ${vars.c}`
        : `f(x) = ${vars.a}x + ${vars.c}`

  return (
    <LabShell
      labId="lab_matematik"
      nodeId={nodeId}
      reportEvents={Boolean(nodeId)}
      title="Fonksiyon & Grafik Stüdyosu"
      subtitle="Matematik · Katsayılar, Öteleme ve Anlık Teğet Eğimi"
      intro="Katsayı kaydırıcılarını oynatarak eğrinin şeklini, tepe noktasını ve pembe teğet doğrusunun eğimini gerçek zamanlı keşfet."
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
          <MathCanvas vars={vars} />
          <div className="controls-deck">
            <div className="banner info mono" style={{ margin: 0, justifyContent: 'center' }}>{formula}</div>
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>f({vars.probeX})</small>
                <strong>{fx.toFixed(2)}</strong>
              </div>
              <div className="telemetry-box">
                <small>Eğim f&apos;(x)</small>
                <strong style={{ color: '#f472b6' }}>{slope.toFixed(2)}</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Fonksiyon Türü</span></label>
              <div className="seg">
                {[
                  ['parabol', 'Parabol'],
                  ['sinus', 'Sinüs'],
                  ['dogrusal', 'Doğrusal'],
                ].map(([k, lbl]) => (
                  <button key={k} className={vars.tur === k ? 'active' : ''} onClick={() => setVars((s) => ({ ...s, tur: k }))}>
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label><span>Katsayı a</span><span className="mono">{vars.a}</span></label>
              <input type="range" min="-2" max="2" step="0.25" value={vars.a} onChange={(e) => setVars((s) => ({ ...s, a: Number(e.target.value) }))} />
            </div>

            {vars.tur !== 'dogrusal' && (
              <div className="control-group">
                <label><span>Katsayı b</span><span className="mono">{vars.b}</span></label>
                <input type="range" min="-3" max="3" step="0.5" value={vars.b} onChange={(e) => setVars((s) => ({ ...s, b: Number(e.target.value) }))} />
              </div>
            )}

            <div className="control-group">
              <label><span>Sabit c (Dikey Öteleme)</span><span className="mono">{vars.c}</span></label>
              <input type="range" min="-3" max="3" step="0.5" value={vars.c} onChange={(e) => setVars((s) => ({ ...s, c: Number(e.target.value) }))} />
            </div>

            <div className="control-group">
              <label><span>Teğet Noktası x</span><span className="mono">{vars.probeX}</span></label>
              <input type="range" min="-4" max="4" step="0.5" value={vars.probeX} onChange={(e) => setVars((s) => ({ ...s, probeX: Number(e.target.value) }))} />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
