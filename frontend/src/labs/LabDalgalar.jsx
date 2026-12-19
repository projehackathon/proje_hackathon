// lab_dalgalar: Ses & Dalga Stüdyosu — Frekans, Genlik ve Dalga Boyu (λ = v / f). Fizik, Fen, Müzik.
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_freq',
    kavram: 'dalga_boyu',
    soru: 'Yayılma hızı sabitken bir dalganın frekansını artırırsan dalga boyu (λ) nasıl değişir?',
    secenekler: { a: 'Kısalır (dalgalar sıklaşır)', b: 'Uzar', c: 'Değişmez' },
    dogru: 'a',
  },
  {
    id: 'p_amp',
    kavram: 'genlik',
    soru: 'Ses dalgasının genliğini artırmak sesin hangi özelliğini doğrudan değiştirir?',
    secenekler: { a: 'Şiddetini / gürlüğünü (enerjisini)', b: 'Sadece yayılma hızını', c: 'Hiçbir özelliğini' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_lambda',
    kavram: 'dalga_boyu',
    soru: 'v = λ · f bağıntısına göre hız 12 m/s, frekans 4 Hz ise dalga boyu kaç metredir?',
    secenekler: { a: '3 m', b: '48 m', c: '8 m' },
    dogru: 'a',
  },
  {
    id: 'e_ses',
    kavram: 'genlik',
    soru: 'Frekansı daha yüksek bir ses dalgası kulağımıza nasıl gelir?',
    secenekler: { a: 'Daha ince (tiz)', b: 'Daha kalın (pes)', c: 'Daha sessiz' },
    dogru: 'a',
  },
]

function WaveCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const midY = H / 2
    const lambdaPx = (vars.hiz / vars.frekans) * 42

    // Referans ekseni
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.moveTo(20, midY)
    ctx.lineTo(W - 20, midY)
    ctx.stroke()
    ctx.setLineDash([])

    // Parıltılı dalga eğrisi
    ctx.save()
    ctx.shadowColor = '#22d3ee'
    ctx.shadowBlur = 14
    ctx.strokeStyle = '#22d3ee'
    ctx.lineWidth = 3.5
    ctx.beginPath()
    for (let x = 24; x <= W - 24; x += 3) {
      const phase = ((x - 24) / lambdaPx) * Math.PI * 2 - t * vars.frekans * 2.2
      const y = midY - Math.sin(phase) * vars.genlik
      if (x === 24) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.restore()

    // Titreşen ortam parçacıkları (yalnızca dikey salınır)
    for (let x = 50; x <= W - 50; x += 48) {
      const phase = ((x - 24) / lambdaPx) * Math.PI * 2 - t * vars.frekans * 2.2
      const y = midY - Math.sin(phase) * vars.genlik
      ctx.fillStyle = '#fde68a'
      ctx.beginPath()
      ctx.arc(x, y, 4.5, 0, Math.PI * 2)
      ctx.fill()
    }

    // Dalga boyu (λ) ölçüm çizgisi
    const x1 = 90, x2 = Math.min(W - 40, x1 + lambdaPx)
    ctx.strokeStyle = '#34d399'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x1, 46)
    ctx.lineTo(x2, 46)
    ctx.moveTo(x1, 38)
    ctx.lineTo(x1, 54)
    ctx.moveTo(x2, 38)
    ctx.lineTo(x2, 54)
    ctx.stroke()
    ctx.fillStyle = '#6ee7b7'
    ctx.font = '700 13px "JetBrains Mono", monospace'
    ctx.fillText(`λ = ${(vars.hiz / vars.frekans).toFixed(2)} m`, (x1 + x2) / 2 - 40, 34)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={340} className="lab-canvas" aria-label="Dalga ve frekans simülasyonu" />
    </div>
  )
}

export default function LabDalgalar({ nodeId = null, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ frekans: 2, genlik: 55, hiz: 8 })
  const lambda = vars.hiz / vars.frekans
  const period = 1 / vars.frekans

  return (
    <LabShell
      labId="lab_dalgalar"
      nodeId={nodeId}
      reportEvents={Boolean(nodeId)}
      title="Ses & Dalga Stüdyosu"
      subtitle="Fizik, Fen & Müzik · Frekans, Genlik ve Dalga Boyu (λ = v / f)"
      intro="Frekansı, genliği ve yayılma hızını değiştirerek dalga boyunun nasıl kısalıp uzadığını ve ortam parçacıklarının salınımını izle."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Dalga Ölçümünü Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <WaveCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Dalga Boyu λ</small>
                <strong style={{ color: '#6ee7b7' }}>{lambda.toFixed(2)} m</strong>
              </div>
              <div className="telemetry-box">
                <small>Periyot T</small>
                <strong>{period.toFixed(2)} s</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Frekans (f)</span><span className="mono">{vars.frekans} Hz</span></label>
              <input type="range" min="1" max="6" step="0.5" value={vars.frekans} onChange={(e) => setVars((s) => ({ ...s, frekans: Number(e.target.value) }))} />
            </div>
            <div className="control-group">
              <label><span>Genlik (A)</span><span className="mono">{vars.genlik} br</span></label>
              <input type="range" min="15" max="95" step="10" value={vars.genlik} onChange={(e) => setVars((s) => ({ ...s, genlik: Number(e.target.value) }))} />
            </div>
            <div className="control-group">
              <label><span>Yayılma Hızı (v)</span><span className="mono">{vars.hiz} m/s</span></label>
              <input type="range" min="4" max="16" step="2" value={vars.hiz} onChange={(e) => setVars((s) => ({ ...s, hiz: Number(e.target.value) }))} />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
