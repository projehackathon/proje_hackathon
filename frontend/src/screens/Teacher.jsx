// TODO(Kişi B): Öğretmen paneli. getTeacherOverview() → { students: [{ student_id, risk, level, emotion, current_node_name, explanation }] }
// Riske göre sıralı gelir. Kırmızı satırlarda 'explanation' cümlesini büyük göster. 3-5 sn'de bir yenile.
import { useEffect, useState } from 'react'
import { getTeacherOverview } from '../api.js'

export default function Teacher() {
  const [rows, setRows] = useState([])
  useEffect(() => {
    const load = () => getTeacherOverview().then((d) => setRows(d.students)).catch(() => {})
    load()
    const t = setInterval(load, 3000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="card">
      <h2>Öğretmen Paneli</h2>
      <table>
        <thead><tr><th>Öğrenci</th><th>Risk</th><th>Duygu</th><th>Konu</th><th>Açıklama</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.student_id} className={r.level}>
              <td>{r.student_id}</td><td>{r.risk}</td><td>{r.emotion}</td><td>{r.current_node_name}</td><td>{r.explanation ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
