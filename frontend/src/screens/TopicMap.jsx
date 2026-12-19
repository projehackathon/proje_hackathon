// Öğrenme yolu: GET /curriculum/{sinif}/{ders_id} → üniteler ve konular; GET /students/{id} → hâkimiyet.
// Her ünite bir bölüm, her konu bir durak (hâkimiyet halkası). Başlık = kısa 'baslik'; altında MEB kazanımı.
import { ArrowLeft, ClipboardCheck, FlaskConical, MapPin, Play, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getCurriculum, getStudent } from '../api.js'
import { Badge, Button, Card, DurumBadge, ErrorBox, Progress, Ring, Spinner, SubjectIcon } from '../components.jsx'
import { cx, konuAdi } from '../utils.js'

export default function TopicMap({ session, rec, onOpen, onPretest, onBack }) {
  const [ders, setDers] = useState(null)
  const [student, setStudent] = useState(null)
  const [error, setError] = useState(null)
  const [tries, setTries] = useState(0)

  useEffect(() => {
    let alive = true
    getCurriculum(session.sinif, session.ders_id).then((d) => alive && setDers(d)).catch((e) => alive && setError(e))
    getStudent().then((s) => alive && setStudent(s)).catch(() => {})
    return () => { alive = false }
  }, [session.sinif, session.ders_id, tries])

  const mastery = student?.mastery ?? {}
  const units = ders ? [...ders.uniteler].sort((a, b) => a.sira - b.sira) : []
  const all = units.flatMap((u) => u.konular)
  const overall = all.length ? all.reduce((a, k) => a + (mastery[k.id] ?? 0), 0) / all.length : 0
  const current = student?.current_node
  const open = (k) => onOpen(k.id, { node_id: k.id, node_name: konuAdi(k) })

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800">
        <ArrowLeft className="size-4" /> Sınıf ve ders seç
      </button>

      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-5">
          <SubjectIcon dersId={session.ders_id} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-500">{session.sinif}. sınıf</p>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{session.ders_adi}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {ders && <DurumBadge durum={ders.durum} />}
              {ders && <Badge>{units.length} ünite · {all.length} konu</Badge>}
            </div>
          </div>
          <div className="w-full sm:w-56">
            <div className="mb-1 flex justify-between text-xs font-semibold text-slate-500"><span>Ders ilerlemesi</span><span>%{Math.round(overall * 100)}</span></div>
            <Progress value={overall} />
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button onClick={onPretest} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition hover:border-accent hover:bg-accent-soft">
            <span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-accent"><ClipboardCheck className="size-5" /></span>
            <span><span className="block font-bold text-slate-900">Seviyeni ölç</span><span className="text-sm text-slate-500">Bu derse özel 9 soruluk kısa tanı</span></span>
          </button>
          {rec && (
            <button onClick={() => onOpen(rec.node_id, rec)} className="flex items-center gap-3 rounded-xl bg-accent p-4 text-left text-white shadow-sm transition hover:brightness-110">
              <span className="grid size-10 place-items-center rounded-lg bg-white/20"><Play className="size-5" /></span>
              <span className="min-w-0"><span className="block text-sm text-white/80">{rec.backstep ? 'Önce şunu tekrar edelim' : 'Önerilen başlangıç'}</span><span className="block truncate font-bold">{rec.node_name}</span></span>
            </button>
          )}
        </div>
        {ders?.not && <p className="mt-4 flex gap-2 text-xs text-slate-500"><Sparkles className="size-4 shrink-0" />{ders.not}</p>}
      </Card>

      <ErrorBox error={error} onRetry={() => { setError(null); setTries((t) => t + 1) }} />
      {!ders && !error && <Spinner label="Konular yükleniyor…" />}

      {units.map((u) => {
        const um = u.konular.length ? u.konular.reduce((a, k) => a + (mastery[k.id] ?? 0), 0) / u.konular.length : 0
        return (
          <section key={u.id} className="animate-rise">
            <div className="mb-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-accent">Ünite {u.sira}</p>
                <h2 className="text-xl font-bold text-slate-900">{u.ad}</h2>
              </div>
              <span className="text-sm font-semibold text-slate-500">%{Math.round(um * 100)}</span>
            </div>
            <Card className="p-2 sm:p-3">
              <ol className="relative">
                {u.konular.map((k, i) => {
                  const m = mastery[k.id] ?? 0
                  const here = k.id === current
                  return (
                    <li key={k.id} className="relative">
                      {i < u.konular.length - 1 && <span className="absolute left-[34px] top-[52px] h-[calc(100%-36px)] w-0.5 bg-slate-200" aria-hidden />}
                      <button onClick={() => open(k)}
                        className={cx('group flex w-full items-start gap-4 rounded-xl p-3 text-left transition hover:bg-slate-50', here && 'bg-accent-soft hover:bg-accent-soft')}>
                        <Ring value={m} size={44}>
                          <span className={cx('text-sm font-extrabold', m >= 0.7 ? 'text-accent' : 'text-slate-500')}>{i + 1}</span>
                        </Ring>
                        <span className="min-w-0 flex-1 pt-0.5">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900 group-hover:text-accent-ink">{konuAdi(k)}</span>
                            {k.lab_id && <Badge tone="green"><FlaskConical className="size-3" />Deney</Badge>}
                            {here && <Badge tone="accent"><MapPin className="size-3" />Buradasın</Badge>}
                          </span>
                          {k.baslik && <span className="mt-0.5 line-clamp-2 block text-sm text-slate-500">{k.ad}</span>}
                        </span>
                        <span className="hidden pt-2 text-xs font-semibold text-slate-400 sm:block">%{Math.round(m * 100)}</span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </Card>
          </section>
        )
      })}
      {ders && (
        <div className="flex justify-center pb-4">
          <Button variant="secondary" onClick={onBack}><ArrowLeft className="size-4" />Başka ders seç</Button>
        </div>
      )}
    </div>
  )
}
