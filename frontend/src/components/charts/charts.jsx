// Bağımlılıksız inline SVG grafikler (çizgi, radar, çubuk). Responsive: viewBox + width:100%.
const GRID = 'rgba(255,255,255,.12)', TEXT = 'rgba(255,255,255,.65)'

/** series: [{ name, color, values:number[] }], labels: x etiketleri (aynı uzunlukta). */
export function LineChart({ series, labels, min = 0, max = 100, unit = '', height = 220, label }) {
  const W = 600, H = height, L = 36, R = 12, T = 12, B = 28
  const n = labels.length
  const x = (i) => L + (n <= 1 ? 0 : (i / (n - 1)) * (W - L - R))
  const y = (v) => T + (1 - (v - min) / (max - min)) * (H - T - B)
  const ticks = 4
  const step = Math.max(1, Math.ceil(n / 7))
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} style={{ width: '100%', height: 'auto', display: 'block' }}>
      {Array.from({ length: ticks + 1 }, (_, k) => {
        const v = min + ((max - min) * k) / ticks
        return <g key={k}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={GRID} /><text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill={TEXT}>{Math.round(v)}{unit}</text></g>
      })}
      {labels.map((lb, i) => (i % step === 0 || i === n - 1) && <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10.5" fill={TEXT}>{lb}</text>)}
      {series.map((s) => (
        <g key={s.name}>
          <polyline fill="none" stroke={s.color} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
          {n <= 14 && s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill={s.color} />)}
        </g>
      ))}
    </svg>
  )
}

export function Legend({ items }) {
  return <div className="chart-legend">{items.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}</div>
}

/** axes: [{ label, value (0-100) }] */
export function RadarChart({ axes, color = '#6366f1', size = 260, label }) {
  const c = size / 2, R = size / 2 - 38, n = axes.length
  const pt = (i, r) => [c + r * Math.sin((2 * Math.PI * i) / n), c - r * Math.cos((2 * Math.PI * i) / n)]
  const poly = (r) => axes.map((_, i) => pt(i, r).join(',')).join(' ')
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} style={{ width: '100%', maxWidth: size, height: 'auto', display: 'block', margin: '0 auto' }}>
      {[0.25, 0.5, 0.75, 1].map((f) => <polygon key={f} points={poly(R * f)} fill="none" stroke={GRID} />)}
      {axes.map((a, i) => {
        const [x, y] = pt(i, R), [lx, ly] = pt(i, R + 22)
        return <g key={a.label}><line x1={c} y1={c} x2={x} y2={y} stroke={GRID} /><text x={lx} y={ly + 4} textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor">{a.label} %{a.value}</text></g>
      })}
      <polygon points={axes.map((a, i) => pt(i, (R * a.value) / 100).join(',')).join(' ')} fill={color} fillOpacity=".28" stroke={color} strokeWidth="3" strokeLinejoin="round" />
      {axes.map((a, i) => { const [x, y] = pt(i, (R * a.value) / 100); return <circle key={a.label} cx={x} cy={y} r="4.5" fill={color} /> })}
    </svg>
  )
}

/** items: [{ name, pct }] yatay çubuklar */
export function BarChart({ items, color = '#22c55e', label }) {
  return (
    <div role="img" aria-label={label} className="bar-chart">
      {items.map((it) => (
        <div key={it.name} className="bar-row">
          <span className="bar-name">{it.name}</span>
          <span className="bar-track"><span className="bar-fill" style={{ width: `${it.pct}%`, background: it.pct < 50 ? '#f59e0b' : color }} /></span>
          <b>%{it.pct}</b>
        </div>
      ))}
    </div>
  )
}
