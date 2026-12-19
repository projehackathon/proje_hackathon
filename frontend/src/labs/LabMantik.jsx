// lab_mantik: Mantık Kapıları & Algoritma Devresi (Bilişim s05–s06, Matematik s10 & Felsefe s10).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const GATES = [
  { id: 'AND', ad: 'AND (VE)', desc: 'Sadece iki giriş de 1 ise çıkış 1 olur.', fn: (a, b) => (a && b ? 1 : 0) },
  { id: 'OR', ad: 'OR (VEYA)', desc: 'En az bir giriş 1 ise çıkış 1 olur.', fn: (a, b) => (a || b ? 1 : 0) },
  { id: 'XOR', ad: 'XOR (ÖZEL VEYA)', desc: 'Girişler birbirinden farklıysa çıkış 1 olur.', fn: (a, b) => (a !== b ? 1 : 0) },
  { id: 'NAND', ad: 'NAND (VE-DEĞİL)', desc: 'AND kapısının tersidir; ikisi de 1 ise 0 verir.', fn: (a, b) => (!(a && b) ? 1 : 0) },
  { id: 'NOT', ad: 'NOT (DEĞİL)', desc: 'Tek girişin (A) mantıksal tersini üretir.', fn: (a) => (a ? 0 : 1) },
]

const PREDICTIONS = [
  {
    id: 'p_and',
    kavram: 'and',
    soru: 'AND (VE) mantık kapısında A = 1 ve B = 0 olduğunda çıkış ne olur?',
    secenekler: { a: '0', b: '1', c: 'Belirsiz' },
    dogru: 'a',
  },
  {
    id: 'p_xor',
    kavram: 'xor',
    soru: 'XOR kapısında iki giriş de aynı (1, 1 veya 0, 0) olduğunda çıkış nedir?',
    secenekler: { a: '0', b: '1', c: '2' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_and',
    kavram: 'and',
    soru: 'Bir güvenlik kilidinin hem şifre (A=1) hem parmak izi (B=1) eşleştiğinde açılması hangi kapıyla modellenir?',
    secenekler: { a: 'AND (VE)', b: 'OR (VEYA)', c: 'NOT (DEĞİL)' },
    dogru: 'a',
  },
  {
    id: 'e_xor',
    kavram: 'xor',
    soru: 'İki farklı anahtarın ikisi de değiştirildiğinde ışığın durumunu koruyan devre mantığı hangisidir?',
    secenekler: { a: 'XOR (Özel Veya)', b: 'AND', c: 'NAND' },
    dogru: 'a',
  },
]

function LogicCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const gate = GATES.find((g) => g.id === vars.kapi) ?? GATES[0]
    const out = gate.fn(vars.a, vars.b)
    const isNot = gate.id === 'NOT'

    ctx.fillStyle = '#f3f3f4'
    ctx.font = '700 13px Inter, system-ui'
    ctx.fillText(`Dijital Mantık Kapısı: ${gate.ad}`, 24, 28)

    const gx = 215
    const gy = 180

    // Giriş hatları
    const drawWire = (x1, y1, x2, y2, high) => {
      ctx.strokeStyle = high ? '#34d399' : '#52525b'
      ctx.lineWidth = high ? 4 : 2.5
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
      if (high) {
        const p = (t * 0.9) % 1
        ctx.fillStyle = '#a7f3d0'
        ctx.beginPath()
        ctx.arc(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p, 4.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    drawWire(86, isNot ? gy : 138, gx - 42, isNot ? gy : 158, Boolean(vars.a))
    if (!isNot) drawWire(86, 222, gx - 42, 202, Boolean(vars.b))
    drawWire(gx + 46, gy, 355, gy, Boolean(out))

    // Giriş rozetleri
    const drawInput = (x, y, lbl, val) => {
      ctx.fillStyle = val ? '#065f46' : '#27272a'
      ctx.strokeStyle = val ? '#34d399' : '#71717a'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(x - 52, y - 20, 62, 40, 10)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#f3f3f4'
      ctx.font = '700 13px "JetBrains Mono", monospace'
      ctx.fillText(`${lbl}=${val}`, x - 38, y + 5)
    }

    drawInput(80, isNot ? gy : 138, 'A', vars.a)
    if (!isNot) drawInput(80, 222, 'B', vars.b)

    // Kapı gövdesi
    ctx.fillStyle = '#26262b'
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.roundRect(gx - 44, gy - 44, 90, 88, 16)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#7dd3fc'
    ctx.font = '800 17px "JetBrains Mono", monospace'
    ctx.fillText(gate.id, gx - (gate.id.length * 5.2), gy + 6)

    // Çıkış LED'i
    const lx = 382
    if (out) {
      const glow = ctx.createRadialGradient(lx, gy, 6, lx, gy, 44)
      glow.addColorStop(0, 'rgba(52, 211, 153, 0.85)')
      glow.addColorStop(1, 'rgba(52, 211, 153, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(lx, gy, 44, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = out ? '#34d399' : '#27272a'
    ctx.strokeStyle = out ? '#a7f3d0' : '#71717a'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(lx, gy, 24, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = out ? '#062c22' : '#d4d4d8'
    ctx.font = '800 15px "JetBrains Mono", monospace'
    ctx.fillText(String(out), lx - 5, gy + 5)

    // Sağ panel: Canlı Doğruluk Tablosu
    const tx = 446
    const ty = 78
    ctx.fillStyle = '#1f1f23'
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.beginPath()
    ctx.roundRect(tx, ty, 208, isNot ? 132 : 196, 12)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#a1a1aa'
    ctx.font = '700 11px Inter, system-ui'
    ctx.fillText('DOĞRULUK TABLOSU', tx + 38, ty + 24)
    ctx.fillStyle = '#d4d4d8'
    ctx.font = '700 12px "JetBrains Mono", monospace'
    ctx.fillText(isNot ? ' A  | ÇIKIŞ' : ' A  |  B  | ÇIKIŞ', tx + 24, ty + 50)

    const rows = isNot
      ? [[0, 0], [1, 0]]
      : [[0, 0], [0, 1], [1, 0], [1, 1]]
    rows.forEach(([ra, rb], i) => {
      const active = isNot ? ra === vars.a : ra === vars.a && rb === vars.b
      const ry = ty + 62 + i * 31
      if (active) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'
        ctx.fillRect(tx + 10, ry - 4, 188, 26)
      }
      const ro = gate.fn(ra, rb)
      ctx.fillStyle = active ? '#7dd3fc' : '#a1a1aa'
      ctx.font = '600 12px "JetBrains Mono", monospace'
      ctx.fillText(isNot ? ` ${ra}  |   ${ro}` : ` ${ra}  |  ${rb}  |   ${ro}`, tx + 24, ry + 14)
    })

    ctx.fillStyle = '#d4d4d8'
    ctx.font = '500 12px Inter, system-ui'
    ctx.fillText(gate.desc, 24, H - 18)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Mantık kapıları devre simülasyonu" />
    </div>
  )
}

export default function LabMantik({ nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ a: 1, b: 0, kapi: 'AND' })
  const gate = GATES.find((g) => g.id === vars.kapi) ?? GATES[0]
  const out = gate.fn(vars.a, vars.b)

  return (
    <LabShell
      labId="lab_mantik"
      nodeId={nodeId}
      reportEvents={reportEvents ?? Boolean(nodeId)}
      title="Mantık Kapıları & Algoritma Devresi"
      subtitle="Bilişim (5–6), Matematik (10) & Felsefe (10) · İkili Mantık ve Doğruluk Tablosu"
      intro="A ve B giriş anahtarlarını 0/1 arasında değiştir, farklı mantık kapılarını (AND, OR, XOR, NAND, NOT) dene ve doğruluk tablosunun nasıl çalıştığını canlı gözlemle."
      predictions={PREDICTIONS}
      explains={EXPLAINS}
      vars={vars}
      runLabel="Durumu Kaydet"
      onDerived={onDerived}
      onDone={onDone}
      onBack={onBack}
      onReward={onReward}
    >
      {() => (
        <div className="lab-stage-wrap">
          <LogicCanvas vars={vars} />
          <div className="controls-deck">
            <div className="telemetry-strip">
              <div className="telemetry-box">
                <small>Girişler</small>
                <strong>{vars.kapi === 'NOT' ? `A=${vars.a}` : `${vars.a}, ${vars.b}`}</strong>
              </div>
              <div className="telemetry-box">
                <small>Çıkış LED</small>
                <strong style={{ color: out ? '#34d399' : '#a1a1aa' }}>{out ? '1 (AÇIK)' : '0 (KAPALI)'}</strong>
              </div>
            </div>

            <div className="control-group">
              <label><span>Kapı Türü</span></label>
              <div className="toolbar" style={{ gap: 6 }}>
                {GATES.map((g) => (
                  <button
                    key={g.id}
                    className={vars.kapi === g.id ? 'primary' : 'ghost'}
                    style={{ padding: '6px 10px', fontSize: '0.84em' }}
                    onClick={() => setVars((s) => ({ ...s, kapi: g.id }))}
                  >
                    {g.id}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label><span>Giriş Anahtarları</span></label>
              <div className="toolbar" style={{ gap: 10 }}>
                <button
                  className={vars.a ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, a: s.a ? 0 : 1 }))}
                >
                  A = {vars.a}
                </button>
                {vars.kapi !== 'NOT' && (
                  <button
                    className={vars.b ? 'primary' : 'ghost'}
                    onClick={() => setVars((s) => ({ ...s, b: s.b ? 0 : 1 }))}
                  >
                    B = {vars.b}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
