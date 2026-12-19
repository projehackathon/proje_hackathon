// Öğretmen paneli: GET /teacher/overview?sinif=&ders_id= → riske göre sıralı öğrenciler (3 sn'de bir).
// Önce özet kartları ve açıklanabilir uyarılar ("bilgi eksiği değil, kaygı"), sonra tüm sınıf. "Demo verisi" → POST /demo/seed.
import { Download, HeartHandshake, RefreshCw, TriangleAlert, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getCatalog, getTeacherOverview, seedDemo } from '../api.js'
import { Badge, Button, Card, ErrorBox, Progress, SubjectIcon } from '../components.jsx'
import { cx } from '../utils.js'

const LEVEL = { red: ['Yüksek risk', 'red'], yellow: ['Dikkat', 'amber'], green: ['İyi', 'green'] }
const EMO = { kaygı: '😟 Kaygı', bıkkınlık: '😴 Bıkkınlık', kafa_karışıklığı: '😐 Kafa karışıklığı', motivasyonlu: '🙂 Motivasyonlu', nötr: '—' }

function Kpi({ icon: Icon, label, value, tone }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <span className={cx('grid size-11 place-items-center rounded-xl', tone)}><Icon className="size-5" /></span>
      <div><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-extrabold text-slate-900">{value}</p></div>
    </Card>
  )
}

export default function Teacher() {
  const [rows, setRows] = useState([])
  const [catalog, setCatalog] = useState(null)
  const [sinif, setSinif] = useState('')
  const [ders, setDers] = useState('')
  const [error, setError] = useState(null)
  const [updated, setUpdated] = useState(null)
  const [seeding, setSeeding] = useState(false)

  useEffect(() => { getCatalog().then(setCatalog).catch(() => {}) }, [])
  useEffect(() => {
    let alive = true
    const load = () => getTeacherOverview({ sinif, ders_id: ders })
      .then((d) => { if (!alive) return; setRows(d.students ?? []); setError(null); setUpdated(new Date()) })
      .catch((e) => alive && setError(e))
    load()
    const t = setInterval(load, 3000)
    return () => { alive = false; clearInterval(t) }
  }, [sinif, ders])

  async function seed() {
    setSeeding(true)
    try { await seedDemo(); setRows((await getTeacherOverview({ sinif, ders_id: ders })).students ?? []) } catch (e) { setError(e) } finally { setSeeding(false) }
  }

  const dersler = catalog
    ? [...new Map(catalog.siniflar.filter((s) => !sinif || String(s.sinif) === sinif).flatMap((s) => s.dersler).map((d) => [d.ders_id, d])).values()]
    : []
  const alerts = rows.filter((r) => r.explanation)
  const red = rows.filter((r) => r.level === 'red').length
  const avg = rows.length ? rows.reduce((a, r) => a + r.risk, 0) / rows.length : 0
  const select = 'h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium outline-none focus:border-accent'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <p className="text-sm font-semibold text-accent">Öğretmen</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Sınıfım</h1>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <select className={select} value={sinif} onChange={(e) => { setSinif(e.target.value); setDers('') }} aria-label="Sınıf">
            <option value="">Tüm sınıflar</option>
            {Array.from({ length: 12 }, (_, k) => <option key={k + 1} value={String(k + 1)}>{k + 1}. sınıf</option>)}
          </select>
          <select className={select} value={ders} onChange={(e) => setDers(e.target.value)} aria-label="Ders">
            <option value="">Tüm dersler</option>
            {dersler.map((d) => <option key={d.ders_id} value={d.ders_id}>{d.ders_adi}</option>)}
          </select>
          <Button variant="secondary" onClick={seed} disabled={seeding}><Download className="size-4" />{seeding ? 'Yükleniyor…' : 'Demo verisi'}</Button>
        </div>
      </div>
      <ErrorBox error={error} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi icon={Users} label="Öğrenci" value={rows.length} tone="bg-slate-100 text-slate-600" />
        <Kpi icon={TriangleAlert} label="Yüksek risk" value={red} tone="bg-rose-100 text-rose-600" />
        <Kpi icon={HeartHandshake} label="Ortalama risk" value={avg.toFixed(2)} tone="bg-accent-soft text-accent" />
      </div>

      {alerts.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-bold text-slate-900">Şimdi ilgilenmen gerekenler</h2>
          {alerts.map((r) => (
            <Card key={r.student_id} className={cx('flex gap-4 border-l-4 p-5 animate-rise', r.level === 'red' ? 'border-l-rose-500' : 'border-l-amber-400')}>
              <span className={cx('grid size-11 shrink-0 place-items-center rounded-full font-extrabold text-white', r.level === 'red' ? 'bg-rose-500' : 'bg-amber-500')}>
                {r.student_id.slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-slate-900">{r.student_id}</b>
                  <Badge tone={LEVEL[r.level][1]}>{LEVEL[r.level][0]} · {r.risk.toFixed(2)}</Badge>
                  {r.emotion !== 'nötr' && <Badge>{EMO[r.emotion] ?? r.emotion}</Badge>}
                </div>
                <p className="mt-1.5 text-[15px] font-medium text-slate-800">{r.explanation}</p>
                <p className="mt-1 text-xs text-slate-500">{r.sinif}. sınıf · {r.ders_adi ?? r.ders_id} · {r.current_node_name}</p>
              </div>
            </Card>
          ))}
        </section>
      )}

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h2 className="font-bold text-slate-900">Tüm öğrenciler</h2>
          {updated && <span className="flex items-center gap-1 text-xs text-slate-400"><RefreshCw className="size-3" />canlı · {updated.toLocaleTimeString('tr-TR')}</span>}
        </div>
        {rows.length === 0 ? (
          <p className="p-8 text-center text-slate-500">Henüz öğrenci yok. <b>Demo verisi</b> ile örnek bir sınıf yükleyebilirsin.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((r) => (
              <li key={r.student_id} className="flex flex-wrap items-center gap-4 px-5 py-3">
                {r.ders_id ? <SubjectIcon dersId={r.ders_id} size="sm" /> : <span className="size-8" />}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">{r.student_id}</p>
                  <p className="truncate text-xs text-slate-500">{r.sinif ? `${r.sinif}. sınıf · ${r.ders_adi ?? r.ders_id} · ` : ''}{r.current_node_name ?? '—'}</p>
                </div>
                <span className="text-sm text-slate-600">{EMO[r.emotion] ?? r.emotion}</span>
                <div className="w-40">
                  <div className="mb-1 flex justify-between text-xs"><span className="font-semibold text-slate-600">{LEVEL[r.level][0]}</span><span className="text-slate-400">{r.risk.toFixed(2)}</span></div>
                  <Progress value={r.risk} className={r.level === 'red' ? '[&>div]:!bg-rose-500' : r.level === 'yellow' ? '[&>div]:!bg-amber-400' : '[&>div]:!bg-emerald-500'} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
