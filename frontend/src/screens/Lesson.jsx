// Ders ekranı (ana ekran). Akış:
// - GET /content/{node_id}: 202 → "İçerik hazırlanıyor…", 1,5 sn sonra tekrar (en fazla 10).
// - Öneri paketindeki (CONTENT_RECOMMENDED.package) her öğe sırayla gösterilir: ozet, soru, kolay_soru, lab…
// - Soru: süre performance.now() ile → ANSWER_SUBMITTED. İpucu → HINT_REQUESTED. Özet kapanınca → CONTENT_VIEWED.
// - Dönen CONTENT_RECOMMENDED sıradaki içeriktir; backstep ise cesaretlendirici bir geçiş gösterilir.
// - Arayüz karar vermez: risk ve öneri backend'den gelir.
import { useCallback, useEffect, useRef, useState } from 'react'
import { getContent, pick, postEvent } from '../api.js'
import { ErrorBox, LlmBadge, RiskBadge } from '../components.jsx'
import { getLab } from '../labs/index.js'
import Chat from './Chat.jsx'

const TYPE_LABEL = {
  ozet: 'Özet', video: 'Video', kavram_haritasi: 'Kavram haritası', flashcard: 'Kartlar',
  soru: 'Soru', kolay_soru: 'Kolay soru', lab: 'Sanal deney',
}
const elapsedSeconds = (startMs) => Math.round((performance.now() - startMs) / 100) / 10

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
      else console.warn(`Bilinmeyen lab_id "${labId}": laboratuvar gizlendi, sıradaki içeriğe geçiliyor.`)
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
    try {
      onDerived(await postEvent('CONTENT_VIEWED', { node_id: nodeId, content_type: type, progress: 1 }))
    } catch (e) {
      console.warn(e)
    }
    onNext()
  }

  return (
    <div className="stack">
      {type === 'video' && content.video && (
        <a href={content.video} target="_blank" rel="noreferrer">🎬 Videoyu aç</a>
      )}
      {type !== 'ozet' && type !== 'video' && <p className="muted small">Bu içerik türü henüz özet olarak gösteriliyor.</p>}
      <p className="ozet">{content.ozet}</p>
      {content.ozet_kaynak && <p className="muted small">Kaynak: {content.ozet_kaynak}</p>}
      <button className="primary" onClick={finish}>Okudum, devam →</button>
    </div>
  )
}

function QuestionCard({ q, nodeId, onDerived, onNext }) {
  const t0 = useRef(0)
  const [chosen, setChosen] = useState(null)
  const [hint, setHint] = useState(false)
  useEffect(() => {
    t0.current = performance.now()
  }, [q.id])

  async function answer(k) {
    if (chosen) return
    const time_s = elapsedSeconds(t0.current)
    setChosen(k)
    try {
      onDerived(await postEvent('ANSWER_SUBMITTED', { node_id: nodeId, question_id: q.id, correct: k === q.dogru, time_s, presentation: 'verbal' }))
    } catch (e) {
      console.warn(e)
    }
  }

  async function askHint() {
    setHint(true)
    try {
      onDerived(await postEvent('HINT_REQUESTED', { node_id: nodeId, question_id: q.id }))
    } catch (e) {
      console.warn(e)
    }
  }

  const correct = chosen && chosen === q.dogru
  return (
    <div className="stack">
      <p className="soru">{q.soru}</p>
      <div className="options">
        {Object.entries(q.secenekler).map(([k, v]) => (
          <button key={k} disabled={!!chosen} onClick={() => answer(k)}
            className={`option ${chosen === k ? (correct ? 'ok' : 'bad') : ''} ${chosen && k === q.dogru ? 'ok' : ''}`}>
            <b>{k.toUpperCase()})</b> {v}
          </button>
        ))}
      </div>
      {!chosen && q.ipucu && !hint && <button className="link" onClick={askHint}>İpucu ister misin?</button>}
      {hint && q.ipucu && <p className="banner info">İpucu: {q.ipucu}</p>}
      {chosen && (
        <>
          <p className={`banner ${correct ? 'ok' : 'warn'}`}>
            {correct ? 'Doğru, aferin!' : `Bu sefer olmadı. Doğru cevap: ${q.secenekler[q.dogru]}`}
          </p>
          <button className="primary" onClick={onNext}>Devam →</button>
        </>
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
    getContent(rec.node_id, { signal: ctrl.signal, onWaiting: (i) => !ctrl.signal.aborted && setWaiting(i) })
      .then((c) => {
        if (ctrl.signal.aborted || !c) return
        setContent(c)
        onLoaded?.(c)
      })
      .catch((e) => !ctrl.signal.aborted && setError(e))
    return () => ctrl.abort()
  }, [rec.node_id, tries, onLoaded])

  const retry = () => {
    setError(null)
    setWaiting(0)
    setTries((t) => t + 1)
  }

  if (error) return <ErrorBox error={error} onRetry={retry} />
  if (!content)
    return (
      <div className="card center">
        <div className="spinner" aria-hidden="true" />
        <p>{waiting ? `✨ İçerik hazırlanıyor… (${waiting}/10)` : 'Yükleniyor…'}</p>
      </div>
    )

  const items = buildItems(rec, content)
  const item = items[step]
  const next = () => (step + 1 >= items.length ? onFinished() : setStep(step + 1))
  if (!item) return <EndOfItems onFinished={onFinished} />

  return (
    <div className="card">
      <LlmBadge content={content} />
      <div className="toolbar">
        <span className="pill">{TYPE_LABEL[item.type] ?? item.type}</span>
        <span className="spacer" />
        <span className="muted small">Adım {step + 1} / {items.length}</span>
      </div>
      <div className="step-bar" aria-hidden="true">
        <span style={{ width: `${Math.round(((step + 1) / items.length) * 100)}%` }} />
      </div>
      {item.type === 'soru' || item.type === 'kolay_soru' ? (
        <QuestionCard key={item.q.id} q={item.q} nodeId={rec.node_id} onDerived={onDerived} onNext={next} />
      ) : item.type === 'lab' ? (
        <item.Lab key={`lab-${step}`} nodeId={rec.node_id} onDerived={onDerived} onDone={next} />
      ) : (
        <SummaryCard key={`s-${step}`} type={item.type} content={content} nodeId={rec.node_id} onDerived={onDerived} onNext={next} />
      )}
    </div>
  )
}

function EndOfItems({ onFinished }) {
  useEffect(() => {
    onFinished()
  }, [onFinished])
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
  useEffect(() => {
    recRef.current = rec
  }, [rec])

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

  const openRec = (c) => {
    setRec(c)
    setLoadedName(null)
    setNextRec(null)
    setTransition(null)
    setFinished(false)
    setPlayKey((k) => k + 1)
  }
  const onFinished = useCallback(() => setFinished(true), [])
  const onLoaded = useCallback((c) => {
    const name = c?.node?.ad ?? c?.node?.name
    if (name) setLoadedName(name)
  }, [])

  const title = rec.node_name ?? loadedName ?? 'Ders'

  return (
    <div className="lesson">
      <div className="lesson-main stack">
        <div className="toolbar">
          <button onClick={onBack}>← Konu haritası</button>
          <h2 style={{ margin: 0 }}>{title}</h2>
          {rec.backstep && <span className="pill durum-ornek">Önkoşul tekrarı</span>}
          <span className="spacer" />
          <RiskBadge risk={risk} />
        </div>
        {rec.reason && <p className="muted small">Neden bu içerik? {rec.reason}</p>}

        {transition ? (
          <div className="card transition">
            <h2>Hadi önce şunu toparlayalım 💪</h2>
            <p>
              Biraz zorlandığını fark ettik, bu çok normal. Önce <b>{transition.node_name}</b> konusuna kısaca bakalım,
              sonra kaldığın yere daha güçlü döneceksin.
            </p>
            {transition.reason && <p className="muted small">{transition.reason}</p>}
            <button className="primary big" onClick={() => openRec(transition)}>Hadi başlayalım →</button>
          </div>
        ) : finished ? (
          <div className="card">
            <h3>Bu bölümü bitirdin</h3>
            {nextRec ? (
              <>
                <p>
                  Sıradaki: <b>{nextRec.node_name}</b>{' '}
                  <span className="muted">({(nextRec.package ?? [nextRec.content_type]).map((t) => TYPE_LABEL[t] ?? t).join(' · ')})</span>
                </p>
                {nextRec.reason && <p className="muted small">{nextRec.reason}</p>}
                <button className="primary" onClick={() => openRec(nextRec)}>Devam →</button>{' '}
              </>
            ) : (
              <p className="muted">Bu konuda şimdilik başka içerik yok.</p>
            )}
            <button onClick={onBack}>Konu haritasına dön</button>
          </div>
        ) : (
          <RecPlayer key={playKey} rec={rec} onDerived={onDerived} onFinished={onFinished} onLoaded={onLoaded} />
        )}
      </div>

      <aside className="lesson-side">
        <Chat
          kademe={session?.kademe}
          onDerived={onDerived}
          askSelf={askSelf}
          onSelfDone={() => setAskSelf(false)}
          mismatch={mismatch}
        />
      </aside>
    </div>
  )
}
