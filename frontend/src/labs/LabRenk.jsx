// lab_renk: Renk Teorisi — Işık (RGB Toplamsal) & Boya (CMY Çıkarımsal) (Görsel Sanatlar s01–s12 & Fen s06).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const PREDICTIONS = [
  {
    id: 'p_rgb',
    kavram: 'rgb',
    soru: 'Kırmızı, Yeşil ve Mavi (RGB) IŞIK demetleri aynı noktada eşit şiddette birleşirse hangi renk oluşur?',
    secenekler: { a: 'Beyaz', b: 'Siyah', c: 'Kahverengi' },
    dogru: 'a',
  },
  {
    id: 'p_cmy',
    kavram: 'cmy',
    soru: 'Cyan, Magenta ve Sarı (CMY) BOYA pigmentleri eşit oranda karıştırıldığında ne elde edilir?',
    secenekler: { a: 'Koyu gri / siyaha yakın renk (çıkarımsal karışım)', b: 'Parlak beyaz', c: 'Neon yeşil' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_rgb',
    kavram: 'rgb',
    soru: 'Ekranlarda kırmızı + yeşil ışık birleştiğinde hangi ara ışık rengi oluşur?',
    secenekler: { a: 'Sarı', b: 'Mor', c: 'Cyan (Turkuaz)' },
    dogru: 'a',
  },
  {
    id: 'e_cmy',
    kavram: 'cmy',
    soru: 'Boya karışımının çıkarımsal olmasının nedeni nedir?',
    secenekler: {
      a: 'Her boya pigmenti bazı ışıkları soğurarak göze daha az renk yansıtır',
      b: 'Boyalar kendi ışığını üretir',
      c: 'Boyalar yalnızca karanlıkta görünür',
    },
    dogru: 'a',
  },
]

const toHex = (r, g, b) =>
  `#${[r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('')}`

function ColorCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const { mod, c1, c2, c3 } = vars
    const cx = 210
    const cy = 186
    const R = 82
    const off = 46 + Math.sin(t * 1.4) * 3

    const isRgb = mod === 'rgb'
    ctx.fillStyle = isRgb ? '#0a0a0c' : '#f4f4f5'
    ctx.fillRect(0, 0, W, H)

    ctx.save()
    ctx.globalCompositeOperation = isRgb ? 'screen' : 'multiply'

    const drawCircle = (dx, dy, fill) => {
      ctx.fillStyle = fill
      ctx.beginPath()
      ctx.arc(cx + dx, cy + dy, R, 0, Math.PI * 2)
      ctx.fill()
    }

    if (isRgb) {
      drawCircle(0, -off * 0.78, `rgb(${c1}, 0, 0)`)
      drawCircle(-off, off * 0.58, `rgb(0, ${c2}, 0)`)
      drawCircle(off, off * 0.58, `rgb(0, 0, ${c3})`)
    } else {
      // CMY: 255 = tam boya
      drawCircle(0, -off * 0.78, `rgb(${255 - c1}, 255, 255)`) // Cyan
      drawCircle(-off, off * 0.58, `rgb(255, ${255 - c2}, 255)`) // Magenta
      drawCircle(off, off * 0.58, `rgb(255, 255, ${255 - c3})`) // Sarı
    }
    ctx.restore()

    // Karışım sonucu rengi
    const rr = isRgb ? c1 : 255 - c1
    const gg = isRgb ? c2 : 255 - c2
    const bb = isRgb ? c3 : 255 - c3
    const hex = toHex(rr, gg, bb).toUpperCase()
    const temp = rr > bb + 25 ? 'Sıcak Ton' : bb > rr + 25 ? 'Soğuk Ton' : 'Dengeli / Nötr'

    // Sağ panel: Sonuç örneği
    ctx.fillStyle = isRgb ? '#1c1c1f' : '#e4e4e7'
    ctx.strokeStyle = isRgb ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.14)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.roundRect(410, 56, 240, 248, 16)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = hex
    ctx.beginPath()
    ctx.roundRect(434, 82, 192, 118, 12)
    ctx.fill()
    ctx.strokeStyle = isRgb ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.18)'
    ctx.stroke()

    ctx.fillStyle = isRgb ? '#f3f3f4' : '#18181b'
    ctx.font = '800 18px "JetBrains Mono", monospace'
    ctx.fillText(hex, 436, 232)
    ctx.font = '600 12px "JetBrains Mono", monospace'
    ctx.fillText(`RGB(${rr}, ${gg}, ${bb})`, 436, 256)
    ctx.fillStyle = isRgb ? '#7dd3fc' : '#2563eb'
    ctx.font = '700 12px Inter, system-ui'
    ctx.fillText(`Renk Algısı: ${temp}`, 436, 282)

    ctx.fillStyle = isRgb ? '#f3f3f4' : '#18181b'
    ctx.font = '700 13px Inter, system-ui'
    ctx.fillText(
      isRgb ? 'Toplamsal Işık Karışımı (RGB)' : 'Çıkarımsal Boya Karışımı (CMY)',
      24,
      30,
    )
    ctx.fillStyle = isRgb ? '#a1a1aa' : '#52525b'
    ctx.font = '600 11px Inter, system-ui'
    ctx.fillText(
      isRgb ? 'Merkezde tüm ışıklar toplanır → Beyaza yaklaşır.' : 'Merkezde tüm boyalar ışığı soğurur → Siyaha yaklaşır.',
      24,
      H - 18,
    )
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="RGB ve CMY renk karışımı simülasyonu" />
    </div>
  )
}

export default function LabRenk({ nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ mod: 'rgb', c1: 255, c2: 255, c3: 255 })
  const labels = vars.mod === 'rgb' ? ['Kırmızı (R)', 'Yeşil (G)', 'Mavi (B)'] : ['Cyan (C)', 'Magenta (M)', 'Sarı (Y)']
  const rr = vars.mod === 'rgb' ? vars.c1 : 255 - vars.c1
  const gg = vars.mod === 'rgb' ? vars.c2 : 255 - vars.c2
  const bb = vars.mod === 'rgb' ? vars.c3 : 255 - vars.c3
  const hex = toHex(rr, gg, bb).toUpperCase()

  return (
    <LabShell
      labId="lab_renk"
      nodeId={nodeId}
      reportEvents={reportEvents ?? Boolean(nodeId)}
      title="Renk Teorisi: Işık (RGB) & Boya (CMY)"
      subtitle="Görsel Sanatlar (1–12. Sınıf) & Fen (6. Sınıf) · Ana/Ara Renkler ve Karışım"
      intro="RGB ışık spotları ile CMY boya pigmentleri arasında geçiş yaparak 3 ana kanalı ayarla; toplamsal ve çıkarımsal renk karışımının farkını canlı gözlemle."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Rengi Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <ColorCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>HEX Kodu</small>
                <strong style={{ color: hex === '#ffffff' ? '#1C1917' : hex === '#000000' ? '#57534E' : hex }}>{hex}</strong>
              </div>
              <div className="telemetry-box">
                <small>Mod</small>
                <strong>{vars.mod === 'rgb' ? 'Işık (RGB)' : 'Boya (CMY)'}</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Karışım Türü</span></label>
              <div className="toolbar" style={{ gap: 8 }}>
                <button
                  className={vars.mod === 'rgb' ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, mod: 'rgb' }))}
                >
                  Işık (RGB)
                </button>
                <button
                  className={vars.mod === 'cmy' ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, mod: 'cmy' }))}
                >
                  Boya (CMY)
                </button>
              </div>
            </div>

            <div className="control-group">
              <label><span>{labels[0]}</span><span className="mono">{vars.c1}</span></label>
              <input type="range" min="0" max="255" value={vars.c1} onChange={(e) => setVars((s) => ({ ...s, c1: Number(e.target.value) }))} />
            </div>
            <div className="control-group">
              <label><span>{labels[1]}</span><span className="mono">{vars.c2}</span></label>
              <input type="range" min="0" max="255" value={vars.c2} onChange={(e) => setVars((s) => ({ ...s, c2: Number(e.target.value) }))} />
            </div>
            <div className="control-group">
              <label><span>{labels[2]}</span><span className="mono">{vars.c3}</span></label>
              <input type="range" min="0" max="255" value={vars.c3} onChange={(e) => setVars((s) => ({ ...s, c3: Number(e.target.value) }))} />
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
