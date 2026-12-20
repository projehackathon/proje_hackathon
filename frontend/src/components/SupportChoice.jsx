import { ArrowRight, FlaskConical, Pause, Undo2 } from 'lucide-react'
import { useEffect, useState } from 'react'

const BREAK_S = 120

/** Zorlanma anında öğrenciye seçenek sunar: kolay adım, kısa mola, deney, ya da konuya dönüş. Risk sayısı gösterilmez. */
export default function SupportChoice({ transition, lab, onEasy, onLab, onKeep }) {
  const [left, setLeft] = useState(null) // null: mola yok
  useEffect(() => {
    if (left === null || left <= 0) return
    const t = setTimeout(() => setLeft((v) => v - 1), 1000)
    return () => clearTimeout(t)
  }, [left])

  if (left !== null)
    return (
      <div className="stack center">
        <h2>Kısa mola 🌿</h2>
        <div className="breath" aria-hidden="true" />
        <p className="ozet">Yavaşça nefes al, omuzlarını bırak. Süre dolunca ya da hazır olduğunda devam edebilirsin.</p>
        <p className="mono" aria-live="polite">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
        <button className="primary big" onClick={() => setLeft(null)}>Hazırım <ArrowRight size={17} /></button>
      </div>
    )
  return (
    <div className="stack">
      <h2>Hadi önce şunu toparlayalım 💪</h2>
      <p className="ozet">
        Biraz zorlandığını fark ettik, bu çok normal. Nasıl devam etmek istersin? Önce <b>{transition.node_name}</b> konusuna kısaca bakabiliriz.
      </p>
      {transition.reason && <p className="muted small">{transition.reason}</p>}
      <div className="support-grid">
        <button className="primary big" onClick={onEasy}>Kolay adımla devam <ArrowRight size={17} /></button>
        {lab && <button className="ghost big" onClick={onLab}><FlaskConical size={17} /> Deneyle öğren: {lab.shortTitle ?? lab.title}</button>}
        <button className="ghost big" onClick={() => setLeft(BREAK_S)}><Pause size={17} /> 2 dakika mola</button>
        <button className="ghost" onClick={onKeep}><Undo2 size={16} /> Şimdi değil, konuma döneyim</button>
      </div>
    </div>
  )
}
