import { useId } from 'react'
import { COLORS } from './cell.js'

const PATHS = {
  circle: (p) => <circle cx="50" cy="50" r="30" {...p} />,
  square: (p) => <rect x="20" y="20" width="60" height="60" rx="3" {...p} />,
  triangle: (p) => <polygon points="50,16 84,78 16,78" {...p} />,
  diamond: (p) => <polygon points="50,14 86,50 50,86 14,50" {...p} />,
  arrow: (p) => <polygon points="50,12 82,48 62,48 62,86 38,86 38,48 18,48" {...p} />,
}

/** Tek şekil jetonu. 100x100 koordinat sistemi; dolgu: empty | half | full; döndürme: derece; adet: 1-3. */
function Token({ c, cx = 50, scale = 1, id }) {
  const color = COLORS[c.color] ?? COLORS.blue
  const draw = PATHS[c.shape]
  const common = { stroke: color, strokeWidth: 5, strokeLinejoin: 'round' }
  const t = `translate(${cx} 50) scale(${scale}) rotate(${c.rot}) translate(-50 -50)`
  return (
    <g transform={t}>
      {c.fill === 'half' && (
        <clipPath id={id}><rect x="0" y="0" width="50" height="100" /></clipPath>
      )}
      {draw({ ...common, fill: c.fill === 'full' ? color : 'none' })}
      {c.fill === 'half' && <g clipPath={`url(#${id})`}>{draw({ ...common, fill: color })}</g>}
    </g>
  )
}

export default function ShapeToken({ c }) {
  const uid = useId().replace(/:/g, '')
  if (c.shape === 'dots') {
    const pos = [[33, 33], [67, 33], [33, 67], [67, 67]]
    return (
      <g>
        {pos.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="12" stroke={COLORS.slate} strokeWidth="4" fill={c.marks[i] ? COLORS[c.color] ?? COLORS.blue : 'none'} />
        ))}
      </g>
    )
  }
  if (c.shape === 'heights') {
    return (
      <g fontFamily="system-ui, sans-serif" fontWeight="700" textAnchor="middle">
        {c.heights.flatMap((row, r) => row.map((h, k) => (
          <g key={`${r}${k}`}>
            <rect x={14 + k * 25} y={14 + r * 25} width="23" height="23" rx="3" fill={h ? '#1e3a8a' : 'none'} stroke={COLORS.slate} strokeWidth="2" />
            <text x={25.5 + k * 25} y={31 + r * 25} fontSize="14" fill={h ? '#fff' : COLORS.slate}>{h}</text>
          </g>
        )))}
      </g>
    )
  }
  if (c.shape === 'pips') {
    // n adet nokta, 4x4 ızgarada (sayıyı rakam olmadan, görsel olarak gösterir)
    const n = Math.max(0, Math.min(16, c.n))
    return (
      <g>
        {Array.from({ length: n }, (_, i) => (
          <circle key={i} cx={20 + (i % 4) * 20} cy={20 + Math.floor(i / 4) * 20} r="7" fill={COLORS[c.color] ?? COLORS.blue} />
        ))}
      </g>
    )
  }
  if (c.shape === 'bars') {
    const max = 4
    return (
      <g>
        <line x1="12" y1="86" x2="88" y2="86" stroke={COLORS.slate} strokeWidth="3" />
        {c.heights.map((h, i) => (
          <rect key={i} x={20 + i * 24} y={86 - (h / max) * 70} width="18" height={(h / max) * 70} rx="2" fill={COLORS.blue} />
        ))}
      </g>
    )
  }
  const n = Math.max(1, Math.min(3, c.count))
  const scale = n === 1 ? 1 : n === 2 ? 0.58 : 0.42
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <Token key={i} c={c} id={`${uid}-${i}`} scale={scale} cx={n === 1 ? 50 : 50 + (i - (n - 1) / 2) * (100 / n)} />
      ))}
    </g>
  )
}
