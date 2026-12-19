import { useEffect, useState } from 'react'
import { CHANNELS } from '../pretest/bank/index.js'
import { pretestService } from '../services/pretestService.js'

/** Öğrencinin son Bilişsel Eğilim ve Öğrenme Profili özeti (ebeveyn/öğretmen panelleri; test bitince canlı güncellenir). */
export default function ProfileSummary({ studentId, name }) {
  const [last, setLast] = useState(() => pretestService.latest(studentId))
  useEffect(() => {
    const on = () => setLast(pretestService.latest(studentId))
    window.addEventListener('mg:pretest', on)
    window.addEventListener('storage', on)
    return () => { window.removeEventListener('mg:pretest', on); window.removeEventListener('storage', on) }
  }, [studentId])
  if (!last) return <p className="muted small">{name}: henüz Öğrenme Profili testi çözülmedi.</p>
  const dom = last.dominant === 'dengeli' ? 'Dengeli profil' : `${CHANNELS[last.dominant]} baskın`
  return (
    <p className="small">
      <b>{name}</b> · Öğrenme Profili: <b>{dom}</b> (Görsel %{last.channels.visual.pct}, İşitsel %{last.channels.audio.pct}, Sözel %{last.channels.verbal.pct}) · {new Date(last.at).toLocaleDateString('tr-TR')}
    </p>
  )
}
