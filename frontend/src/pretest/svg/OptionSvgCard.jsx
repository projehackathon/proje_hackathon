import { optionAlt } from './optionAlt.js'
import ShapeToken from './ShapeToken.jsx'
import { ContourCard, RhythmBars } from './AudioOptions.jsx'

/** Seçenek içeriği: metin | tek hücre | hücre dizisi | ritim çubukları | ses eğrisi. */
export function OptionBody({ opt }) {
  if (typeof opt === 'string') return <span className="opt-text">{opt}</span>
  if (opt.rhythm) return <RhythmBars pattern={opt.rhythm} />
  if (opt.contour) return <ContourCard levels={opt.contour} />
  const list = opt.cells ?? [opt.cell]
  const w = list.length * 100
  return (
    <svg viewBox={`0 0 ${w} 100`} style={{ width: '100%', maxWidth: list.length * 96, height: 'auto' }} aria-hidden="true">
      {list.map((c, i) => <g key={i} transform={`translate(${i * 100} 0)`}><ShapeToken c={c} /></g>)}
    </svg>
  )
}

export default function OptionSvgCard({ index, opt, selected, onSelect }) {
  return (
    <button type="button" role="radio" aria-checked={selected} aria-label={`${'ABCD'[index]}: ${optionAlt(opt)}`}
      className={`opt-card ${selected ? 'selected' : ''}`} onClick={onSelect}>
      <span className="opt-letter">{'ABCD'[index]}</span>
      <span className="opt-body"><OptionBody opt={opt} /></span>
    </button>
  )
}
