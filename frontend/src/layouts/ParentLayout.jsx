// Ebeveyn kabuğu. FAZ 1: yalnızca bağlı öğrenciyi gösterir; grafikler FAZ 4, sohbet FAZ 5.
import { Link2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getStudent } from '../api.js'
import ProfileSummary from '../components/ProfileSummary.jsx'
import { useAuth } from '../auth/useAuth.js'
import { authService } from '../services/authService.js'
import RoleLayout from './RoleLayout.jsx'

export default function ParentLayout() {
  const { account } = useAuth()
  const [tick, setTick] = useState(0)
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const students = authService.linkedStudents(account.id) // yalnızca bağlı çocuklar
  const [data, setData] = useState({})

  useEffect(() => {
    students.forEach((s) => getStudent(s.studentId).then((d) => setData((o) => ({ ...o, [s.id]: d }))).catch(() => {}))
  }, [tick]) // eslint-disable-line react-hooks/exhaustive-deps

  function link(e) {
    e.preventDefault()
    try { authService.linkByCode(account.id, code); setErr(''); setCode(''); setTick((t) => t + 1) } catch (x) { setErr(x.message) }
  }

  return (
    <RoleLayout nav={[{ id: 'ozet', label: 'Özet' }]} active="ozet" onNav={() => {}}>
      <section className="card stack">
        <h2>Çocuklarım</h2>
        {students.map((s) => (
          <div key={s.id} className="demo-account static">
            <span className="avatar" aria-hidden="true">{s.name.charAt(0)}</span>
            <span className="demo-meta">
              <strong>{s.fullName}</strong>
              <small>{s.sinif}. sınıf{data[s.id] ? ` · güncel risk ${Number(data[s.id].risk).toFixed(2)}` : ''}</small>
            </span>
          </div>
        ))}
        {students.map((s) => <ProfileSummary key={s.id} studentId={s.id} name={s.name} />)}
        <form className="link-form" onSubmit={link}>
          <Link2 size={16} />
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Öğrenci eşleşme kodu (örn. AYSE-2026)" aria-label="Eşleşme kodu" />
          <button className="primary" disabled={!code.trim()}>Eşleştir</button>
        </form>
        {err && <p className="banner warn">{err}</p>}
        <p className="muted small">Akademik ve iyi oluş grafikleri bir sonraki fazda eklenecek.</p>
      </section>
    </RoleLayout>
  )
}
