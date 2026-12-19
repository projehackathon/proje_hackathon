// lab_deprem: Deprem, Sismik Dalgalar (P/S) & Zemin Etkisi (Coğrafya s09–s10, Sosyal s04–s05 & Fen s03).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_dalga',
    kavram: 'dalga',
    soru: 'Deprem anında yeryüzüne İLK ulaşan sismik dalga türü hangisidir?',
    secenekler: { a: 'P (birincil / sıkışma) dalgası', b: 'S (ikincil / kesme) dalgası', c: 'Yüzey dalgaları' },
    dogru: 'a',
  },
  {
    id: 'p_zemin',
    kavram: 'zemin',
    soru: 'Aynı büyüklükteki bir depremde gevşek alüvyon zemin ile sağlam kayalık zemin nasıl karşılaştırılır?',
    secenekler: {
      a: 'Gevşek alüvyon zemin dalgaları büyüterek sarsıntıyı artırır',
      b: 'Kayalık zemin her zaman daha fazla sarsılır',
      c: 'Zemin türü hiçbir şeyi etkilemez',
    },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_dalga',
    kavram: 'dalga',
    soru: 'Sismograf kaydında küçük öncü titreşimden (P) hemen sonra gelen büyük genlikli dalga hangisidir?',
    secenekler: { a: 'Daha yıkıcı olan S dalgası', b: 'Ses dalgası', c: 'Işık dalgası' },
    dogru: 'a',
  },
  {
    id: 'e_zemin',
    kavram: 'zemin',
    soru: 'Deprem izolatörleri binalarda sismik etkiyi nasıl azaltır?',
    secenekler: { a: 'Zemin hareketini sönümleyerek binanın salınımını düşürür', b: 'Binayı daha ağır yapar', c: 'Fay hattını kapatır' },
    dogru: 'a',
  },
]

function QuakeCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W) => {
    const { buyukluk, zemin, bina } = vars
    const soilFactor = zemin === 'aluvyon' ? 1.65 : 0.72
    const isoFactor = bina === 'izolator' ? 0.34 : 1.0
    const amp = Math.pow(1.45, buyukluk - 4.5) * soilFactor * 5.2
    const sway = Math.sin(t * 9.5) * amp * isoFactor
    const groundY = 178
    const focusX = 240
    const focusY = 266

    // Gökyüzü
    ctx.fillStyle = '#1d1e22'
    ctx.fillRect(0, 0, W, groundY)

    // Zemin katmanı
    ctx.fillStyle = zemin === 'aluvyon' ? '#4b3b2b' : '#33363c'
    ctx.fillRect(0, groundY, W, 108)
    ctx.fillStyle = zemin === 'aluvyon' ? '#d97706' : '#94a3b8'
    ctx.fillRect(0, groundY - 3, W, 4)

    // Fay hattı çizgisi
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.75)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(focusX - 85, groundY + 106)
    ctx.lineTo(focusX + 45, groundY + 2)
    ctx.stroke()

    // P ve S dalga halkaları (yer altı odak noktasından)
    for (let i = 0; i < 3; i++) {
      const rp = ((t * 92 + i * 75) % 240)
      ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - rp / 240) * 0.7})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(focusX, focusY, rp, Math.PI, Math.PI * 2)
      ctx.stroke()

      const rs = ((t * 54 + i * 75) % 220)
      ctx.strokeStyle = `rgba(251, 113, 133, ${(1 - rs / 220) * 0.75})`
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(focusX, focusY, rs, Math.PI, Math.PI * 2)
      ctx.stroke()
    }

    // Odak noktası (hiposantr)
    ctx.fillStyle = '#fb7185'
    ctx.beginPath()
    ctx.arc(focusX, focusY, 7, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fecdd3'
    ctx.font = '700 11px "JetBrains Mono", monospace'
    ctx.fillText('Odak (P: hızlı, S: yıkıcı)', focusX + 12, focusY + 4)

    // Bina çizimi
    const bx = 455
    const bw = 74
    const bh = 120
    const baseY = groundY - 3

    // Sismik izolatör pedleri
    if (bina === 'izolator') {
      ctx.fillStyle = '#34d399'
      ctx.fillRect(bx + 6, baseY - 10, 16, 10)
      ctx.fillRect(bx + bw - 22, baseY - 10, 16, 10)
    }

    ctx.save()
    ctx.beginPath()
    const bTopY = baseY - bh - (bina === 'izolator' ? 10 : 0)
    const bBotY = baseY - (bina === 'izolator' ? 10 : 0)
    ctx.moveTo(bx, bBotY)
    ctx.lineTo(bx + sway, bTopY)
    ctx.lineTo(bx + bw + sway, bTopY)
    ctx.lineTo(bx + bw, bBotY)
    ctx.closePath()
    ctx.fillStyle = bina === 'izolator' ? '#334155' : '#475569'
    ctx.fill()
    ctx.strokeStyle = bina === 'izolator' ? '#34d399' : amp > 18 ? '#fb7185' : '#cbd5e1'
    ctx.lineWidth = 2
    ctx.stroke()

    // Pencereler
    for (let r = 0; r < 4; r++) {
      const frac = (r + 0.5) / 4
      const offX = sway * frac
      const wy = bBotY - frac * bh - 6
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = 'rgba(253, 224, 71, 0.55)'
        ctx.fillRect(bx + 12 + c * 20 + offX, wy, 10, 14)
      }
    }
    ctx.restore()

    // Sismograf şeridi (en altta)
    const sy0 = 294
    const sh = 62
    ctx.fillStyle = '#111113'
    ctx.fillRect(14, sy0, W - 28, sh)
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.strokeRect(14, sy0, W - 28, sh)

    ctx.strokeStyle = '#34d399'
    ctx.lineWidth = 1.8
    ctx.beginPath()
    const midY = sy0 + sh / 2
    for (let x = 22; x < W - 22; x += 2) {
      const u = (x - 22) / (W - 44)
      const shift = u * 18 - t * 4
      const env = Math.sin(shift * 0.4) > 0.2 ? 1 : 0.2
      const val = Math.sin(shift * 9) * Math.min(25, amp * 0.95) * env
      if (x === 22) ctx.moveTo(x, midY + val)
      else ctx.lineTo(x, midY + val)
    }
    ctx.stroke()

    ctx.fillStyle = '#f3f3f4'
    ctx.font = '700 13px Inter, system-ui'
    ctx.fillText(`Mw ${buyukluk.toFixed(1)} · ${zemin === 'aluvyon' ? 'Alüvyon (Gevşek)' : 'Kayalık (Sağlam)'}`, 22, 28)
    ctx.fillStyle = '#a1a1aa'
    ctx.font = '600 10px "JetBrains Mono", monospace'
    ctx.fillText('SİSMOGRAF KAYDI', 22, sy0 + 14)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Deprem sismik dalga ve zemin etkisi simülasyonu" />
    </div>
  )
}

export default function LabDeprem({ nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ buyukluk: 6.2, zemin: 'aluvyon', bina: 'standart' })
  const risk =
    vars.buyukluk >= 6.8 && vars.zemin === 'aluvyon' && vars.bina === 'standart'
      ? 'Çok Yüksek'
      : vars.bina === 'izolator'
        ? 'Düşük (Korunmalı)'
        : vars.zemin === 'kayalik'
          ? 'Orta / Düşük'
          : 'Yüksek'

  return (
    <LabShell
      labId="lab_deprem"
      nodeId={nodeId}
      reportEvents={reportEvents ?? Boolean(nodeId)}
      title="Deprem, Sismik Dalgalar & Zemin Etkisi"
      subtitle="Coğrafya (9–10), Sosyal (4–5) & Fen (3) · Fay, P/S Dalgaları ve Afet Direnci"
      intro="Deprem büyüklüğünü, zemin türünü (kayalık vs alüvyon) ve bina tasarımını (standart vs izolatörlü) değiştirerek sismograf genliğini ve bina salınımını karşılaştır."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Kaydı Al"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <QuakeCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Büyüklük</small>
                <strong style={{ color: '#fb7185' }}>Mw {vars.buyukluk.toFixed(1)}</strong>
              </div>
              <div className="telemetry-box">
                <small>Yapı Riski</small>
                <strong style={{ fontSize: '0.96em', color: vars.bina === 'izolator' ? '#34d399' : '#fbbf24' }}>{risk}</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Moment Büyüklüğü</span><span className="mono">Mw {vars.buyukluk.toFixed(1)}</span></label>
              <input
                type="range"
                min="4.0"
                max="7.5"
                step="0.5"
                value={vars.buyukluk}
                onChange={(e) => setVars((s) => ({ ...s, buyukluk: Number(e.target.value) }))}
              />
            </div>

            <div className="control-group">
              <label><span>Zemin Türü</span></label>
              <div className="toolbar" style={{ gap: 8 }}>
                <button
                  className={vars.zemin === 'kayalik' ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, zemin: 'kayalik' }))}
                >
                  Kayalık (Sağlam)
                </button>
                <button
                  className={vars.zemin === 'aluvyon' ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, zemin: 'aluvyon' }))}
                >
                  Alüvyon (Gevşek)
                </button>
              </div>
            </div>

            <div className="control-group">
              <label><span>Bina Tasarımı</span></label>
              <div className="toolbar" style={{ gap: 8 }}>
                <button
                  className={vars.bina === 'standart' ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, bina: 'standart' }))}
                >
                  Standart
                </button>
                <button
                  className={vars.bina === 'izolator' ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, bina: 'izolator' }))}
                >
                  Sismik İzolatörlü
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
