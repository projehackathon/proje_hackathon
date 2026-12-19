// lab_kimya: Alkali Metaller & Su Reaksiyonu + pH (Astra AI Virtual Lab ilhamlı).
// Li, Na, K, Rb, Cs metallerini suya bırak; H2 gazı, alev/kıvılcım şiddeti ve fenolftalein pH değişimini gözlemle.
import { useEffect, useRef, useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const METALS = {
  Li: { sym: 'Li', num: 3, ad: 'Lityum', power: 0.25, temp: 36, ph: 11.4, flame: '#fb7185', note: 'Yavaşça köpürür, yüzeyde dolaşır.' },
  Na: { sym: 'Na', num: 11, ad: 'Sodyum', power: 0.48, temp: 62, ph: 12.6, flame: '#fbbf24', note: 'Hızla eriyip küre olur, sarı kıvılcımlar çıkarır.' },
  K: { sym: 'K', num: 19, ad: 'Potasyum', power: 0.72, temp: 84, ph: 13.1, flame: '#c084fc', note: 'Anında leylak-mor alevle tutuşur!' },
  Rb: { sym: 'Rb', num: 37, ad: 'Rubidyum', power: 0.9, temp: 96, ph: 13.5, flame: '#f43f5e', note: 'Şiddetli kıvılcım ve buhar patlaması!' },
  Cs: { sym: 'Cs', num: 55, ad: 'Sezyum', power: 1.0, temp: 100, ph: 13.9, flame: '#38bdf8', note: 'Çok şiddetli patlayıcı reaksiyon ve mavi-mor parıltı!' },
}

const PREDICTIONS = [
  {
    id: 'p_grup',
    kavram: 'aktivite',
    soru: '1A grubunda (Li → Cs) aşağı inildikçe metallerin suyla tepkime şiddeti nasıl değişir?',
    secenekler: { a: 'Giderek artar', b: 'Giderek azalır', c: 'Değişmez' },
    dogru: 'a',
  },
  {
    id: 'p_ph',
    kavram: 'bazlik',
    soru: 'Alkali metal suyla tepkimeye girdiğinde çözeltinin pH değeri ne olur?',
    secenekler: { a: 'Artar (bazik olur, fenolftalein pembeleşir)', b: 'Azalır (asidik olur)', c: '7 olarak kalır' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_neden',
    kavram: 'aktivite',
    soru: 'Potasyum ve Sezyum neden Lityumdan çok daha şiddetli tepkime verir?',
    secenekler: {
      a: 'Atom çapı büyüdükçe son yörüngedeki elektronu vermeleri kolaylaştığı için',
      b: 'Daha ağır oldukları için',
      c: 'Suyla tepkimeye girmedikleri için',
    },
    dogru: 'a',
  },
  {
    id: 'e_gaz',
    kavram: 'bazlik',
    soru: 'Tepkimede açığa çıkan gaz ve çözeltinin karakteri nedir?',
    secenekler: { a: 'Hidrojen (H₂) gazı ve bazik çözelti (MOH)', b: 'Oksijen gazı ve asidik çözelti', c: 'Karbondioksit ve nötr çözelti' },
    dogru: 'a',
  },
]

function ChemistryCanvas({ vars, reactionTick }) {
  const startAt = useRef(0)
  const particles = useRef([])

  useEffect(() => {
    if (!reactionTick) return
    startAt.current = performance.now()
    const m = METALS[vars.metal]
    const count = Math.round(24 + m.power * 65)
    particles.current = Array.from({ length: count }, (_, idx) => ({
      vx: (Math.sin(idx * 12.7) * 1.6) * (0.6 + m.power * 1.4),
      vy: -(1.2 + (idx % 7) * 0.45) * (0.7 + m.power * 1.6),
      size: 2 + (idx % 4),
      kind: idx % 3 === 0 ? 'spark' : 'bubble',
      phase: (idx % 10) * 0.08,
    }))
  }, [reactionTick, vars.metal])

  const ref = useCanvasAnim((ctx, t, W, H) => {
    const m = METALS[vars.metal]
    const elapsed = reactionTick ? (performance.now() - startAt.current) / 1000 : -1
    const reacting = elapsed >= 0 && elapsed < 5.5
    const intensity = reacting ? Math.max(0, 1 - elapsed / 5.5) : 0

    // İnce arka plan ızgarası
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)'
    ctx.lineWidth = 1
    for (let x = 0; x < W; x += 34) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, H)
      ctx.stroke()
    }

    // Beher koordinatları
    const bx = 175, by = 92, bw = 330, bh = 225
    const waterY = by + 76

    // Fenolftalein renk geçişi (şeffaf mavi → pembe/magenta)
    const pinkMix = vars.indikator && elapsed >= 0 ? Math.min(1, elapsed / 1.8) * m.power : 0
    const rCol = Math.round(56 + pinkMix * 188)
    const gCol = Math.round(189 - pinkMix * 116)
    const bCol = Math.round(248 - pinkMix * 68)

    // Su dolumu
    const wGrad = ctx.createLinearGradient(bx, waterY, bx, by + bh)
    wGrad.addColorStop(0, `rgba(${rCol}, ${gCol}, ${bCol}, 0.58)`)
    wGrad.addColorStop(1, `rgba(${Math.round(rCol * 0.45)}, ${Math.round(gCol * 0.45)}, ${Math.round(bCol * 0.55)}, 0.72)`)
    ctx.fillStyle = wGrad
    ctx.beginPath()
    ctx.moveTo(bx + 6, by + bh - 4)
    ctx.lineTo(bx + 6, waterY)
    for (let wx = 6; wx <= bw - 6; wx += 12) {
      const amp = reacting ? 3 + m.power * 7 * intensity : 1.5
      const wave = Math.sin(t * (3 + m.power * 6) + wx * 0.05) * amp
      ctx.lineTo(bx + wx, waterY + wave)
    }
    ctx.lineTo(bx + bw - 6, by + bh - 4)
    ctx.closePath()
    ctx.fill()

    // Beher cam duvarları & hacim çizgileri
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(bx - 10, by - 8)
    ctx.lineTo(bx, by)
    ctx.lineTo(bx, by + bh)
    ctx.lineTo(bx + bw, by + bh)
    ctx.lineTo(bx + bw, by)
    ctx.lineTo(bx + bw + 10, by - 8)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'
    ctx.lineWidth = 1.5
    for (let ml = 1; ml <= 4; ml++) {
      const ly = by + bh - ml * 42
      ctx.beginPath()
      ctx.moveTo(bx + 10, ly)
      ctx.lineTo(bx + 26, ly)
      ctx.stroke()
    }

    // Reaksiyon anında metalin suda hareketi + parıltı + şok halkası
    if (reacting) {
      const drop = Math.min(1, elapsed / 0.28)
      const mx = bx + bw / 2 + Math.sin(elapsed * (4 + m.power * 9)) * (bw * 0.28 * intensity)
      const my = drop < 1 ? by - 20 + (waterY - by + 20) * drop : waterY + Math.sin(elapsed * 16) * 4

      // Işık halesi / alev
      const glowR = (26 + m.power * 75) * intensity
      const halo = ctx.createRadialGradient(mx, my, 4, mx, my, glowR)
      halo.addColorStop(0, '#ffffff')
      halo.addColorStop(0.35, m.flame)
      halo.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(mx, my, glowR, 0, Math.PI * 2)
      ctx.fill()

      // Şok dalgası (K, Rb, Cs)
      if (m.power >= 0.7 && elapsed > 0.25 && elapsed < 1.2) {
        const sr = (elapsed - 0.25) * 140 * m.power
        ctx.strokeStyle = m.flame
        ctx.globalAlpha = Math.max(0, 1 - (elapsed - 0.25))
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.arc(mx, my, sr, 0, Math.PI * 2)
        ctx.stroke()
        ctx.globalAlpha = 1
      }

      // Metal parçası
      const radius = Math.max(2, 11 * intensity)
      ctx.fillStyle = '#e2e8f0'
      ctx.beginPath()
      ctx.arc(mx, my, radius, 0, Math.PI * 2)
      ctx.fill()

      // Parçacıklar (H2 kabarcıkları + alev kıvılcımları)
      particles.current.forEach((p) => {
        const pt = (elapsed + p.phase) % 1.4
        const px = mx + p.vx * pt * 52
        const py = my + p.vy * pt * 55 + 22 * pt * pt
        ctx.globalAlpha = Math.max(0, (1 - pt / 1.4) * intensity)
        ctx.fillStyle = p.kind === 'spark' ? m.flame : '#e0f2fe'
        ctx.beginPath()
        ctx.arc(px, py, p.size, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.globalAlpha = 1
    } else {
      ctx.fillStyle = '#94a3b8'
      ctx.font = '600 13px Inter, system-ui'
      ctx.fillText('Bir alkali metal seç ve "Suya Bırak" düğmesine tıkla', bx - 8, by - 22)
    }

    // Denklem bandı
    ctx.fillStyle = '#f8fafc'
    ctx.font = '700 13px "JetBrains Mono", monospace'
    ctx.fillText(`2${m.sym}(k) + 2H₂O(s) → 2${m.sym}OH(suda) + H₂(g) ↑`, 156, H - 16)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Alkali metaller su reaksiyonu" />
    </div>
  )
}

export default function LabKimya({ nodeId = null, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ metal: 'Li', indikator: true })
  const metal = METALS[vars.metal]

  return (
    <LabShell
      labId="lab_kimya"
      nodeId={nodeId}
      reportEvents={Boolean(nodeId)}
      title="Alkali Metaller & Su Reaksiyonu"
      subtitle="Kimya · Periyodik Sistem 1A Grubu Aktivitesi & pH"
      intro="Periyodik tablonun 1A grubundaki alkali metalleri suya bıraktığında neler olur? Lityumdan Sezyuma doğru tepkime şiddetini, gaz çıkışını ve pH değişimini canlı gözlemle."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel={`${metal.ad} (${metal.sym}) Suya Bırak`}
      allowRepeatRun
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {({ run, trialsCount }) => (
        <div className="lab-stage-wrap">
          <ChemistryCanvas vars={vars} reactionTick={trialsCount} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Çözelti pH</small>
                <strong style={{ color: trialsCount ? '#f472b6' : '#38bdf8' }}>{trialsCount ? metal.ph : '7.0'}</strong>
              </div>
              <div className="telemetry-box">
                <small>Sıcaklık</small>
                <strong style={{ color: '#fb923c' }}>{trialsCount ? `${metal.temp} °C` : '22 °C'}</strong>
              </div>
              <div className="telemetry-box">
                <small>Şiddet</small>
                <strong style={{ color: metal.flame }}>{Math.round(metal.power * 100)}%</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>1A Grubu Element Rafı (Tıkla ve Seç)</span></label>
              <div className="element-shelf">
                {Object.values(METALS).map((m) => (
                  <button
                    key={m.sym}
                    className={`element-tile ${vars.metal === m.sym ? 'active' : ''}`}
                    style={{ '--el-color': m.flame }}
                    onClick={() => {
                      setVars((s) => ({ ...s, metal: m.sym }))
                      run({ ...vars, metal: m.sym })
                    }}
                  >
                    <small className="mono">{m.num}</small>
                    <strong>{m.sym}</strong>
                    <small>{m.ad}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="banner info" style={{ margin: 0 }}>
              <strong>{metal.ad}:</strong> {metal.note}
            </div>

            <label className="small muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                checked={vars.indikator}
                onChange={(e) => setVars((s) => ({ ...s, indikator: e.target.checked }))}
              />
              Fenolftalein indikatörü ekle (bazik ortamda pembeleşir)
            </label>
          </div>
        </div>
      )}
    </LabShell>
  )
}
