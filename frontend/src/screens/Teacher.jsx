// Öğretmen Paneli: canlı KPI kartları, risk dağılım çubuğu, sınıf/ders filtreleri, 3 sn yenileme ve POST /demo/seed.
import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { getCatalog, getTeacherOverview, seedDemo } from '../api.js'
import { ErrorBox } from '../components.jsx'

const LEVEL = {
  red: ['Yüksek', 'dot-red'],
  yellow: ['Orta', 'dot-yellow'],
  green: ['Düşük', 'dot-green'],
}
const EMO = {
  kaygı: '😟 Kaygı',
  bıkkınlık: '😴 Bıkkınlık',
  kafa_karışıklığı: '😐 Kafa karışıklığı',
  motivasyonlu: '🙂 Motivasyonlu',
  nötr: 'Nötr',
}

export default function Teacher() {
  const [rows, setRows] = useState([])
  const [catalog, setCatalog] = useState(null)
  const [sinif, setSinif] = useState('')
  const [ders, setDers] = useState('')
  const [error, setError] = useState(null)
  const [updated, setUpdated] = useState(null)
  const [seeding, setSeeding] = useState(false)

  useEffect(() => {
    getCatalog().then(setCatalog).catch(() => {})
  }, [])

  useEffect(() => {
    let alive = true
    const load = () =>
      getTeacherOverview({ sinif, ders_id: ders })
        .then((d) => {
          if (!alive) return
          setRows(d.students ?? [])
          setError(null)
          setUpdated(new Date())
        })
        .catch((e) => alive && setError(e))
    load()
    const t = setInterval(load, 3000)
    return () => {
      alive = false
      clearInterval(t)
    }
  }, [sinif, ders])

  async function seed() {
    setSeeding(true)
    try {
      await seedDemo()
      setRows((await getTeacherOverview({ sinif, ders_id: ders })).students ?? [])
    } catch (e) {
      setError(e)
    } finally {
      setSeeding(false)
    }
  }

  const dersler = catalog
    ? [
        ...new Map(
          catalog.siniflar
            .filter((s) => !sinif || String(s.sinif) === sinif)
            .flatMap((s) => s.dersler)
            .map((d) => [d.ders_id, d]),
        ).values(),
      ]
    : []

  const counts = {
    total: rows.length,
    red: rows.filter((r) => r.level === 'red').length,
    yellow: rows.filter((r) => r.level === 'yellow').length,
    green: rows.filter((r) => r.level === 'green').length,
  }

  return (
    <div className="stack teacher">
      <div className="card stack">
        <div className="toolbar">
          <div>
            <h2 style={{ margin: 0 }}>Öğretmen Paneli</h2>
            <small className="muted">Öğrenci kopma riski, duygu durumu ve anlık müdahale önerileri</small>
          </div>
          <span className="spacer" />
          <button className="primary" onClick={seed} disabled={seeding}>
            <Download size={16} /> {seeding ? 'Yükleniyor…' : 'Demo Verisi Yükle'}
          </button>
        </div>

        <div className="kpi-grid">
          <div className="kpi">
            <span className="kpi-label muted small">Toplam Öğrenci</span>
            <strong>{counts.total}</strong>
          </div>
          <div className="kpi kpi-red">
            <span className="kpi-label small"><span className="dot dot-red" />Yüksek Risk</span>
            <strong>{counts.red}</strong>
          </div>
          <div className="kpi kpi-yellow">
            <span className="kpi-label small"><span className="dot dot-yellow" />Orta Risk</span>
            <strong>{counts.yellow}</strong>
          </div>
          <div className="kpi kpi-green">
            <span className="kpi-label small"><span className="dot dot-green" />İyi Durumda</span>
            <strong>{counts.green}</strong>
          </div>
        </div>

        {counts.total > 0 && (
          <div className="dist-bar" aria-label="Risk dağılımı">
            <span style={{ width: `${(counts.red / counts.total) * 100}%`, background: '#ef4444' }} />
            <span style={{ width: `${(counts.yellow / counts.total) * 100}%`, background: '#f59e0b' }} />
            <span style={{ width: `${(counts.green / counts.total) * 100}%`, background: '#10b981' }} />
          </div>
        )}

        <div className="toolbar">
          <label className="toolbar" style={{ gap: 8 }}>
            <span className="muted small">Sınıf</span>
            <select value={sinif} onChange={(e) => { setSinif(e.target.value); setDers('') }}>
              <option value="">Tümü</option>
              {Array.from({ length: 12 }, (_, k) => (
                <option key={k + 1} value={String(k + 1)}>
                  {k + 1}. Sınıf
                </option>
              ))}
            </select>
          </label>
          <label className="toolbar" style={{ gap: 8 }}>
            <span className="muted small">Ders</span>
            <select value={ders} onChange={(e) => setDers(e.target.value)}>
              <option value="">Tümü</option>
              {dersler.map((d) => (
                <option key={d.ders_id} value={d.ders_id}>
                  {d.ders_adi}
                </option>
              ))}
            </select>
          </label>
          <span className="spacer" />
          {updated && (
            <span className="muted small">
              <span className="live-dot" aria-hidden="true" />
              Canlı · 3 sn&apos;de bir yenileniyor ({updated.toLocaleTimeString('tr-TR')})
            </span>
          )}
        </div>

        <ErrorBox error={error} />

        {rows.length === 0 ? (
          <p className="muted">Henüz öğrenci yok. &quot;Demo Verisi Yükle&quot; düğmesiyle örnek sınıfı getirebilirsin.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Öğrenci</th>
                  <th>Risk</th>
                  <th>Duygu</th>
                  <th>Sınıf / Ders</th>
                  <th>Konu</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <FragmentRow key={r.student_id} r={r} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function FragmentRow({ r }) {
  const [label, dot] = LEVEL[r.level] ?? [r.level, 'dot-green']
  return (
    <>
      <tr className={r.level}>
        <td><b>{r.student_id}</b></td>
        <td>
          <span className="kpi-label">
            <span className={`dot ${dot}`} />
            {label} <small className="mono">({Number(r.risk).toFixed(2)})</small>
          </span>
        </td>
        <td>{EMO[r.emotion] ?? r.emotion}</td>
        <td>
          {r.sinif ? `${r.sinif}. sınıf` : '—'}
          {r.ders_adi || r.ders_id ? ` · ${r.ders_adi ?? r.ders_id}` : ''}
        </td>
        <td>{r.current_node_name ?? r.current_node ?? '—'}</td>
      </tr>
      {r.explanation && (
        <tr className={`${r.level} explain-row`}>
          <td colSpan={5} className={r.level === 'red' ? 'explain-big' : 'explain'}>
            {r.explanation}
          </td>
        </tr>
      )}
    </>
  )
}
