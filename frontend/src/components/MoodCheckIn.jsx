import { HeartPulse, X } from 'lucide-react'
import { useState } from 'react'
import { wellbeingService } from '../services/wellbeingService.js'

const SCALES = [
  { key: 'energy', title: 'Enerjin nasıl?', low: 'Çok yorgun', high: 'Enerjik', emoji: ['😴', '🥱', '😐', '🙂', '😃'] },
  { key: 'stress', title: 'Bugün ne kadar stresli ya da kaygılısın?', low: 'Sakin', high: 'Çok stresli', emoji: ['😌', '🙂', '😐', '😟', '😰'] },
  { key: 'motivation', title: 'Çalışmak için motivasyonun?', low: 'Hiç yok', high: 'Çok yüksek', emoji: ['😞', '😕', '😐', '🙂', '🤩'] },
]

/** 10 saniyelik isteğe bağlı günlük duygu check-in'i (gözlemsel; teşhis değildir). */
export default function MoodCheckIn({ studentId, onClose }) {
  const [v, setV] = useState({})
  const done = SCALES.every((s) => v[s.key])
  function save() {
    wellbeingService.addCheckIn(studentId, v)
    onClose()
  }
  return (
    <div className="onboarding" role="dialog" aria-modal="true" aria-label="Günlük duygu check-in">
      <div className="onboarding-card">
        <div className="toolbar">
          <h2 style={{ margin: 0 }}><HeartPulse size={20} /> Bugün nasılsın?</h2>
          <span className="spacer" />
          <button className="ghost" onClick={onClose} aria-label="Kapat"><X size={16} /></button>
        </div>
        <p className="muted small">İsteğe bağlı, 10 saniye sürer. Cevapların seni değerlendirmek için değil, sana daha iyi destek olmak için.</p>
        {SCALES.map((s) => (
          <fieldset key={s.key} className="mood-set">
            <legend>{s.title}</legend>
            <div className="mood-row">
              {s.emoji.map((e, i) => (
                <button key={i} type="button" className={`mood-btn ${v[s.key] === i + 1 ? 'selected' : ''}`} aria-pressed={v[s.key] === i + 1}
                  aria-label={`${s.title} ${i + 1} / 5`} onClick={() => setV((o) => ({ ...o, [s.key]: i + 1 }))}>{e}</button>
              ))}
            </div>
            <div className="mood-ends muted small"><span>{s.low}</span><span>{s.high}</span></div>
          </fieldset>
        ))}
        <button className="primary big" disabled={!done} onClick={save}>Kaydet</button>
      </div>
    </div>
  )
}
