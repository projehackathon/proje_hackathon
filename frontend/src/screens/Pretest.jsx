// Ön-test (tanı). Oturum varsa o derse ve sınıfa özel 9 madde (GET /pretest?sinif=&ders_id=; yoksa üretilir: 202),
// yoksa sınıf bandının genel testi. Tek ekranda tek soru. Bitince DIAGNOSTIC_COMPLETED; dönen PROFILE_ASSIGNED
// "başlangıç hipotezi" olarak gösterilir (öğrenciyi bir stile kilitlemez).
import { ArrowLeft, ArrowRight, Check, ClipboardCheck, Compass, Eye, HeartHandshake, PenLine } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getPretest, pick, postEvent } from '../api.js'
import { Badge, Button, Card, ErrorBox, Progress, Spinner, SubjectIcon, QuestionText } from '../components.jsx'
import { cx } from '../utils.js'

const LIKERT = ['Hiç katılmıyorum', 'Katılmıyorum', 'Kararsızım', 'Katılıyorum', 'Tamamen katılıyorum']
const CHANNEL = { visual: ['Görsel', Eye, 'accent'], verbal: ['Sözel', PenLine, 'violet'], affective: ['Sen nasılsın?', HeartHandshake, 'amber'] }

function OrderItem({ item, value, onChange }) {
  const order = value ?? Object.keys(item.adimlar)
  const move = (i, d) => { const n = [...order]; [n[i], n[i + d]] = [n[i + d], n[i]]; onChange(n) }
  return (
    <ol className="space-y-2">
      {order.map((k, i) => (
        <li key={k} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
          <span className="grid size-7 place-items-center rounded-lg bg-slate-100 text-sm font-bold text-slate-600">{i + 1}</span>
          <span className="flex-1">{item.adimlar[k]}</span>
          <span className="flex gap-1">
            <Button size="sm" variant="secondary" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Yukarı">▲</Button>
            <Button size="sm" variant="secondary" disabled={i === order.length - 1} onClick={() => move(i, 1)} aria-label="Aşağı">▼</Button>
          </span>
        </li>
      ))}
    </ol>
  )
}

function Item({ item, value, onChange }) {
  if (item.type === 'secim' || item.type === 'senaryo')
    return (
      <div className="grid gap-2.5">
        {Object.entries(item.secenekler ?? {}).map(([k, v]) => (
          <button key={k} onClick={() => onChange(k)} aria-pressed={value === k}
            className={cx('flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left font-medium transition',
              value === k ? 'border-accent bg-accent-soft text-accent-ink' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50')}>
            <span className={cx('grid size-8 shrink-0 place-items-center rounded-lg text-sm font-extrabold', value === k ? 'bg-accent text-white' : 'bg-slate-100 text-slate-600')}>{k.toUpperCase()}</span>
            {v}
          </button>
        ))}
      </div>
    )
  if (item.type === 'acik_uclu')
    return <textarea rows={3} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="1–2 cümleyle yaz…"
      className="w-full rounded-2xl border border-slate-200 p-4 outline-none focus:border-accent" />
  if (item.type === 'sira') return <OrderItem item={item} value={value} onChange={onChange} />
  if (item.type === 'likert')
    return (
      <div className="grid grid-cols-5 gap-2">
        {LIKERT.map((l, i) => (
          <button key={l} onClick={() => onChange(i + 1)} aria-pressed={value === i + 1}
            className={cx('flex flex-col items-center gap-1 rounded-2xl border-2 p-3 text-center transition',
              value === i + 1 ? 'border-accent bg-accent text-white' : 'border-slate-200 hover:bg-slate-50')}>
            <span className="text-xl font-extrabold">{i + 1}</span><span className="text-[11px] leading-tight">{l}</span>
          </button>
        ))}
      </div>
    )
  return <p className="text-slate-500">Desteklenmeyen madde tipi: {item.type}</p>
}

function Bar({ icon: Icon, label, value, hint }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-semibold text-slate-700"><Icon className="size-4 text-accent" />{label}</span>
        <span className="font-bold text-slate-900">%{Math.round(value * 100)}</span>
      </div>
      <Progress value={value} />
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}

export default function Pretest({ session, onRec, onBack }) {
  const sinif = session?.sinif ?? 8
  const [doc, setDoc] = useState(null)
  const [waiting, setWaiting] = useState(0)
  const [answers, setAnswers] = useState({})
  const [i, setI] = useState(0)
  const [profile, setProfile] = useState(null)
  const [rec, setRec] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    let alive = true
    getPretest(sinif, session?.ders_id, { onWaiting: (n) => alive && setWaiting(n) })
      .then((d) => alive && setDoc(d))
      .catch((e) => alive && setError(e))
    return () => { alive = false }
  }, [sinif, session?.ders_id])

  const items = doc?.items
  useEffect(() => {
    if (items && !started.current) { started.current = true; postEvent('DIAGNOSTIC_STARTED', {}).catch(() => {}) }
  }, [items])

  async function submit() {
    setBusy(true)
    setError(null)
    try {
      const responses = { ...answers }
      for (const it of items) if (it.type === 'sira' && !responses[it.id]) responses[it.id] = Object.keys(it.adimlar)
      const derived = await postEvent('DIAGNOSTIC_COMPLETED', { responses, sinif, ders_id: session?.ders_id })
      setProfile(pick(derived, 'PROFILE_ASSIGNED') ?? null)
      setRec(pick(derived, 'CONTENT_RECOMMENDED') ?? null)
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  const header = (
    <div className="mb-6 flex flex-wrap items-center gap-4">
      <button onClick={onBack} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800"><ArrowLeft className="size-4" />Geri</button>
      <div className="flex items-center gap-3">
        {session ? <SubjectIcon dersId={session.ders_id} size="sm" /> : <ClipboardCheck className="size-6 text-accent" />}
        <div>
          <p className="text-xs font-semibold text-slate-500">Seviye tanısı</p>
          <p className="font-bold text-slate-900">{session ? `${sinif}. sınıf · ${session.ders_adi}` : `${sinif}. sınıf (genel)`}</p>
        </div>
      </div>
      {doc && <Badge tone={doc.kapsam === 'ders' ? 'green' : 'slate'} className="ml-auto">{doc.kapsam === 'ders' ? 'Bu derse özel' : 'Genel test'}</Badge>}
    </div>
  )

  if (profile)
    return (
      <div className="mx-auto max-w-2xl">
        {header}
        <Card className="animate-pop space-y-6 p-8">
          <div className="text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent"><Compass className="size-7" /></span>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Başlangıç profilin hazır</h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">Bu bir etiket değil, bir <b>başlangıç hipotezi</b>. Ders ilerledikçe senin gerçek cevaplarına göre güncellenir; çelişirse cevapların kazanır.</p>
          </div>
          <div className="space-y-4">
            <Bar icon={Eye} label="Görsel anlatım" value={profile.w_visual} hint="Şema, tablo ve deneyler ne kadar öne çıkarılacak" />
            <Bar icon={PenLine} label="Sözel anlatım" value={profile.w_verbal} hint="Tanım, örnek ve açıklamalar ne kadar öne çıkarılacak" />
            <Bar icon={HeartHandshake} label="Destek ihtiyacı" value={profile.w_affective} hint="Kısa adımlar ve cesaretlendirme dozu" />
          </div>
          {profile.mixed && <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">Dengeli bir profilin var: iki anlatım türü de birlikte kullanılacak.</p>}
          <div className="flex flex-wrap justify-center gap-3">
            {rec && <Button size="lg" onClick={() => onRec(rec)}>Derse başla: {rec.node_name} <ArrowRight className="size-5" /></Button>}
            <Button size="lg" variant="secondary" onClick={() => { setProfile(null); setI(0); setAnswers({}) }}>Testi tekrar çöz</Button>
          </div>
        </Card>
      </div>
    )

  const item = items?.[i]
  const answered = (it) => it.type === 'sira' || (answers[it.id] !== undefined && answers[it.id] !== '')
  const [chLabel, ChIcon, chTone] = CHANNEL[item?.channel] ?? ['Soru', ClipboardCheck, 'slate']
  return (
    <div className="mx-auto max-w-2xl">
      {header}
      <ErrorBox error={error} />
      {!items && !error && (
        <Card className="p-6"><Spinner label={waiting ? 'Bu derse özel test hazırlanıyor ve kontrol ediliyor… (bir kez yapılır)' : 'Yükleniyor…'} /></Card>
      )}
      {item && (
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 px-6 py-4">
            <div className="flex items-center justify-between">
              <Badge tone={chTone}><ChIcon className="size-3.5" />{chLabel}</Badge>
              <span className="text-xs font-semibold text-slate-500">{i + 1} / {items.length}</span>
            </div>
            <Progress className="mt-3" value={(i + 1) / items.length} />
          </div>
          <div className="space-y-5 p-6 animate-rise" key={item.id}>
            <QuestionText text={item.soru} />
            {item.gorsel && <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">{item.gorsel}</p>}
            <Item item={item} value={answers[item.id]} onChange={(v) => setAnswers((a) => ({ ...a, [item.id]: v }))} />
            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}><ArrowLeft className="size-4" />Geri</Button>
              {i < items.length - 1
                ? <Button disabled={!answered(item)} onClick={() => setI(i + 1)}>İleri <ArrowRight className="size-4" /></Button>
                : <Button disabled={busy || !items.every(answered)} onClick={submit}><Check className="size-4" />{busy ? 'Hesaplanıyor…' : 'Bitir'}</Button>}
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
