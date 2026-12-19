import ShapeToken from './ShapeToken.jsx'

/** rows×cols matris. cells: satır sıralı dizi; null = eksik parça ("?"). Tek SVG, taşmaz: genişliğe göre ölçeklenir. */
export default function MatrixGrid({ rows, cols, cells, label, max = 360 }) {
  const S = 100, G = 8
  const w = cols * S + (cols + 1) * G, h = rows * S + (rows + 1) * G
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: max, height: 'auto', display: 'block' }}>
      <rect x="0" y="0" width={w} height={h} rx="14" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.16)" />
      {cells.map((c, i) => {
        const x = G + (i % cols) * (S + G), y = G + Math.floor(i / cols) * (S + G)
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect width={S} height={S} rx="10" fill={c ? 'rgba(255,255,255,.06)' : 'rgba(99,102,241,.18)'} stroke={c ? 'rgba(255,255,255,.12)' : '#6366f1'} strokeDasharray={c ? undefined : '6 5'} strokeWidth="2" />
            {c ? <ShapeToken c={c} /> : <text x="50" y="64" textAnchor="middle" fontSize="44" fontWeight="800" fill="#818cf8">?</text>}
          </g>
        )
      })}
    </svg>
  )
}
