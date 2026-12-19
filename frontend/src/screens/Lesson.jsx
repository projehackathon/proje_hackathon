// Ders ekranı. Akış (Kişi 3'ün mantığı korunarak yeniden tasarlandı):
// - GET /content/{node_id}: 202 → "hazırlanıyor", tekrar dener. Yapay zekâ içeriği doğrulayıcıdan geçtiği için bekleme uzun olabilir.
// - Öneri paketindeki (CONTENT_RECOMMENDED.package) her öğe sırayla: ozet, soru, kolay_soru, lab…
// - Soru: süre performance.now() ile → ANSWER_SUBMITTED. İpucu → HINT_REQUESTED. Özet kapanınca → CONTENT_VIEWED.
// - Cevaptan sonra 'aciklama' gösterilir (neden doğru / neden yanlış).
// - Uyarlama görünür: geri adım ya da öneri gerekçesi öğrenciye açıkça söylenir.
// - Arayüz karar vermez: risk ve öneri backend'den gelir.
import { ArrowLeft, ArrowRight, BookOpen, CircleCheck, CircleX, Compass, FlaskConical, HeartHandshake, Lightbulb, Trophy } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { getContent, pick, postEvent } from '../api.js'
import { Badge, Button, Card, ErrorBox, LlmBadge, Progress, RiskBadge, Spinner, QuestionText } from '../components.jsx'
import { cx } from '../utils.js'
import { getLab } from '../labs/index.js'
import Chat from './Chat.jsx'

const SHOW_DEV = new URLSearchParams(location.search).get('dev') === '1'
const TYPE_LABEL = { ozet: 'Konu özeti', video: 'Video', kavram_haritasi: 'Kavram haritası', flashcard: 'Kartlar', soru: 'Soru', kolay_soru: 'Isınma sorusu', lab: 'Sanal deney' }
const elapsedSeconds = (startMs) => Math.round((performance.now() - startMs) / 100) / 10

/** Öğrenciye gösterilen uyarlama açıklaması. Ham motor gerekçesi (risk sayıları) yalnızca ?dev=1'de görünür. */
function friendlyReason(rec) {
  if (SHOW_DEV) return rec.reason
  if (rec.backstep) return 'Zorlandığını fark ettik; önce bu temel konuyu kısaca tekrar ediyoruz.'
  if (rec.content_type === 'lab') return 'Konuya bir deneyle, kendin keşfederek dönüyoruz.'
  if (rec.package?.[0] === 'kolay_soru') return 'Isınmak için önce kısa ve kolay sorular.'
  return null
}

/** Öneri paketini somut gösterim öğelerine çevirir. Bilinmeyen lab ve biten sorular atlanır. */
function buildItems(rec, content) {
  const node = content.node ?? {}
  let pkg = rec.package
  if (!pkg?.length) {
    pkg = ['ozet', ...(content.sorular ?? []).map(() => 'soru')]
    if (node.lab_id) pkg.push('lab')
  }
  const used = { soru: 0, kolay_soru: 0 }
  const items = []
  for (const t of pkg) {
    if (t === 'soru' || t === 'kolay_soru') {
      const list = (t === 'soru' ? content.sorular : content.kolay_sorular) ?? []
      const q = list[used[t]++]
      if (q) items.push({ type: t, q })
    } else if (t === 'lab') {
      const labId = rec.lab_id ?? node.lab_id
      const Lab = getLab(labId)
      if (Lab) items.push({ type: 'lab', Lab, labId })
    } else {
      items.push({ type: t })
    }
  }
  return items
}

function SummaryCard({ type, content, nodeId, onDerived, onNext }) {
  const t0 = useRef(0)
  const done = useRef(false)
  const words = (content.ozet ?? '').split(/\s+/).length
  useEffect(() => {
    t0.current = performance.now()
    return () => {
      if (done.current) return
      const elapsed = (performance.now() - t0.current) / 1000
      if (elapsed < 1) return // StrictMode'un çift bağlaması; gerçek kapanış değil
      const progress = Math.round(Math.min(1, elapsed / Math.max(5, words * 0.3)) * 100) / 100
      postEvent('CONTENT_VIEWED', { node_id: nodeId, content_type: type, progress }).then(onDerived).catch(() => {})
    }
  }, [nodeId, type, words, onDerived])

  async function finish() {
    done.current = true
    try { onDerived(await postEvent('CONTENT_VIEWED', { node_id: nodeId, content_type: type, progress: 1 })) } catch (e) { console.warn(e) }
    onNext()
  }

  const noQuestions = !(content.sorular?.length)
  return (
    <div className="space-y-5">
      {type === 'video' && content.video && <a className="font-semibold text-accent underline" href={content.video} target="_blank" rel="noreferrer">Videoyu aç</a>}
      <p className="kademe-text whitespace-pre-line text-[17px] leading-8 text-slate-700">{content.ozet}</p>
      {content.ozet_kaynak && <p className="text-xs text-slate-400">Kaynak: {content.ozet_kaynak}</p>}
      {noQuestions && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Bu konunun soruları henüz hazır değil. Özeti okuyup bir sonraki konuya geçebilirsin.
        </p>
      )}
      <Button size="lg" onClick={finish} className="w-full sm:w-auto">Okudum, devam et <ArrowRight className="size-5" /></Button>
    </div>
  )
}

function QuestionCard({ q, nodeId, onDerived, onNext }) {
  const t0 = useRef(0)
  const [chosen, setChosen] = useState(null)
  const [hint, setHint] = useState(false)
  useEffect(() => { t0.current = performance.now() }, [q.id])

  async function answer(k) {
    if (chosen) return
    const time_s = elapsedSeconds(t0.current)
    setChosen(k)
    try { onDerived(await postEvent('ANSWER_SUBMITTED', { node_id: nodeId, question_id: q.id, correct: k === q.dogru, time_s, presentation: 'verbal' })) } catch (e) { console.warn(e) }
  }
  async function askHint() {
    setHint(true)
    try { onDerived(await postEvent('HINT_REQUESTED', { node_id: nodeId, question_id: q.id })) } catch (e) { console.warn(e) }
  }

  const correct = chosen && chosen === q.dogru
  return (
    <div className="space-y-5">
      <QuestionText text={q.soru} />
      <div className="grid gap-2.5">
        {Object.entries(q.secenekler).map(([k, v]) => {
          const isRight = chosen && k === q.dogru
          const isWrongPick = chosen === k && !correct
          return (
            <button key={k} disabled={!!chosen} onClick={() => answer(k)}
              className={cx('flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-[16px] font-medium transition',
                !chosen && 'border-slate-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent-soft',
                isRight && 'border-emerald-500 bg-emerald-50 text-emerald-900',
                isWrongPick && 'border-rose-400 bg-rose-50 text-rose-900',
                chosen && !isRight && !isWrongPick && 'border-slate-200 opacity-60')}>
              <span className={cx('grid size-8 shrink-0 place-items-center rounded-lg text-sm font-extrabold',
                isRight ? 'bg-emerald-500 text-white' : isWrongPick ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-600')}>
                {k.toUpperCase()}
              </span>
              <span className="flex-1">{v}</span>
              {isRight && <CircleCheck className="size-5 text-emerald-600" />}
              {isWrongPick && <CircleX className="size-5 text-rose-500" />}
            </button>
          )
        })}
      </div>

      {!chosen && q.ipucu && !hint && (
        <button onClick={askHint} className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-amber-800">
          <Lightbulb className="size-4" />İpucu ister misin?
        </button>
      )}
      {hint && q.ipucu && !chosen && (
        <p className="flex gap-2 rounded-xl bg-amber-50 px-4 py-3 text-amber-900"><Lightbulb className="mt-0.5 size-4 shrink-0" />{q.ipucu}</p>
      )}

      {chosen && (
        <div className={cx('animate-pop rounded-2xl p-4', correct ? 'bg-emerald-50' : 'bg-rose-50')}>
          <p className={cx('flex items-center gap-2 font-bold', correct ? 'text-emerald-800' : 'text-rose-800')}>
            {correct ? <><CircleCheck className="size-5" />Doğru, harika!</> : <><CircleX className="size-5" />Bu sefer olmadı. Doğru cevap: {q.secenekler[q.dogru]}</>}
          </p>
          {q.aciklama && <p className="mt-2 text-sm leading-relaxed text-slate-700"><b>Neden?</b> {q.aciklama}</p>}
          <Button className="mt-4" onClick={onNext}>Devam <ArrowRight className="size-4" /></Button>
        </div>
      )}
    </div>
  )
}

/** Tek bir önerinin (rec) içeriğini yükler ve paketini adım adım oynatır. */
function RecPlayer({ rec, onDerived, onFinished, onLoaded }) {
  const [content, setContent] = useState(null)
  const [waiting, setWaiting] = useState(0)
  const [error, setError] = useState(null)
  const [step, setStep] = useState(0)
  const [tries, setTries] = useState(0)

  useEffect(() => {
    const ctrl = new AbortController()
    getContent(rec.node_id, { signal: ctrl.signal, maxTries: 30, onWaiting: (i) => !ctrl.signal.aborted && setWaiting(i) })
      .then((c) => { if (ctrl.signal.aborted || !c) return; setContent(c); onLoaded?.(c) })
      .catch((e) => !ctrl.signal.aborted && setError(e))
    return () => ctrl.abort()
  }, [rec.node_id, tries, onLoaded])

  if (error) return <ErrorBox error={error} onRetry={() => { setError(null); setWaiting(0); setTries((t) => t + 1) }} />
  if (!content)
    return <Card className="p-6"><Spinner label={waiting ? 'İçerik yapay zekâ ile hazırlanıyor ve bağımsız olarak kontrol ediliyor…' : 'Yükleniyor…'} /></Card>

  const items = buildItems(rec, content)
  const item = items[step]
  const next = () => (step + 1 >= items.length ? onFinished() : setStep(step + 1))
  if (!item) return <EndOfItems onFinished={onFinished} />
  const Icon = item.type === 'lab' ? FlaskConical : item.type === 'ozet' ? BookOpen : Compass

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-slate-100 px-6 pt-5 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-accent"><Icon className="size-4" />{TYPE_LABEL[item.type] ?? item.type}</span>
          <LlmBadge content={content} />
        </div>
        <div className="mt-3 flex items-center gap-3">
          <Progress value={(step + 1) / items.length} />
          <span className="shrink-0 text-xs font-semibold text-slate-500">{step + 1}/{items.length}</span>
        </div>
      </div>
      <div className="p-6 animate-rise" key={step}>
        {item.type === 'soru' || item.type === 'kolay_soru' ? (
          <QuestionCard key={item.q.id} q={item.q} nodeId={rec.node_id} onDerived={onDerived} onNext={next} />
        ) : item.type === 'lab' ? (
          <div className="lab-scope"><item.Lab key={`lab-${step}`} nodeId={rec.node_id} onDerived={onDerived} onDone={next} /></div>
        ) : (
          <SummaryCard key={`s-${step}`} type={item.type} content={content} nodeId={rec.node_id} onDerived={onDerived} onNext={next} />
        )}
      </div>
    </Card>
  )
}

function EndOfItems({ onFinished }) {
  useEffect(() => { onFinished() }, [onFinished])
  return null
}

export default function Lesson({ session, start, onBack }) {
  const [rec, setRec] = useState(() => start.rec ?? { node_id: start.node_id, package: null, backstep: false })
  const [loadedName, setLoadedName] = useState(null)
  const [playKey, setPlayKey] = useState(0)
  const [finished, setFinished] = useState(false)
  const [risk, setRisk] = useState(null)
  const [nextRec, setNextRec] = useState(null)
  const [transition, setTransition] = useState(null)
  const [askSelf, setAskSelf] = useState(false)
  const [mismatch, setMismatch] = useState(null)
  const recRef = useRef(rec)
  useEffect(() => { recRef.current = rec }, [rec])

  const onDerived = useCallback((derived) => {
    if (!derived) return
    const r = pick(derived, 'DROPOUT_RISK_UPDATED')
    if (r) setRisk(r)
    const e = pick(derived, 'EMOTION_DETECTED')
    if (e?.ask_self_report) setAskSelf(true)
    const mm = pick(derived, 'SELF_REPORT_MISMATCH')
    if (mm) setMismatch(mm)
    const c = pick(derived, 'CONTENT_RECOMMENDED')
    if (c) {
      if (c.backstep && c.node_id !== recRef.current.node_id) setTransition(c)
      else setNextRec(c)
    }
  }, [])

  const openRec = (c) => { setRec(c); setLoadedName(null); setNextRec(null); setTransition(null); setFinished(false); setPlayKey((k) => k + 1) }
  const onFinished = useCallback(() => setFinished(true), [])
  const onLoaded = useCallback((c) => { const name = c?.node?.baslik ?? c?.node?.ad; if (name) setLoadedName(name) }, [])
  const title = rec.node_name ?? loadedName ?? 'Ders'

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={onBack} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800">
            <ArrowLeft className="size-4" />Öğrenme yolu
          </button>
          <span className="ml-auto flex items-center gap-2">
            {rec.backstep && <Badge tone="violet"><HeartHandshake className="size-3.5" />Destek modu</Badge>}
            {SHOW_DEV && <RiskBadge risk={risk} />}
          </span>
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-500">{session.sinif}. sınıf · {session.ders_adi}</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
        </div>
        {friendlyReason(rec) && !transition && (
          <p className="flex gap-2 rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent-ink">
            <Compass className="mt-0.5 size-4 shrink-0" /><span><b>Senin için ayarlandı:</b> {friendlyReason(rec)}</span>
          </p>
        )}

        {transition ? (
          <Card className="animate-pop p-8 text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-violet-100 text-violet-600"><HeartHandshake className="size-8" /></span>
            <h2 className="mt-4 text-2xl font-extrabold text-slate-900">Hadi önce şunu toparlayalım</h2>
            <p className="mx-auto mt-2 max-w-md text-slate-600">
              Biraz zorlandığını fark ettik. Bu çok normal. Önce <b>{transition.node_name}</b> konusuna kısaca bakalım; sonra kaldığın yere daha güçlü döneceksin.
            </p>
            {SHOW_DEV && transition.reason && <p className="mx-auto mt-3 max-w-md text-xs text-slate-400">{transition.reason}</p>}
            <Button size="lg" className="mt-6" onClick={() => openRec(transition)}>Hadi başlayalım <ArrowRight className="size-5" /></Button>
          </Card>
        ) : finished ? (
          <Card className="animate-pop p-8 text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-100 text-amber-600"><Trophy className="size-8" /></span>
            <h2 className="mt-4 text-2xl font-extrabold text-slate-900">Bu bölümü bitirdin!</h2>
            {nextRec ? (
              <>
                <p className="mt-2 text-slate-600">Sıradaki: <b>{nextRec.node_name}</b></p>
                {friendlyReason(nextRec) && <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{friendlyReason(nextRec)}</p>}
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button size="lg" onClick={() => openRec(nextRec)}>Devam et <ArrowRight className="size-5" /></Button>
                  <Button size="lg" variant="secondary" onClick={onBack}>Öğrenme yoluna dön</Button>
                </div>
              </>
            ) : (
              <Button size="lg" variant="secondary" className="mt-6" onClick={onBack}>Öğrenme yoluna dön</Button>
            )}
          </Card>
        ) : (
          <RecPlayer key={playKey} rec={rec} onDerived={onDerived} onFinished={onFinished} onLoaded={onLoaded} />
        )}
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Chat kademe={session?.kademe} onDerived={onDerived} askSelf={askSelf} onSelfDone={() => setAskSelf(false)} mismatch={mismatch} />
      </aside>
    </div>
  )
}
