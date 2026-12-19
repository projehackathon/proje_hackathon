/** Ritim çubukları: 1 = vuruş (dolu çubuk), 0 = sessizlik. Erişilebilir görsel ritim modu için de kullanılır. */
export function RhythmBars({ pattern, active = -1 }) {
  const w = pattern.length * 22
  return (
    <svg viewBox={`0 0 ${w} 40`} style={{ width: '100%', maxWidth: pattern.length * 26, height: 'auto' }} aria-hidden="true">
      {pattern.map((hit, i) => (
        <rect key={i} x={i * 22 + 2} y={hit ? 4 : 28} width="18" height={hit ? 32 : 8} rx="3"
          fill={hit ? (i === active ? '#a5b4fc' : '#6366f1') : 'rgba(255,255,255,.2)'} />
      ))}
    </svg>
  )
}

/** Ses yönü eğrisi: düzeyler 1 (ince değil, kalın) … 3 (ince/tiz). Çizgi + noktalar. */
export function ContourCard({ levels }) {
  const step = 100 / (levels.length + 1)
  const pts = levels.map((l, i) => [step * (i + 1), 84 - l * 22])
  return (
    <svg viewBox="0 0 100 100" style={{ width: '100%', maxWidth: 110, height: 'auto' }} aria-hidden="true">
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#6366f1" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" fill="#a5b4fc" />)}
    </svg>
  )
}

/** Süreli ton çubukları (yükseklik = perde, genişlik = süre). */
export function ToneBars({ tones, active = -1 }) {
  const total = tones.reduce((a, t) => a + t.d + (t.gap ?? 60), 0)
  const starts = tones.reduce((acc, t, i) => [...acc, i ? acc[i - 1] + ((tones[i - 1].d + (tones[i - 1].gap ?? 60)) / total) * 196 : 0], [])
  return (
    <svg viewBox="0 0 200 60" style={{ width: '100%', maxWidth: 360, height: 'auto' }} aria-hidden="true">
      {tones.map((t, i) => {
        const w = Math.max(4, (t.d / total) * 196), y = 54 - Math.min(48, ((t.f - 200) / 400) * 48 + 6)
        return <rect key={i} x={starts[i] + 2} y={y} width={w} height={54 - y} rx="2" fill={i === active ? '#a5b4fc' : '#6366f1'} />
      })}
    </svg>
  )
}
