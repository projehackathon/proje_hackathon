import ShapeToken from './ShapeToken.jsx'

/** rows×cols matris. cells: satır sıralı dizi; null = eksik parça ("?"). Tek SVG, taşmaz: genişliğe göre ölçeklenir. */
export default function MatrixGrid({ rows, cols, cells, label, max = 360 }) {
  const S = 100, G = 8
  const w = cols * S + (cols + 1) * G, h = rows * S + (rows + 1) * G
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: max, height: 'auto', display: 'block' }}>
      <rect x="0" y="0" width={w} height={h} rx="14" fill="#FAFAF9" stroke="#D6D3D1" />
      {cells.map((c, i) => {
        const x = G + (i % cols) * (S + G), y = G + Math.floor(i / cols) * (S + G)
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect width={S} height={S} rx="10" fill={c ? '#FFFFFF' : '#EFECE8'} stroke={c ? '#E7E5E4' : '#78716C'} strokeDasharray={c ? undefined : '6 5'} strokeWidth="2" />
            {c ? <ShapeToken c={c} /> : <text x="50" y="64" textAnchor="middle" fontSize="44" fontWeight="800" fill="#57534E">?</text>}
          </g>
        )
      })}
    </svg>
  )
}
