// Sınıf ve ders seçimi: GET /catalog. Kademelere ayrılmış sınıf kartları → ders kartları. Seçimde SESSION_STARTED.
import { ArrowRight, Backpack, GraduationCap, School } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getCatalog, pick, postEvent } from '../api.js'
import { Card, DurumBadge, ErrorBox, Spinner, SubjectIcon } from '../components.jsx'
import { cx } from '../utils.js'

const KADEMELER = [
  ['ilkokul', 'İlkokul', Backpack, [1, 2, 3, 4], 'from-orange-400 to-amber-400'],
  ['ortaokul', 'Ortaokul', School, [5, 6, 7, 8], 'from-indigo-500 to-violet-500'],
  ['lise', 'Lise', GraduationCap, [9, 10, 11, 12], 'from-emerald-500 to-teal-500'],
]
const kademeOf = (s) => (s <= 4 ? 'ilkokul' : s <= 8 ? 'ortaokul' : 'lise')

export default function Select({ onStart, onKademe }) {
  const [catalog, setCatalog] = useState(null)
  const [error, setError] = useState(null)
  const [sinif, setSinif] = useState(null)
  const [starting, setStarting] = useState(null)
  const [tries, setTries] = useState(0)
  const coursesRef = useRef(null)

  useEffect(() => {
    let alive = true
    getCatalog().then((d) => alive && setCatalog(d)).catch((e) => alive && setError(e))
    return () => { alive = false }
  }, [tries])

  const dersler = catalog?.siniflar.find((s) => s.sinif === sinif)?.dersler ?? []

  function chooseSinif(s) {
    setSinif(s)
    onKademe?.(kademeOf(s))
    setTimeout(() => coursesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  async function chooseDers(d) {
    setStarting(d.ders_id)
    setError(null)
    try {
      const derived = await postEvent('SESSION_STARTED', { sinif, ders_id: d.ders_id, node_id: null })
      onStart({ sinif, kademe: kademeOf(sinif), ders_id: d.ders_id, ders_adi: d.ders_adi, durum: d.durum }, pick(derived, 'CONTENT_RECOMMENDED') ?? null)
    } catch (e) {
      setError(e)
    } finally {
      setStarting(null)
    }
  }

  return (
    <div className="space-y-10">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Adım 1 / 2</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">Kaçıncı sınıftasın?</h1>
      </header>
      <ErrorBox error={error} onRetry={catalog ? null : () => { setError(null); setTries((t) => t + 1) }} />

      <div className="grid gap-4 md:grid-cols-3">
        {KADEMELER.map(([key, label, Icon, grades, gradient]) => (
          <Card key={key} className="overflow-hidden">
            <div className={cx('flex items-center gap-2 bg-gradient-to-r px-4 py-3 font-bold text-white', gradient)}>
              <Icon className="size-5" />{label}
            </div>
            <div className="grid grid-cols-4 gap-2 p-3">
              {grades.map((g) => {
                const n = catalog?.siniflar.find((s) => s.sinif === g)?.dersler.length ?? 0
                const active = g === sinif
                return (
                  <button key={g} onClick={() => chooseSinif(g)} aria-pressed={active}
                    className={cx('flex flex-col items-center rounded-xl border-2 py-3 transition',
                      active ? 'border-accent bg-accent text-white shadow-md' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50')}>
                    <span className="text-2xl font-extrabold">{g}</span>
                    <span className={cx('text-[11px] font-medium', active ? 'text-white/80' : 'text-slate-500')}>{n ? `${n} ders` : 'yakında'}</span>
                  </button>
                )
              })}
            </div>
          </Card>
        ))}
      </div>
      {!catalog && !error && <Spinner label="Dersler yükleniyor…" />}

      {sinif && (
        <section ref={coursesRef} className="scroll-mt-24 animate-rise">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">Adım 2 / 2</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{sinif}. sınıf dersleri</h2>
          {dersler.length === 0 ? (
            <p className="mt-4 text-slate-500">Bu sınıfın dersleri yakında eklenecek.</p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {dersler.map((d) => (
                <button key={d.ders_id} onClick={() => chooseDers(d)} disabled={!!starting}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md disabled:opacity-60">
                  <SubjectIcon dersId={d.ders_id} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-slate-900">{d.ders_adi}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{d.unite_sayisi} ünite · {d.konu_sayisi} konu</span>
                    <span className="mt-1.5 block"><DurumBadge durum={d.durum} /></span>
                  </span>
                  {starting === d.ders_id
                    ? <span className="text-xs text-slate-500">Açılıyor…</span>
                    : <ArrowRight className="size-5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-accent" />}
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
