// lab_biyoloji: Hücre & Sanal Mikroskop Keşfi.
// Bitki ve hayvan hücresini 40x–1000x yakınlaştır, ince odakla netleştir ve organelleri canlı incele.
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const ORGANELLES = [
  { id: 'cekirdek', ad: 'Çekirdek', renk: '#a78bfa', x: 0, y: -4, r: 34, plantOnly: false, gorev: 'DNA’yı barındırır ve hücrenin tüm yönetim merkezidir.' },
  { id: 'mitokondri', ad: 'Mitokondri', renk: '#fb923c', x: -78, y: 38, r: 22, plantOnly: false, gorev: 'Hücresel solunum ile ATP (enerji) üretir.' },
  { id: 'kloroplast', ad: 'Kloroplast', renk: '#34d399', x: 82, y: -40, r: 23, plantOnly: true, gorev: 'Yalnızca bitki hücresinde bulunur; ışıkla fotosentez yapar.' },
  { id: 'golgi', ad: 'Golgi Cisimciği', renk: '#38bdf8', x: 74, y: 48, r: 20, plantOnly: false, gorev: 'Salgı maddelerini paketler ve dağıtır.' },
  { id: 'koful', ad: 'Merkezi Koful', renk: '#22d3ee', x: -64, y: -52, r: 26, plantOnly: true, gorev: 'Bitki hücresinde büyük olup su ve besin depolar.' },
]

const PREDICTIONS = [
  {
    id: 'p_bitki',
    kavram: 'kloroplast',
    soru: 'Fotosentez yapan kloroplast organeli hangi hücre tipinde gözlenir?',
    secenekler: { a: 'Yalnızca bitki hücresinde', b: 'Yalnızca hayvan hücresinde', c: 'İkisinde de eşit bulunur' },
    dogru: 'a',
  },
  {
    id: 'p_enerji',
    kavram: 'mitokondri',
    soru: 'Hücrenin enerji (ATP) santrali olarak bilinen organel hangisidir?',
    secenekler: { a: 'Mitokondri', b: 'Hücre duvarı', c: 'Koful' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_fark',
    kavram: 'kloroplast',
    soru: 'Bitki hücresini mikroskopta hayvan hücresinden hemen ayıran iki yapı hangisidir?',
    secenekler: {
      a: 'Köşeli hücre duvarı ve yeşil kloroplastlar',
      b: 'Yalnızca çekirdek',
      c: 'Mitokondri yokluğu',
    },
    dogru: 'a',
  },
  {
    id: 'e_yonetim',
    kavram: 'mitokondri',
    soru: 'Kalıtsal bilgiyi (DNA) taşıyan ve hücreyi yöneten yapı hangisidir?',
    secenekler: { a: 'Çekirdek', b: 'Golgi cisimciği', c: 'Ribozom' },
    dogru: 'a',
  },
]

function MicroscopeCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const cx = W / 2, cy = H / 2, lensR = 158
    const zoom = 0.72 + ((vars.buyutme - 40) / 960) * 0.62
    const blurPx = Math.abs(vars.odak - 50) * 0.16

    // Mikroskop oküler dairesi kırpması
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, lensR, 0, Math.PI * 2)
    ctx.clip()

    const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, lensR)
    bg.addColorStop(0, vars.hucre === 'bitki' ? '#0b2924' : '#131d36')
    bg.addColorStop(1, '#04070f')
    ctx.fillStyle = bg
    ctx.fillRect(cx - lensR, cy - lensR, lensR * 2, lensR * 2)

    if (blurPx > 0.4) ctx.filter = `blur(${blurPx.toFixed(1)}px)`

    ctx.translate(cx, cy)
    ctx.scale(zoom, zoom)

    // Hücre duvarı / zarı
    if (vars.hucre === 'bitki') {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)'
      ctx.strokeStyle = '#10b981'
      ctx.lineWidth = 7
      ctx.beginPath()
      ctx.roundRect(-132, -104, 264, 208, 26)
      ctx.fill()
      ctx.stroke()
    } else {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'
      ctx.strokeStyle = '#38bdf8'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.ellipse(0, 0, 134, 106, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }

    // Organeller (hafif canlı salınım)
    ORGANELLES.filter((o) => vars.hucre === 'bitki' || !o.plantOnly).forEach((o, i) => {
      const ox = o.x + Math.sin(t * 1.1 + i * 1.7) * 3.5
      const oy = o.y + Math.cos(t * 0.9 + i * 2.1) * 3.5
      const sel = vars.organel === o.id
      ctx.save()
      if (sel) {
        ctx.shadowColor = o.renk
        ctx.shadowBlur = 22
      }
      ctx.fillStyle = o.renk
      ctx.globalAlpha = sel ? 0.92 : 0.65
      ctx.beginPath()
      ctx.ellipse(ox, oy, o.r, o.r * 0.72, i * 0.4, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.strokeStyle = sel ? '#ffffff' : 'rgba(255,255,255,0.35)'
      ctx.lineWidth = sel ? 2.5 : 1.2
      ctx.stroke()
      ctx.restore()
    })
    ctx.restore()

    // Oküler çerçeve & nişangâh
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.arc(cx, cy, lensR, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#94a3b8'
    ctx.font = '700 12px "JetBrains Mono", monospace'
    ctx.fillText(`${vars.buyutme}×`, 22, 30)
    ctx.fillText(blurPx < 1.2 ? 'ODAK: NET' : 'ODAK: BULANIK', W - 135, 30)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Sanal mikroskop görüntüsü" />
    </div>
  )
}

export default function LabBiyoloji({ nodeId = null, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ hucre: 'bitki', buyutme: 400, odak: 50, organel: 'cekirdek' })
  const visible = ORGANELLES.filter((o) => vars.hucre === 'bitki' || !o.plantOnly)
  const activeOrg = visible.find((o) => o.id === vars.organel) ?? visible[0]

  return (
    <LabShell
      labId="lab_biyoloji"
      nodeId={nodeId}
      reportEvents={Boolean(nodeId)}
      title="Hücre & Sanal Mikroskop"
      subtitle="Biyoloji & Fen · Bitki ve Hayvan Hücresi Organelleri"
      intro="Sanal mikroskobun büyütme ve ince odak ayarlarını kullan, bitki ve hayvan hücrelerini karşılaştırarak organellerin görevlerini keşfet."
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
          <MicroscopeCanvas vars={vars} />
          <div className="controls-deck">
            <div className="control-group">
              <label><span>Hücre Örneği</span></label>
              <div className="seg">
                <button className={vars.hucre === 'bitki' ? 'active' : ''} onClick={() => setVars((s) => ({ ...s, hucre: 'bitki' }))}>
                  Bitki Hücresi
                </button>
                <button className={vars.hucre === 'hayvan' ? 'active' : ''} onClick={() => setVars((s) => ({ ...s, hucre: 'hayvan', organel: 'cekirdek' }))}>
                  Hayvan Hücresi
                </button>
              </div>
            </div>

            <div className="control-group">
              <label><span>Büyütme</span><span className="mono">{vars.buyutme}×</span></label>
              <input type="range" min="40" max="1000" step="120" value={vars.buyutme} onChange={(e) => setVars((s) => ({ ...s, buyutme: Number(e.target.value) }))} />
            </div>

            <div className="control-group">
              <label><span>İnce Odak (50 = Net)</span><span className="mono">{vars.odak}</span></label>
              <input type="range" min="10" max="90" step="5" value={vars.odak} onChange={(e) => setVars((s) => ({ ...s, odak: Number(e.target.value) }))} />
            </div>

            <div className="control-group">
              <label><span>İncelenecek Organel</span></label>
              <div className="toolbar" style={{ gap: 6 }}>
                {visible.map((o) => (
                  <button
                    key={o.id}
                    className={activeOrg.id === o.id ? 'primary' : 'ghost'}
                    style={{ padding: '6px 10px', fontSize: '0.84em' }}
                    onClick={() => setVars((s) => ({ ...s, organel: o.id }))}
                  >
                    {o.ad}
                  </button>
                ))}
              </div>
            </div>

            <div className="banner info" style={{ margin: 0 }}>
              <strong>{activeOrg.ad}:</strong> {activeOrg.gorev}
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
