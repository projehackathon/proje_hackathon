// Aynı konunun üç öğrenme biçimi için sunum bileşenleri: görsel (kavram haritası, kartlar, soru görseli),
// işitsel (sesli anlatım, hatırlatıcı) ve sözel (terimler, neden-sonuç). Veri yoksa hiçbir şey çizmez.

/** Kavram haritası: kavramlar renkli kutular, ilişkiler "A —etiket→ B" satırları. Dar ekranda da okunur. */
export function ConceptMap({ map }) {
  const nodes = map?.dugumler ?? []
  if (nodes.length < 2) return null
  const idx = Object.fromEntries(nodes.map((n, i) => [n, i % 6]))
  const edges = (map.baglar ?? []).filter((e) => e.kaynak in idx && e.hedef in idx && e.kaynak !== e.hedef)
  const Chip = ({ n }) => <span className={`ch-chip c${idx[n]}`}>{n}</span>
  return (
    <figure className="ch-map" aria-label={`Kavram haritası: ${nodes.join(', ')}`}>
      <figcaption>🗺️ Kavram haritası</figcaption>
      <div className="ch-chips">{nodes.map((n) => <Chip key={n} n={n} />)}</div>
      <ul className="ch-rel">
        {edges.map((e, i) => (
          <li key={i}><Chip n={e.kaynak} /><span className="ch-arrow">— {e.etiket} →</span><Chip n={e.hedef} /></li>
        ))}
      </ul>
    </figure>
  )
}

export function CardGrid({ cards }) {
  if (!cards?.length) return null
  return (
    <div className="ch-cards">
      {cards.map((c, i) => (
        <div key={i} className="ch-card">
          <span className="ch-emoji" aria-hidden="true">{c.ikon}</span>
          <strong>{c.baslik}</strong>
          <span>{c.metin}</span>
        </div>
      ))}
    </div>
  )
}

/** Soru görseli: tablo, çubuk grafik, sayı doğrusu ya da adımlar. */
export function QuestionVisual({ v }) {
  if (!v) return null
  let body = null
  if (v.tur === 'tablo') {
    body = (
      <table className="ch-table">
        <thead><tr>{v.basliklar.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{v.satirlar.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    )
  } else if (v.tur === 'cubuk') {
    const max = Math.max(...v.degerler, 1)
    const bw = 300 / v.degerler.length
    body = (
      <svg viewBox="0 0 340 190" role="img" aria-label={`${v.baslik}: ${v.etiketler.map((e, i) => `${e} ${v.degerler[i]}`).join(', ')}`}>
        <line x1="20" y1="160" x2="330" y2="160" className="ch-axis" />
        {v.degerler.map((d, i) => {
          const h = (d / max) * 130
          const x = 25 + i * bw
          return (
            <g key={i}>
              <rect x={x + bw * 0.15} y={160 - h} width={bw * 0.7} height={h} className="ch-bar" rx="3" />
              <text x={x + bw / 2} y={155 - h} textAnchor="middle" className="ch-val">{d}</text>
              <text x={x + bw / 2} y="177" textAnchor="middle">{v.etiketler[i]}</text>
            </g>
          )
        })}
        {v.birim && <text x="330" y="188" textAnchor="end" className="ch-unit">({v.birim})</text>}
      </svg>
    )
  } else if (v.tur === 'sayi_dogrusu') {
    const sx = (x) => 25 + ((x - v.min) / (v.max - v.min)) * 290
    body = (
      <svg viewBox="0 0 340 90" role="img" aria-label={`${v.baslik}: ${v.isaretler.map((m) => `${m.etiket} ${m.deger}`).join(', ')}`}>
        <line x1="20" y1="50" x2="320" y2="50" className="ch-axis" markerEnd="url(#ch-arrow2)" />
        <text x={sx(v.min)} y="72" textAnchor="middle">{v.min}</text>
        <text x={sx(v.max)} y="72" textAnchor="middle">{v.max}</text>
        {v.isaretler.map((m, i) => (
          <g key={i}>
            <circle cx={sx(m.deger)} cy="50" r="5" className="ch-dot" />
            <text x={sx(m.deger)} y="34" textAnchor="middle">{m.etiket}</text>
          </g>
        ))}
      </svg>
    )
  } else if (v.tur === 'adimlar') {
    body = <ol className="ch-steps">{v.adimlar.map((a, i) => <li key={i}>{a}</li>)}</ol>
  }
  if (!body) return null
  return (
    <figure className="ch-visual">
      <figcaption>{v.baslik}</figcaption>
      {body}
    </figure>
  )
}

export function TermList({ terms }) {
  if (!terms?.length) return null
  return (
    <dl className="ch-terms">
      {terms.map((t) => (
        <div key={t.terim}><dt>{t.terim}</dt><dd>{t.tanim}</dd></div>
      ))}
    </dl>
  )
}
