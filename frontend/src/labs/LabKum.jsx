// lab_kum: Kumda Batma (docs/TASARIM.md §5). Konu: s08.fen.u03.k03 / k04.
// Girdiler: ağırlık (10–50 N), tuğlanın kuma değen yüzü (küçük, orta, büyük).
// Fizik: katı basıncı P = F/A; batma derinliği ∝ P.
import { useEffect, useRef, useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const FACES = {
  kucuk: { ad: 'Küçük yüz', A: 0.01, w: 44, h: 150 },
  orta: { ad: 'Orta yüz', A: 0.02, w: 90, h: 90 },
  buyuk: { ad: 'Büyük yüz', A: 0.04, w: 180, h: 44 },
}
const P_MAX = 50 / FACES.kucuk.A // Pa

const PREDICTIONS = [
  { id: 'p_yuz', kavram: 'yuzey', soru: 'Tuğlanın en az batması için kuma hangi yüzünü koyarsın?',
    secenekler: { a: 'Küçük yüzünü', b: 'Orta yüzünü', c: 'Büyük yüzünü', d: 'Fark etmez, ağırlık aynı' }, dogru: 'c' },
  { id: 'p_agirlik', kavram: 'kuvvet', soru: 'Tuğlanın üstüne ağırlık eklersen ne olur?',
    secenekler: { a: 'Daha çok batar', b: 'Daha az batar', c: 'Değişmez' }, dogru: 'a' },
]
const EXPLAINS = [
  { id: 'e_kar', kavram: 'yuzey', soru: 'Kar ayakkabısı neden kara batmayı azaltır?',
    secenekler: { a: 'Yüzeyi büyütüp basıncı azalttığı için', b: 'Kişinin ağırlığını azalttığı için', c: 'Karı ısıttığı için' }, dogru: 'a' },
  { id: 'e_yuzey', kavram: 'yuzey', soru: 'Kuvvet aynıyken yüzey küçülürse basınç ne olur?',
    secenekler: { a: 'Artar', b: 'Azalır', c: 'Değişmez' }, dogru: 'a' },
  { id: 'e_kuvvet', kavram: 'kuvvet', soru: 'Yüzey aynıyken kuvvet artarsa basınç ne olur?',
    secenekler: { a: 'Azalır', b: 'Artar', c: 'Değişmez' }, dogru: 'b' },
]

function SandCanvas({ vars, lastRun, showNumbers }) {
  const runAt = useRef(0)
  useEffect(() => {
    runAt.current = performance.now()
  }, [lastRun])
  const active = lastRun && Object.keys(vars).every((k) => vars[k] === lastRun[k])

  const ref = useCanvasAnim((ctx, _t, W, H) => {
    const face = FACES[vars.yuz]
    const P = vars.agirlik / face.A
    const sandTop = 220
    const depth = 90 * (P / P_MAX)
    const k = active ? Math.min(1, (performance.now() - runAt.current) / 900) : 0
    const ease = 1 - (1 - k) * (1 - k)
    const cx = 230
    const sink = active ? depth * ease : 0
    const fall = active ? (1 - Math.min(1, k * 2)) * 60 : 40

    // kum
    ctx.fillStyle = '#f2d49b'
    ctx.fillRect(0, sandTop, W, H - sandTop)
    ctx.fillStyle = '#e6c27a'
    for (let i = 0; i < W; i += 13) ctx.fillRect(i, sandTop + 10 + ((i * 7) % 30), 3, 3)
    // çukur
    if (sink > 0) {
      ctx.fillStyle = '#d4a85a'
      ctx.fillRect(cx - face.w / 2 - 3, sandTop, face.w + 6, sink)
    }
    // tuğla
    const by = sandTop - face.h + sink - fall
    ctx.fillStyle = '#c0533a'
    ctx.fillRect(cx - face.w / 2, by, face.w, face.h)
    ctx.strokeStyle = '#7a2e1d'
    ctx.lineWidth = 2
    ctx.strokeRect(cx - face.w / 2, by, face.w, face.h)
    // ağırlık oku
    ctx.fillStyle = '#263238'
    ctx.font = 'bold 14px system-ui'
    ctx.fillText(`${vars.agirlik} N ↓`, cx - 22, by - 10)
    if (active && k >= 1) {
      ctx.font = '13px system-ui'
      ctx.fillText(showNumbers ? `Batma: ${depth.toFixed(0)} birim` : 'Batma ↕', cx + face.w / 2 + 10, sandTop + sink / 2 + 4)
    }

    // basınç çubuğu
    const bx = W - 110
    ctx.fillStyle = '#263238'
    ctx.font = 'bold 13px system-ui'
    ctx.fillText('Basınç (P = F/A)', bx - 30, 30)
    ctx.fillStyle = '#eceff1'
    ctx.fillRect(bx, 45, 40, 160)
    const bh = 160 * (P / P_MAX)
    ctx.fillStyle = '#e53935'
    ctx.fillRect(bx, 205 - bh, 40, bh)
    if (showNumbers) {
      ctx.fillStyle = '#263238'
      ctx.font = '12px system-ui'
      ctx.fillText(`${Math.round(P)} Pa`, bx - 4, 220)
    }
  })

  return <canvas ref={ref} width={640} height={330} className="lab-canvas" aria-label="Kumda batma deneyi" />
}

export default function LabKum({ nodeId = 's08.fen.u03.k03', onDerived, onDone }) {
  const [vars, setVars] = useState({ agirlik: 30, yuz: 'orta' })
  const [showNumbers, setShowNumbers] = useState(false)

  return (
    <LabShell
      labId="lab_kum"
      nodeId={nodeId}
      title="Kumda Batma"
      intro="Bir tuğlayı kumun üstüne koyuyoruz. Tuğlanın hangi yüzünü koyduğun ve üstüne eklediğin ağırlık, kuma ne kadar batacağını değiştirir mi?"
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      onDerived={onDerived}
      onDone={onDone}
    >
      {({ lastRun }) => (
        <>
          <SandCanvas vars={vars} lastRun={lastRun} showNumbers={showNumbers} />
          <div className="controls">
            <label>
              Ağırlık: <b>{vars.agirlik} N</b>
              <input type="range" min="10" max="50" step="10" value={vars.agirlik}
                onChange={(e) => setVars((s) => ({ ...s, agirlik: Number(e.target.value) }))} />
            </label>
            <div className="seg" role="group" aria-label="Tuğla yüzü">
              {Object.entries(FACES).map(([k, f]) => (
                <button key={k} className={vars.yuz === k ? 'active' : ''} onClick={() => setVars((s) => ({ ...s, yuz: k }))}>{f.ad}</button>
              ))}
            </div>
            <label className="small">
              <input type="checkbox" checked={showNumbers} onChange={(e) => setShowNumbers(e.target.checked)} /> Sayıları göster
            </label>
          </div>
        </>
      )}
    </LabShell>
  )
}
