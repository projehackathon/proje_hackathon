// lab_tutulma: Güneş Sistemi, Ay Evreleri ve Tutulmalar (Fen s05–s07 & Coğrafya).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PRESETS = [
  { ad: 'Güneş Tutulması', aci: 0 },
  { ad: 'İlk Dördün', aci: 90 },
  { ad: 'Ay Tutulması', aci: 180 },
  { ad: 'Son Dördün', aci: 270 },
]

const PREDICTIONS = [
  {
    id: 'p_gunes_tut',
    kavram: 'hiza',
    soru: 'Güneş tutulmasının gerçekleşmesi için gök cisimlerinin sırası nasıl olmalıdır?',
    secenekler: { a: 'Güneş – Ay – Dünya', b: 'Güneş – Dünya – Ay', c: 'Ay – Güneş – Dünya' },
    dogru: 'a',
  },
  {
    id: 'p_egim',
    kavram: 'egim',
    soru: 'Ay her ay Dünya etrafında döndüğü hâlde neden her yeni ayda Güneş tutulması olmaz?',
    secenekler: {
      a: 'Ay’ın yörünge düzleminin Dünya’nınkine göre yaklaşık 5° eğik olması',
      b: 'Güneş’in her ay uzaklaşması',
      c: 'Ay’ın kendi ışığını yayması',
    },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_hiza',
    kavram: 'hiza',
    soru: 'Ay tutulması sırasında hangi evredeki Ay Dünya’nın gölge konisine girer?',
    secenekler: { a: 'Dolunay evresindeki Ay', b: 'Yeni Ay evresindeki Ay', c: 'Hilal evresindeki Ay' },
    dogru: 'a',
  },
  {
    id: 'e_egim',
    kavram: 'egim',
    soru: 'Yörünge eğimini 0° yaptığında tutulmalar ne sıklıkta gerçekleşir?',
    secenekler: { a: 'Her yeni ay ve her dolunayda', b: 'Yalnızca yılda bir kez', c: 'Hiç gerçekleşmez' },
    dogru: 'a',
  },
]

function phaseLabel(angle, egim) {
  const a = ((angle % 360) + 360) % 360
  if (a < 18 || a > 342) return egim === 0 ? 'Tam Güneş Tutulması' : 'Yeni Ay (Gölge Iskaladı)'
  if (a < 72) return 'Hilal'
  if (a <= 108) return 'İlk Dördün'
  if (a < 162) return 'Şişkin Ay'
  if (a <= 198) return egim === 0 ? 'Tam Ay Tutulması (Kızıl Ay)' : 'Dolunay (Gölge Iskaladı)'
  if (a < 252) return 'Şişkin Ay'
  if (a <= 288) return 'Son Dördün'
  return 'Hilal'
}

function EclipseCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const sunX = 78
    const sunY = H / 2 + 12
    const earthX = 340
    const earthY = H / 2 + 12
    const orbitR = 122
    const rad = (vars.aci * Math.PI) / 180
    // 0°: Güneş tarafında (solda)
    const moonX = earthX - Math.cos(rad) * orbitR
    const moonY = earthY - Math.sin(rad) * orbitR * 0.72 + (vars.egim === 5 ? Math.cos(rad) * 26 : 0)

    // Yıldızlar
    ctx.fillStyle = 'rgba(255,255,255,0.22)'
    for (let i = 0; i < 40; i++) {
      ctx.fillRect((i * 89 + 13) % W, (i * 59 + 21) % H, 1.6, 1.6)
    }

    // Güneş
    const sg = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 92)
    sg.addColorStop(0, '#fef08a')
    sg.addColorStop(0.45, 'rgba(251,191,36,0.5)')
    sg.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = sg
    ctx.beginPath()
    ctx.arc(sunX, sunY, 92, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#facc15'
    ctx.beginPath()
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2)
    ctx.fill()

    // Dünya gölge konisi (sağa doğru)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)'
    ctx.beginPath()
    ctx.moveTo(earthX, earthY - 26)
    ctx.lineTo(earthX + 190, earthY - 4)
    ctx.lineTo(earthX + 190, earthY + 4)
    ctx.lineTo(earthX, earthY + 26)
    ctx.closePath()
    ctx.fill()

    // Ay gölge konisi (eğer Ay Dünya'ya yakınsa)
    if (Math.cos(rad) > 0.75) {
      ctx.fillStyle = 'rgba(0,0,0,0.62)'
      ctx.beginPath()
      ctx.moveTo(moonX, moonY - 11)
      ctx.lineTo(moonX + 150, moonY - 2)
      ctx.lineTo(moonX + 150, moonY + 2)
      ctx.lineTo(moonX, moonY + 11)
      ctx.closePath()
      ctx.fill()
    }

    // Yörünge elipsi
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.ellipse(earthX, earthY, orbitR, orbitR * 0.72, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])

    // Dünya
    const eg = ctx.createLinearGradient(earthX - 28, earthY, earthX + 28, earthY)
    eg.addColorStop(0, '#38bdf8')
    eg.addColorStop(0.55, '#0369a1')
    eg.addColorStop(0.6, '#1e293b')
    eg.addColorStop(1, '#0f172a')
    ctx.fillStyle = eg
    ctx.beginPath()
    ctx.arc(earthX, earthY, 26, 0, Math.PI * 2)
    ctx.fill()

    // Ay (tutulma sırasında kızıl ton)
    const isLunarEclipse = Math.abs(vars.aci - 180) <= 18 && vars.egim === 0
    ctx.fillStyle = isLunarEclipse ? '#b91c1c' : '#d4d4d8'
    ctx.beginPath()
    ctx.arc(moonX, moonY, 11, 0, Math.PI * 2)
    ctx.fill()

    // Sağ üst: Dünya'dan Görünüm Vizörü
    const vx = 595
    const vy = 96
    const vr = 54
    ctx.fillStyle = '#111113'
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(vx - 72, vy - 78, 144, 156, 12)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#a1a1aa'
    ctx.font = '700 10px Inter, system-ui'
    ctx.fillText('DÜNYA’DAN GÖRÜNÜM', vx - 56, vy - 56)

    const isSolarEclipse = (vars.aci <= 18 || vars.aci >= 342) && vars.egim === 0
    if (isSolarEclipse) {
      const corona = ctx.createRadialGradient(vx, vy + 6, 18, vx, vy + 6, vr - 4)
      corona.addColorStop(0, '#fef08a')
      corona.addColorStop(0.55, 'rgba(251,191,36,0.45)')
      corona.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = corona
      ctx.beginPath()
      ctx.arc(vx, vy + 6, vr - 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#09090b'
      ctx.beginPath()
      ctx.arc(vx, vy + 6, 26 + Math.sin(t * 2) * 0.5, 0, Math.PI * 2)
      ctx.fill()
    } else {
      const moonColor = isLunarEclipse ? '#dc2626' : '#e4e4e7'
      ctx.fillStyle = '#27272a'
      ctx.beginPath()
      ctx.arc(vx, vy + 6, 32, 0, Math.PI * 2)
      ctx.fill()
      // Evre aydınlığı (yaklaşık)
      const illum = (1 - Math.cos(rad)) / 2
      ctx.save()
      ctx.beginPath()
      ctx.arc(vx, vy + 6, 32, 0, Math.PI * 2)
      ctx.clip()
      ctx.fillStyle = moonColor
      ctx.beginPath()
      if (vars.aci <= 180) {
        ctx.arc(vx + (1 - illum) * 52, vy + 6, 34 + illum * 12, 0, Math.PI * 2)
      } else {
        ctx.arc(vx - (1 - illum) * 52, vy + 6, 34 + illum * 12, 0, Math.PI * 2)
      }
      ctx.fill()
      ctx.restore()
    }

    const label = phaseLabel(vars.aci, vars.egim)
    ctx.fillStyle = '#f3f3f4'
    ctx.font = '700 13px Inter, system-ui'
    ctx.fillText(`Konum: ${vars.aci}° · Yörünge Eğimi: ${vars.egim}°`, 20, 28)
    ctx.fillStyle = label.includes('Tutulma') ? '#fde68a' : '#7dd3fc'
    ctx.font = '700 12px "JetBrains Mono", monospace'
    ctx.fillText(label, 20, H - 16)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Ay evreleri ve tutulmalar simülasyonu" />
    </div>
  )
}

export default function LabTutulma({ nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ aci: 0, egim: 0 })
  const label = phaseLabel(vars.aci, vars.egim)

  return (
    <LabShell
      labId="lab_tutulma"
      nodeId={nodeId}
      reportEvents={reportEvents ?? Boolean(nodeId)}
      title="Güneş Sistemi, Ay Evreleri & Tutulmalar"
      subtitle="Fen (5–7. Sınıf) & Coğrafya · Gölge Konisi ve Yörünge Eğimi"
      intro="Ay’ın yörünge açısını ve 5° yörünge eğimini değiştirerek hangi dizilimlerde tam Güneş tutulması ve Ay tutulması oluştuğunu gözlemle."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Evreyi Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <EclipseCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Yörünge Açısı</small>
                <strong>{vars.aci}°</strong>
              </div>
              <div className="telemetry-box">
                <small>Eğim</small>
                <strong style={{ color: vars.egim === 0 ? '#fbbf24' : '#38bdf8' }}>{vars.egim}°</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Hızlı Konum Seç</span></label>
              <div className="toolbar" style={{ gap: 6 }}>
                {PRESETS.map((p) => (
                  <button
                    key={p.ad}
                    className={vars.aci === p.aci ? 'primary' : 'ghost'}
                    style={{ padding: '6px 10px', fontSize: '0.82em' }}
                    onClick={() => setVars((s) => ({ ...s, aci: p.aci }))}
                  >
                    {p.ad}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label>
                <span>Ay Yörünge Açısı</span>
                <span className="mono">{vars.aci}°</span>
              </label>
              <input
                type="range"
                min="0"
                max="360"
                step="5"
                value={vars.aci}
                onChange={(e) => setVars((s) => ({ ...s, aci: Number(e.target.value) }))}
              />
            </div>

            <div className="control-group">
              <label><span>Ay Yörünge Eğimi</span></label>
              <div className="toolbar" style={{ gap: 8 }}>
                <button
                  className={vars.egim === 0 ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, egim: 0 }))}
                >
                  0° (Tam Hiza)
                </button>
                <button
                  className={vars.egim === 5 ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, egim: 5 }))}
                >
                  5° (Gerçek Eğim)
                </button>
              </div>
            </div>

            <div className="banner info" style={{ padding: '9px 12px', fontSize: '0.86em' }}>
              <span>{label}</span>
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
