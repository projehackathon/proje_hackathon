// lab_dna: DNA Çift Sarmalı & Genetik Çaprazlama (Punnett Karesi). Fen s08 DNA ve Genetik Kod & Biyoloji s12.
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const GENOS = ['AA', 'Aa', 'aa']
const BASE_COLORS = { A: '#34d399', T: '#fbbf24', G: '#38bdf8', C: '#f472b6' }
const PAIRS = [['A', 'T'], ['G', 'C'], ['T', 'A'], ['C', 'G'], ['A', 'T'], ['G', 'C'], ['T', 'A'], ['A', 'T']]

const PREDICTIONS = [
  {
    id: 'p_baz',
    kavram: 'baz',
    soru: 'DNA çift sarmalında Adenin (A) bazının karşısına her zaman hangi baz gelir?',
    secenekler: { a: 'Timin (T)', b: 'Guanin (G)', c: 'Sitozin (C)' },
    dogru: 'a',
  },
  {
    id: 'p_capraz',
    kavram: 'kalitim',
    soru: 'İki melez bezelye (Aa × Aa) çaprazlandığında çekinik fenotip (aa) oluşma olasılığı yüzde kaçtır?',
    secenekler: { a: '%25', b: '%50', c: '%0' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_baz',
    kavram: 'baz',
    soru: 'DNA’nın tek zincirinde A-G-T-C dizilimi varsa karşı zincirde ne bulunur?',
    secenekler: { a: 'T-C-A-G', b: 'A-G-T-C', c: 'G-A-C-T' },
    dogru: 'a',
  },
  {
    id: 'e_kalitim',
    kavram: 'kalitim',
    soru: 'Baskın alel (A) içeren "Aa" genotipli birey dış görünüşte (fenotip) hangi özelliği gösterir?',
    secenekler: { a: 'Baskın özelliği (Mor çiçek)', b: 'Çekinik özelliği (Beyaz çiçek)', c: 'Hiçbirini' },
    dogru: 'a',
  },
]

function punnett(p1, p2) {
  const a1 = [p1[0], p1[1]], a2 = [p2[0], p2[1]]
  const cells = []
  for (const x of a1) {
    for (const y of a2) {
      cells.push(x === 'A' || y === 'A' ? (x === y ? 'AA' : 'Aa') : 'aa')
    }
  }
  const dom = cells.filter((c) => c.includes('A')).length
  return { cells, domPct: Math.round((dom / 4) * 100), recPct: Math.round(((4 - dom) / 4) * 100) }
}

function DnaCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    // Sol: dönen 3D etkili DNA çift sarmalı
    const hx = 165
    ctx.fillStyle = '#d4d4d8'
    ctx.font = '700 12px Inter, system-ui'
    ctx.fillText('DNA Çift Sarmalı (A–T · G–C)', 62, 28)

    PAIRS.forEach(([b1, b2], i) => {
      const y = 62 + i * 35
      const ang = t * 1.6 + i * 0.55
      const dx = Math.sin(ang) * 74
      const x1 = hx - dx, x2 = hx + dx

      // Hidrojen bağ köprüsü
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x1, y)
      ctx.lineTo(x2, y)
      ctx.stroke()

      // Baz düğümleri
      ;[
        [x1, b1],
        [x2, b2],
      ].forEach(([bx, base]) => {
        ctx.fillStyle = BASE_COLORS[base]
        ctx.beginPath()
        ctx.arc(bx, y, 12, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#18181b'
        ctx.font = '800 11px "JetBrains Mono", monospace'
        ctx.fillText(base, bx - 4, y + 4)
      })
    })

    // Sağ: canlı Punnett Karesi
    const px = 355, py = 74, cell = 104
    const res = punnett(vars.p1, vars.p2)
    ctx.fillStyle = '#d4d4d8'
    ctx.font = '700 12px Inter, system-ui'
    ctx.fillText(`Punnett Karesi (${vars.p1} × ${vars.p2})`, px + 26, 28)

    // Ebeveyn alel başlıkları
    ctx.fillStyle = '#fde68a'
    ctx.font = '700 15px "JetBrains Mono", monospace'
    ctx.fillText(vars.p2[0], px + cell * 0.45, py - 12)
    ctx.fillText(vars.p2[1], px + cell * 1.45, py - 12)
    ctx.fillText(vars.p1[0], px - 24, py + cell * 0.55)
    ctx.fillText(vars.p1[1], px - 24, py + cell * 1.55)

    res.cells.forEach((g, idx) => {
      const r = Math.floor(idx / 2), c = idx % 2
      const cx = px + c * cell, cy = py + r * cell
      const dom = g.includes('A')
      ctx.fillStyle = dom ? 'rgba(167, 139, 250, 0.24)' : 'rgba(244, 244, 245, 0.12)'
      ctx.strokeStyle = dom ? '#a78bfa' : '#a1a1aa'
      ctx.lineWidth = 2
      ctx.fillRect(cx + 4, cy + 4, cell - 8, cell - 8)
      ctx.strokeRect(cx + 4, cy + 4, cell - 8, cell - 8)

      ctx.fillStyle = dom ? '#e9d5ff' : '#f4f4f5'
      ctx.font = '800 22px "JetBrains Mono", monospace'
      ctx.fillText(g, cx + 36, cy + 52)
      ctx.font = '600 11px Inter, system-ui'
      ctx.fillStyle = '#d4d4d8'
      ctx.fillText(dom ? 'Mor (Baskın)' : 'Beyaz (Çekinik)', cx + 14, cy + 78)
    })

    ctx.fillStyle = '#a1a1aa'
    ctx.font = '600 12px "JetBrains Mono", monospace'
    ctx.fillText(`Baskın: %${res.domPct} · Çekinik: %${res.recPct}`, px + 14, H - 24)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={355} className="lab-canvas" aria-label="DNA sarmalı ve Punnett karesi" />
    </div>
  )
}

export default function LabDNA({ nodeId = null, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ p1: 'Aa', p2: 'Aa' })
  const res = punnett(vars.p1, vars.p2)

  return (
    <LabShell
      labId="lab_dna"
      nodeId={nodeId}
      reportEvents={Boolean(nodeId)}
      title="DNA & Genetik Çaprazlama"
      subtitle="Fen Bilimleri & Biyoloji · Nükleotid Eşlenmesi ve Punnett Karesi"
      intro="DNA çift sarmalındaki A–T / G–C eşlenmesini incele, ardından anne ve baba genotiplerini (AA, Aa, aa) seçerek yavru fenotip oranlarını gözlemle."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Çaprazlamayı Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <DnaCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Mor (Baskın)</small>
                <strong style={{ color: '#4C6B35' }}>%{res.domPct}</strong>
              </div>
              <div className="telemetry-box">
                <small>Beyaz (Çekinik)</small>
                <strong style={{ color: '#57534E' }}>%{res.recPct}</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>1. Ebeveyn Genotipi</span></label>
              <div className="seg">
                {GENOS.map((g) => (
                  <button key={g} className={vars.p1 === g ? 'active' : ''} onClick={() => setVars((s) => ({ ...s, p1: g }))}>
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label><span>2. Ebeveyn Genotipi</span></label>
              <div className="seg">
                {GENOS.map((g) => (
                  <button key={g} className={vars.p2 === g ? 'active' : ''} onClick={() => setVars((s) => ({ ...s, p2: g }))}>
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="banner info" style={{ margin: 0 }}>
              <strong>A = Mor çiçek (Baskın)</strong> · <span>a = Beyaz çiçek (Çekinik)</span>
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
