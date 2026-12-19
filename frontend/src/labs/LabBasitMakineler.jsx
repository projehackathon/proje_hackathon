// lab_makineler: Basit Makineler — Kaldıraç Dengesi, Kuvvet Kazancı (F_kuvvet · L_k = F_yük · L_y).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_kol',
    kavram: 'kazanc',
    soru: 'Kaldıraçta kuvvet kolu yük kolundan 2 kat uzunsa, yükü dengelemek için gereken kuvvet nasıl değişir?',
    secenekler: { a: 'Yarıya düşer (2 kat kuvvet kazancı)', b: '2 katına çıkar', c: 'Değişmez' },
    dogru: 'a',
  },
  {
    id: 'p_is',
    kavram: 'is',
    soru: 'Kuvvetten kazanç sağlayan bir kaldıraç, yapılan mekanik işten de kazanç sağlar mı?',
    secenekler: { a: 'Hayır, yoldan aynı oranda kayıp olur; işten kazanç yoktur', b: 'Evet, işi yarıya indirir', c: 'Yükü yok eder' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_denge',
    kavram: 'kazanc',
    soru: '40 N’luk bir yük destekten 1 m uzaktaysa, destekten 4 m uzaktan kaç N kuvvetle dengelenir?',
    secenekler: { a: '10 N', b: '40 N', c: '160 N' },
    dogru: 'a',
  },
  {
    id: 'e_is',
    kavram: 'is',
    soru: 'Basit makineler hakkında hangisi her zaman doğrudur?',
    secenekler: {
      a: 'Kuvvetten kazanç oranında yoldan kayıp olur; iş kolaylığı sağlar',
      b: 'Enerjiyi yoktan var eder',
      c: 'Her zaman yoldan kazanç sağlar',
    },
    dogru: 'a',
  },
]

function LeverCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W) => {
    const reqF = (vars.yuk * vars.yukKolu) / vars.kuvvetKolu
    const diff = vars.kuvvet - reqF
    const targetTilt = Math.max(-0.24, Math.min(0.24, diff * 0.008))
    const wobble = Math.abs(diff) < 1.5 ? Math.sin(t * 2.5) * 0.008 : 0
    const tilt = targetTilt + wobble

    const fx = W / 2, fy = 235
    const pxPerM = 58

    // Zemin
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(40, fy + 58)
    ctx.lineTo(W - 40, fy + 58)
    ctx.stroke()

    // Destek üçgeni
    ctx.fillStyle = '#38bdf8'
    ctx.beginPath()
    ctx.moveTo(fx, fy)
    ctx.lineTo(fx - 26, fy + 58)
    ctx.lineTo(fx + 26, fy + 58)
    ctx.closePath()
    ctx.fill()

    // Kaldıraç çubuğu
    ctx.save()
    ctx.translate(fx, fy)
    ctx.rotate(tilt)

    ctx.fillStyle = '#a1a1aa'
    ctx.fillRect(-250, -7, 500, 14)
    ctx.fillStyle = '#f4f4f5'
    for (let m = -4; m <= 4; m++) {
      ctx.fillRect(m * pxPerM - 1, -11, 2, 22)
    }

    // Yük (sol tarafta)
    const lx = -vars.yukKolu * pxPerM
    const boxSize = 26 + vars.yuk * 0.42
    ctx.fillStyle = '#f97316'
    ctx.fillRect(lx - boxSize / 2, -7 - boxSize, boxSize, boxSize)
    ctx.strokeStyle = '#fdba74'
    ctx.lineWidth = 2
    ctx.strokeRect(lx - boxSize / 2, -7 - boxSize, boxSize, boxSize)
    ctx.fillStyle = '#ffffff'
    ctx.font = '700 12px "JetBrains Mono", monospace'
    ctx.fillText(`${vars.yuk}N`, lx - 14, -12 - boxSize / 2 + 4)

    // Uygulanan kuvvet oku (sağ tarafta aşağı)
    const rx = vars.kuvvetKolu * pxPerM
    ctx.strokeStyle = '#34d399'
    ctx.fillStyle = '#34d399'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(rx, -70)
    ctx.lineTo(rx, -12)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(rx - 7, -18)
    ctx.lineTo(rx + 7, -18)
    ctx.lineTo(rx, -6)
    ctx.closePath()
    ctx.fill()
    ctx.font = '700 13px "JetBrains Mono", monospace'
    ctx.fillText(`F=${vars.kuvvet}N`, rx - 24, -78)
    ctx.restore()

    // Denge durumu şeridi
    const balanced = Math.abs(diff) < 1.5
    ctx.fillStyle = balanced ? '#6ee7b7' : '#fde68a'
    ctx.font = '700 14px Inter, system-ui'
    ctx.fillText(
      balanced ? 'DENGE SAĞLANDI! (F × Kuvvet Kolu = Yük × Yük Kolu)' : `Denge için gereken kuvvet: ${reqF.toFixed(1)} N`,
      24,
      34,
    )
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={350} className="lab-canvas" aria-label="Kaldıraç simülasyonu" />
    </div>
  )
}

export default function LabBasitMakineler({ nodeId = null, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ yuk: 40, yukKolu: 2, kuvvetKolu: 4, kuvvet: 20 })
  const ma = vars.kuvvetKolu / vars.yukKolu
  const reqF = (vars.yuk * vars.yukKolu) / vars.kuvvetKolu

  return (
    <LabShell
      labId="lab_makineler"
      nodeId={nodeId}
      reportEvents={Boolean(nodeId)}
      title="Basit Makineler (Kaldıraç)"
      subtitle="Fen Bilimleri & Fizik · Tork Dengesi ve Kuvvet Kazancı"
      intro="Yük ağırlığını, yük kolunu, kuvvet kolunu ve uyguladığın kuvveti değiştirerek kaldıracı dengeye getir ve kuvvet kazancını hesapla."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Dengeyi Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <LeverCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Kuvvet Kazancı</small>
                <strong style={{ color: '#15803D' }}>{ma.toFixed(2)}×</strong>
              </div>
              <div className="telemetry-box">
                <small>Gerekli Kuvvet</small>
                <strong>{reqF.toFixed(1)} N</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Yük (P)</span><span className="mono">{vars.yuk} N</span></label>
              <input type="range" min="10" max="80" step="10" value={vars.yuk} onChange={(e) => setVars((s) => ({ ...s, yuk: Number(e.target.value) }))} />
            </div>
            <div className="control-group">
              <label><span>Yük Kolu</span><span className="mono">{vars.yukKolu} m</span></label>
              <input type="range" min="1" max="4" step="1" value={vars.yukKolu} onChange={(e) => setVars((s) => ({ ...s, yukKolu: Number(e.target.value) }))} />
            </div>
            <div className="control-group">
              <label><span>Kuvvet Kolu</span><span className="mono">{vars.kuvvetKolu} m</span></label>
              <input type="range" min="1" max="4" step="1" value={vars.kuvvetKolu} onChange={(e) => setVars((s) => ({ ...s, kuvvetKolu: Number(e.target.value) }))} />
            </div>
            <div className="control-group">
              <label><span>Uygulanan Kuvvet (F)</span><span className="mono">{vars.kuvvet} N</span></label>
              <input type="range" min="5" max="80" step="5" value={vars.kuvvet} onChange={(e) => setVars((s) => ({ ...s, kuvvet: Number(e.target.value) }))} />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
