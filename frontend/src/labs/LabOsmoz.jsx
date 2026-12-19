// lab_osmoz: Hücre Zarından Madde Geçişi — Osmoz & Difüzyon (Biyoloji s09 & Fen).
import { useState } from 'react'
import LabShell from './LabShell.jsx'
import { useCanvasAnim } from './canvas.js'

const ENVS = [
  { id: 'hipotonik', ad: 'Hipotonik (%2)', conc: 2, desc: 'Hücre dışındaki su daha fazla → Su hücreye girer (Turgor).' },
  { id: 'izotonik', ad: 'İzotonik (%10)', conc: 10, desc: 'Derişimler eşit → Net su girişi sıfırdır (Denge).' },
  { id: 'hipertonik', ad: 'Hipertonik (%25)', conc: 25, desc: 'Dış ortam çok yoğun → Hücre su kaybedip büzülür (Plazmoliz).' },
]

const PREDICTIONS = [
  {
    id: 'p_hiper',
    kavram: 'plazmoliz',
    soru: 'Tuz derişimi çok yüksek (hipertonik) ortama konan canlı hücreye ne olur?',
    secenekler: { a: 'Su kaybederek büzülür (plazmoliz)', b: 'Su alıp şişer', c: 'Hiç değişmez' },
    dogru: 'a',
  },
  {
    id: 'p_hipo',
    kavram: 'turgor',
    soru: 'Saf su gibi çok seyreltik (hipotonik) ortama konan bitki hücresi neden patlamaz?',
    secenekler: { a: 'Dayanıklı hücre çeperi (duvarı) sayesinde turgor durumuna geçer', b: 'Zardan su geçmediği için', c: 'Çekirdeği olmadığı için' },
    dogru: 'a',
  },
]

const EXPLAINS = [
  {
    id: 'e_hiper',
    kavram: 'plazmoliz',
    soru: 'Osmoz olayında su molekülleri yarı geçirgen zardan hangi yöne doğru net hareket eder?',
    secenekler: {
      a: 'Suyun çok (çözünenin az) olduğu taraftan çözünenin çok olduğu tarafa',
      b: 'Çözünenin çok olduğu taraftan az olduğu tarafa',
      c: 'Sadece enerji (ATP) harcandığında dışarı doğru',
    },
    dogru: 'a',
  },
  {
    id: 'e_turgor',
    kavram: 'turgor',
    soru: 'İzotonik ortamda su molekülleri hareket etmeye devam eder mi?',
    secenekler: { a: 'Evet; iki yöne eşit hızda geçer, net değişim sıfırdır', b: 'Hayır, tamamen durur', c: 'Sadece hücre dışına çıkar' },
    dogru: 'a',
  },
]

function OsmosisCanvas({ vars }) {
  const ref = useCanvasAnim((ctx, t, W, H) => {
    const env = ENVS.find((e) => e.id === vars.ortam) ?? ENVS[1]
    const dir = env.id === 'hipotonik' ? 1 : env.id === 'hipertonik' ? -1 : 0

    // Sol panel: Seçici geçirgen zar & moleküller
    const mx = 195
    ctx.fillStyle = '#f3f3f4'
    ctx.font = '700 12px Inter, system-ui'
    ctx.fillText('Seçici Geçirgen Zar (Dış ↔ İç)', 24, 28)

    ctx.fillStyle = '#202124'
    ctx.fillRect(24, 48, 342, 265)
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.strokeRect(24, 48, 342, 265)

    // Fosfolipit zar
    for (let y = 56; y < 306; y += 22) {
      if (y > 160 && y < 190) continue // su kanalı (akuaporin)
      ctx.fillStyle = '#fbbf24'
      ctx.beginPath()
      ctx.arc(mx - 6, y, 5, 0, Math.PI * 2)
      ctx.arc(mx + 6, y, 5, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = 'rgba(56, 189, 248, 0.2)'
    ctx.fillRect(mx - 10, 158, 20, 34)

    // Dış ve iç etiketler
    ctx.fillStyle = '#a1a1aa'
    ctx.font = '600 10px "JetBrains Mono", monospace'
    ctx.fillText(`DIŞ (%${env.conc})`, 36, 68)
    ctx.fillText('HÜCRE İÇİ (%10)', 258, 68)

    // Büyük çözünen (turuncu) tanecikleri — zardan geçemez
    const outSolute = env.id === 'hipotonik' ? 3 : env.id === 'izotonik' ? 8 : 16
    for (let i = 0; i < outSolute; i++) {
      const sx = 46 + ((i * 53) % 126) + Math.sin(t * 1.4 + i) * 6
      const sy = 84 + ((i * 41) % 210) + Math.cos(t * 1.2 + i) * 5
      ctx.fillStyle = '#fb923c'
      ctx.beginPath()
      ctx.arc(sx, sy, 6.5, 0, Math.PI * 2)
      ctx.fill()
    }
    for (let i = 0; i < 8; i++) {
      const sx = 222 + ((i * 47) % 122) + Math.sin(t * 1.3 + i + 2) * 6
      const sy = 84 + ((i * 59) % 210) + Math.cos(t * 1.1 + i) * 5
      ctx.fillStyle = '#fb923c'
      ctx.beginPath()
      ctx.arc(sx, sy, 6.5, 0, Math.PI * 2)
      ctx.fill()
    }

    // Küçük su molekülleri (mavi) — akuaporinden geçer
    for (let i = 0; i < 14; i++) {
      let wx
      const wy = 166 + ((i * 19) % 18) + Math.sin(t * 2 + i) * 8
      if (dir === 0) {
        wx = mx + Math.sin(t * 1.8 + i * 1.2) * 115
      } else {
        const flow = ((t * 0.45 + i / 14) % 1)
        wx = dir > 0 ? 45 + flow * 290 : 335 - flow * 290
      }
      ctx.fillStyle = '#38bdf8'
      ctx.beginPath()
      ctx.arc(wx, wy, 3.6, 0, Math.PI * 2)
      ctx.fill()
    }

    // Sağ panel: Hücre hacmi (Turgor / Denge / Plazmoliz)
    const hx = 524
    const hy = 180
    ctx.fillStyle = '#f3f3f4'
    ctx.font = '700 12px Inter, system-ui'
    ctx.fillText(vars.hucre === 'bitki' ? 'Bitki Hücresi' : 'Hayvan Hücresi', 432, 28)

    const scale = env.id === 'hipotonik' ? 1.18 + Math.sin(t * 2) * 0.02 : env.id === 'hipertonik' ? 0.68 + Math.sin(t * 2) * 0.02 : 0.96
    if (vars.hucre === 'bitki') {
      ctx.strokeStyle = '#10b981'
      ctx.lineWidth = 7
      ctx.beginPath()
      ctx.roundRect(hx - 82, hy - 82, 164, 164, 24)
      ctx.stroke()
      const iw = 140 * Math.min(1.06, scale)
      ctx.fillStyle = 'rgba(52, 211, 153, 0.28)'
      ctx.strokeStyle = '#34d399'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.roundRect(hx - iw / 2, hy - iw / 2, iw, iw, 20)
      ctx.fill()
      ctx.stroke()
      // Merkezi koful
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)'
      ctx.beginPath()
      ctx.ellipse(hx, hy, iw * 0.34, iw * 0.28, 0, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.fillStyle = 'rgba(167, 139, 250, 0.26)'
      ctx.strokeStyle = env.id === 'hipotonik' ? '#fb7185' : '#a78bfa'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(hx, hy, 72 * scale, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#c4b5fd'
      ctx.beginPath()
      ctx.arc(hx, hy, 18, 0, Math.PI * 2)
      ctx.fill()
    }

    const stateTxt =
      env.id === 'hipotonik'
        ? vars.hucre === 'bitki'
          ? 'TURGOR (Çeper korur)'
          : 'Aşırı Şişme / Hemoliz Riski'
        : env.id === 'hipertonik'
          ? 'PLAZMOLİZ (Büzülme)'
          : 'DİNAMİK DENGE'

    ctx.fillStyle = env.id === 'hipotonik' ? '#34d399' : env.id === 'hipertonik' ? '#fb7185' : '#7dd3fc'
    ctx.font = '700 12px "JetBrains Mono", monospace'
    ctx.fillText(stateTxt, 432, 304)
    ctx.fillStyle = '#d4d4d8'
    ctx.font = '600 11px Inter, system-ui'
    ctx.fillText(env.desc, 24, H - 16)
  })

  return (
    <div className="canvas-frame">
      <canvas ref={ref} width={680} height={365} className="lab-canvas" aria-label="Osmoz ve difüzyon simülasyonu" />
    </div>
  )
}

export default function LabOsmoz({ nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const [vars, setVars] = useState({ ortam: 'hipotonik', hucre: 'bitki' })
  const env = ENVS.find((e) => e.id === vars.ortam) ?? ENVS[0]

  return (
    <LabShell
      labId="lab_osmoz"
      nodeId={nodeId}
      reportEvents={reportEvents ?? Boolean(nodeId)}
      title="Hücre Zarından Geçiş: Osmoz & Difüzyon"
      subtitle="Biyoloji (9. Sınıf) & Fen · Seçici Geçirgen Zar ve Homeostazi"
      intro="Hipotonik, izotonik ve hipertonik ortamları seçerek su moleküllerinin yarı geçirgen zardan geçiş yönünü ve bitki/hayvan hücresindeki turgor-plazmoliz değişimini gözlemle."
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
          <OsmosisCanvas vars={vars} />
          <div className="controls-deck">
            <div className="control-group">
              <label><span>Dış Ortam Derişimi</span></label>
              <div className="stack-sm">
                {ENVS.map((e) => (
                  <button
                    key={e.id}
                    className={vars.ortam === e.id ? 'primary' : 'ghost'}
                    onClick={() => setVars((s) => ({ ...s, ortam: e.id }))}
                  >
                    {e.ad}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label><span>Hücre Tipi</span></label>
              <div className="toolbar" style={{ gap: 8 }}>
                <button
                  className={vars.hucre === 'bitki' ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, hucre: 'bitki' }))}
                >
                  Bitki Hücresi
                </button>
                <button
                  className={vars.hucre === 'hayvan' ? 'primary' : 'ghost'}
                  onClick={() => setVars((s) => ({ ...s, hucre: 'hayvan' }))}
                >
                  Hayvan Hücresi
                </button>
              </div>
            </div>

            <div className="banner info" style={{ padding: '10px 12px', fontSize: '0.86em' }}>
              <span>{env.desc}</span>
            </div>
          </div>
        </div>
      )}
    </LabShell>
  )
}
