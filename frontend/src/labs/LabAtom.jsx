// lab_atom: Atom Modelleri, Bohr Katmanları & Kimyasal Bağ (Fen s07 & Kimya s09–s12).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const ELEMENTS = [
  null,
  ['H', 'Hidrojen'],
  ['He', 'Helyum'],
  ['Li', 'Lityum'],
  ['Be', 'Berilyum'],
  ['B', 'Bor'],
  ['C', 'Karbon'],
  ['N', 'Azot'],
  ['O', 'Oksijen'],
  ['F', 'Flor'],
  ['Ne', 'Neon'],
  ['Na', 'Sodyum'],
  ['Mg', 'Magnezyum'],
  ['Al', 'Alüminyum'],
  ['Si', 'Silisyum'],
  ['P', 'Fosfor'],
  ['S', 'Kükürt'],
  ['Cl', 'Klor'],
  ['Ar', 'Argon'],
]

const PREDICTIONS = [
  {
    id: 'p_yuk',
    kavram: 'iyon',
    soru: 'Nötr bir atom elektron (e⁻) verdiğinde net yükü nasıl değişir?',
    secenekler: { a: 'Pozitif (+) yüklü katyon olur', b: 'Negatif (−) yüklü anyon olur', c: 'Değişmez' },
    dogru: 'a',
  },
  {
    id: 'p_bag',
    kavram: 'bag',
    soru: 'İyonik bağ ile kovalent bağ arasındaki temel fark nedir?',
    secenekler: {
      a: 'İyonik bağda elektron alışverişi, kovalent bağda elektron ortaklaşması olur',
      b: 'İkisi de yalnızca metaller arasında oluşur',
      c: 'Kovalent bağda protonlar paylaşılır',
    },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_yuk',
    kavram: 'iyon',
    soru: 'Bir elementin periyodik tablodaki kimliğini (adını) hangi parçacığın sayısı belirler?',
    secenekler: { a: 'Proton sayısı (atom numarası)', b: 'Nötron sayısı', c: 'Elektron sayısı' },
    dogru: 'a',
  },
  {
    id: 'e_bag',
    kavram: 'bag',
    soru: 'Sodyum (Na) ve Klor (Cl) arasında NaCl tuzu oluşurken ne gerçekleşir?',
    secenekler: {
      a: 'Na bir elektronunu Cl’ye verir, Na⁺ ve Cl⁻ iyonları birbirini çeker',
      b: 'Cl bir protonunu Na’ya verir',
      c: 'Atomlar elektronlarını paylaşarak su oluşturur',
    },
    dogru: 'a',
  },
]

function AtomCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const cx = W / 2
    const cy = H / 2 + 8

    if (vars.mod === 'atom') {
      const { proton, notron, elektron } = vars
      const [sym, name] = ELEMENTS[proton] ?? ['?', 'Bilinmeyen']
      const charge = proton - elektron
      const mass = proton + notron

      // Yörünge katmanları (2-8-8)
      const shells = [
        Math.min(elektron, 2),
        Math.min(Math.max(0, elektron - 2), 8),
        Math.min(Math.max(0, elektron - 10), 8),
      ]
      const radii = [56, 98, 138]

      radii.forEach((r, sIdx) => {
        if (shells[sIdx] === 0 && sIdx > 0) return
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'
        ctx.lineWidth = 1.5
        ctx.setLineDash([5, 4])
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])

        const count = shells[sIdx]
        for (let i = 0; i < count; i++) {
          const ang = (i * Math.PI * 2) / count + t * (1.1 - sIdx * 0.28) * (sIdx % 2 === 0 ? 1 : -1)
          const ex = cx + Math.cos(ang) * r
          const ey = cy + Math.sin(ang) * r
          ctx.fillStyle = '#38bdf8'
          ctx.beginPath()
          ctx.arc(ex, ey, 6.5, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#082f49'
          ctx.font = '800 9px "JetBrains Mono", monospace'
          ctx.fillText('−', ex - 2.5, ey + 3)
        }
      })

      // Çekirdek
      const nucCount = Math.min(20, proton + notron)
      for (let i = 0; i < nucCount; i++) {
        const a = i * 2.399
        const rr = Math.sqrt(i) * 5.2
        const px = cx + Math.cos(a) * rr
        const py = cy + Math.sin(a) * rr
        ctx.fillStyle = i % 2 === 0 && i < proton * 2 ? '#fb7185' : '#94a3b8'
        ctx.beginPath()
        ctx.arc(px, py, 6, 0, Math.PI * 2)
        ctx.fill()
      }

      // Sol üst element kartı
      ctx.fillStyle = '#232327'
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'
      ctx.beginPath()
      ctx.roundRect(22, 20, 148, 86, 12)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#a1a1aa'
      ctx.font = '600 11px "JetBrains Mono", monospace'
      ctx.fillText(`Z=${proton}  A=${mass}`, 34, 42)
      ctx.fillStyle = '#f472b6'
      ctx.font = '800 28px Inter, system-ui'
      ctx.fillText(sym, 34, 76)
      ctx.fillStyle = '#f3f3f4'
      ctx.font = '600 12px Inter, system-ui'
      ctx.fillText(name, 82, 74)

      const chargeTxt = charge === 0 ? 'Nötr Atom' : charge > 0 ? `Katyon (+${charge})` : `Anyon (${charge})`
      ctx.fillStyle = charge === 0 ? '#34d399' : '#fde68a'
      ctx.font = '700 12px "JetBrains Mono", monospace'
      ctx.fillText(`Katman: ${shells.filter((x) => x > 0).join(' - ')} · ${chargeTxt}`, 22, H - 18)
    } else if (vars.bagTipi === 'iyonik') {
      // İyonik Bağ: Na → Cl elektron transferi
      const transfer = (Math.sin(t * 1.1) + 1) / 2
      const naX = 215
      const clX = 465

      // Çekim çizgileri
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)'
      ctx.setLineDash([6, 4])
      ctx.beginPath()
      ctx.moveTo(naX + 68, cy)
      ctx.lineTo(clX - 78, cy)
      ctx.stroke()
      ctx.setLineDash([])

      // Na atomu
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(naX, cy, 62, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = '#fbbf24'
      ctx.beginPath()
      ctx.arc(naX, cy, 24, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#18181b'
      ctx.font = '800 13px Inter, system-ui'
      ctx.fillText('Na⁺', naX - 11, cy + 5)

      // Cl atomu
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.6)'
      ctx.beginPath()
      ctx.arc(clX, cy, 72, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = '#34d399'
      ctx.beginPath()
      ctx.arc(clX, cy, 24, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#062c22'
      ctx.font = '800 13px Inter, system-ui'
      ctx.fillText('Cl⁻', clX - 10, cy + 5)

      // Cl çevresindeki 7 elektron
      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI * 2) / 8 + 0.4 + t * 0.5
        ctx.fillStyle = '#38bdf8'
        ctx.beginPath()
        ctx.arc(clX + Math.cos(a) * 72, cy + Math.sin(a) * 72, 6, 0, Math.PI * 2)
        ctx.fill()
      }

      // Aktarılan elektron
      const tx = naX + 62 + (clX - 72 - (naX + 62)) * transfer
      ctx.fillStyle = '#fde047'
      ctx.beginPath()
      ctx.arc(tx, cy - Math.sin(transfer * Math.PI) * 28, 7.5, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#f3f3f4'
      ctx.font = '700 14px Inter, system-ui'
      ctx.fillText('İyonik Bağ (NaCl): Elektron Alışverişi', 22, 30)
      ctx.fillStyle = '#fde68a'
      ctx.font = '600 12px "JetBrains Mono", monospace'
      ctx.fillText('Na (1e⁻ verdi) → Na⁺   |   Cl (1e⁻ aldı) → Cl⁻', 22, H - 18)
    } else {
      // Kovalent Bağ: H2O elektron ortaklaşması
      const oX = cx
      const oY = cy - 10
      const h1X = cx - 96
      const h1Y = cy + 44
      const h2X = cx + 96
      const h2Y = cy + 44

      // Paylaşım bulutları
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'
      ctx.beginPath()
      ctx.ellipse((oX + h1X) / 2, (oY + h1Y) / 2, 46, 26, -0.5, 0, Math.PI * 2)
      ctx.ellipse((oX + h2X) / 2, (oY + h2Y) / 2, 46, 26, 0.5, 0, Math.PI * 2)
      ctx.fill()

      // Oksijen & Hidrojen çekirdekleri
      ctx.fillStyle = '#f43f5e'
      ctx.beginPath()
      ctx.arc(oX, oY, 32, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = '800 18px Inter, system-ui'
      ctx.fillText('O', oX - 7, oY + 6)

      for (const [hx, hy] of [
        [h1X, h1Y],
        [h2X, h2Y],
      ]) {
        ctx.fillStyle = '#38bdf8'
        ctx.beginPath()
        ctx.arc(hx, hy, 22, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#082f49'
        ctx.font = '800 14px Inter, system-ui'
        ctx.fillText('H', hx - 5, hy + 5)
      }

      // Ortaklaşa dönen elektron çiftleri
      for (const [hx, hy, off] of [
        [h1X, h1Y, 0],
        [h2X, h2Y, 1.8],
      ]) {
        const mx = (oX + hx) / 2
        const my = (oY + hy) / 2
        for (let k = 0; k < 2; k++) {
          const ang = t * 2.6 + off + k * Math.PI
          ctx.fillStyle = '#fde047'
          ctx.beginPath()
          ctx.arc(mx + Math.cos(ang) * 18, my + Math.sin(ang) * 12, 5.5, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      ctx.fillStyle = '#f3f3f4'
      ctx.font = '700 14px Inter, system-ui'
      ctx.fillText('Kovalent Bağ (H₂O): Elektron Ortaklaşması', 22, 30)
      ctx.fillStyle = '#7dd3fc'
      ctx.font = '600 12px "JetBrains Mono", monospace'
      ctx.fillText('O ve H atomları değerlik elektronlarını ortak kullanır (104,5°)', 22, H - 18)
    }
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Atom modeli ve kimyasal bağ simülasyonu" />
    </div>
  )
}

export default function LabAtom({ nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ mod: 'atom', proton: 6, notron: 6, elektron: 6, bagTipi: 'iyonik' })
  const [sym, name] = ELEMENTS[vars.proton] ?? ['?', '']
  const charge = vars.proton - vars.elektron

  return (
    <LabShell
      labId="lab_atom"
      nodeId={nodeId}
      reportEvents={reportEvents ?? Boolean(nodeId)}
      title="Atom Modelleri, Orbital & Kimyasal Bağ"
      subtitle="Fen (7. Sınıf) & Kimya (9–12. Sınıf) · Bohr Katmanları, İyonik ve Kovalent Bağ"
      intro="Proton, nötron ve elektron sayılarını değiştirerek ilk 18 elementi ve iyon yükünü kur; Bağ modunda NaCl (iyonik) ve H₂O (kovalent) elektron etkileşimini izle."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Yapıyı Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <AtomCanvas vars={vars} />
          <div className="controls-deck">
            <div className="control-group">
              <label><span>Deney Modu</span></label>
              <div className="toolbar" style={{ gap: 8 }}>
                <button
                  className={vars.mod === 'atom' ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, mod: 'atom' }))}
                >
                  Atom Kurucu
                </button>
                <button
                  className={vars.mod === 'bag' ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, mod: 'bag' }))}
                >
                  Kimyasal Bağ
                </button>
              </div>
            </div>

            {vars.mod === 'atom' ? (
              <>
                <div className="telemetry-strip">
                  <div className="telemetry-box">
                    <small>Element</small>
                    <strong style={{ color: '#9A3F52' }}>{sym} ({name})</strong>
                  </div>
                  <div className="telemetry-box">
                    <small>Net Yük</small>
                    <strong style={{ color: charge === 0 ? '#15803D' : '#B45309' }}>
                      {charge === 0 ? '0' : charge > 0 ? `+${charge}` : charge}
                    </strong>
                  </div>
                </div>
                <div className="control-group">
                  <label><span>Proton (p⁺)</span><span className="mono">{vars.proton}</span></label>
                  <input type="range" min="1" max="18" value={vars.proton} onChange={(e) => setVars((s) => ({ ...s, proton: Number(e.target.value) }))} />
                </div>
                <div className="control-group">
                  <label><span>Nötron (n⁰)</span><span className="mono">{vars.notron}</span></label>
                  <input type="range" min="0" max="20" value={vars.notron} onChange={(e) => setVars((s) => ({ ...s, notron: Number(e.target.value) }))} />
                </div>
                <div className="control-group">
                  <label><span>Elektron (e⁻)</span><span className="mono">{vars.elektron}</span></label>
                  <input type="range" min="1" max="18" value={vars.elektron} onChange={(e) => setVars((s) => ({ ...s, elektron: Number(e.target.value) }))} />
                </div>
              </>
            ) : (
              <div className="control-group">
                <label><span>Bağ Türü Seç</span></label>
                <div className="toolbar" style={{ gap: 8 }}>
                  <button
                    className={vars.bagTipi === 'iyonik' ? 'primary' : 'ghost'}
                    onClick={() => setVars((s) => ({ ...s, bagTipi: 'iyonik' }))}
                  >
                    İyonik (NaCl)
                  </button>
                  <button
                    className={vars.bagTipi === 'kovalent' ? 'primary' : 'ghost'}
                    onClick={() => setVars((s) => ({ ...s, bagTipi: 'kovalent' }))}
                  >
                    Kovalent (H₂O)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </LabShell>
  )
}
