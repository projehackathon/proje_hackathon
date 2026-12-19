import { Hourglass } from 'lucide-react'
import { tierLabel } from '../utils/grade.js'

/** İçeriği henüz olmayan alan için hata yerine kademeye uygun "Yakında" kartı + örnek önizleme. */
export default function ComingSoon({ grade, title, preview = [] }) {
  const little = grade <= 4
  return (
    <div className="coming-soon">
      <Hourglass size={little ? 40 : 28} />
      <h3>{little ? `${title} çok yakında! 🚀` : `${title}: Hazırlanıyor`}</h3>
      <p className="muted">{grade}. sınıf · {tierLabel(grade)} için bu bölüm üzerinde çalışıyoruz.</p>
      {preview.length > 0 && (
        <ul className="cs-preview" aria-label="Örnek önizleme">
          {preview.map((p) => <li key={p}>{p}</li>)}
        </ul>
      )}
    </div>
  )
}
