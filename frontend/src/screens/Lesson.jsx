// Ders Ekranı: 202 polling, LLM taslak etiketi, süre ölçümü, ProgressRing, StreakBar, SparkleBurst ve HintDrawer.
import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, FlaskConical, Sparkles } from 'lucide-react'
import { getContent, pick, postEvent } from '../api.js'
import { ErrorBox, LlmBadge, RiskBadge } from '../components.jsx'
import { HintDrawer, ProgressRing, SparkleBurst, StreakBar } from '../components/Gamification.jsx'
import LabRunner from '../labs/LabRunner.jsx'
import { getLab, getLabMeta, labForTopic } from '../labs/index.js'
import { subjectVars } from '../theme/subjects.js'
import SupportChoice from '../components/SupportChoice.jsx'
import { CardGrid, ConceptMap, QuestionVisual, TermList } from '../components/channels.jsx'
import { useAuth } from '../auth/useAuth.js'
import { speak, stopAll } from '../pretest/audio/audioEngine.js'
import { pretestService } from '../services/pretestService.js'
import { PATHS } from '../services/profileSync.js'
import Chat from './Chat.jsx'

const TYPE_LABEL = {
  ozet: 'Özet',
  video: 'Video',
  kavram_haritasi: 'Kavram Haritası',
  flashcard: 'Kartlar',
  soru: 'Soru',
  kolay_soru: 'Kolay Soru',
  lab: 'Sanal Deney',
}
const elapsedSeconds = (startMs) => Math.round((performance.now() - startMs) / 100) / 10

function buildItems(rec, content, matchedLabMeta = null, dominant = null) {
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
      const labId = rec.lab_id ?? node.lab_id ?? matchedLabMeta?.id
      if (labId && getLab(labId)) items.push({ type: 'lab', labId, labMeta: getLabMeta(labId) })
      else console.warn(`Bilinmeyen lab_id "${labId}": laboratuvar gizlendi, sıradaki içeriğe geçiliyor.`)
    } else {
      items.push({ type: t })
    }
  }
  if (matchedLabMeta && getLab(matchedLabMeta.id) && !items.some((x) => x.type === 'lab')) {
    items.push({ type: 'lab', labId: matchedLabMeta.id, labMeta: matchedLabMeta })
  }
  // Görsel öğrenme yolu: deney, özetin (kavram haritası) hemen ardından gelir: önce gör, sonra dene, sonra soru.
  if (dominant === 'visual' && !rec.backstep) {
    const i = items.findIndex((x) => x.type === 'lab')
    const at = items.findIndex((x) => x.type !== 'soru' && x.type !== 'kolay_soru' && x.type !== 'lab') + 1
    if (i > at) items.splice(at, 0, ...items.splice(i, 1))
  }
  return items
}

function SummaryCard({ type, content, nodeId, onDerived, onNext, onReward, autoSpeak = false, mode = 'verbal' }) {
  const [speaking, setSpeaking] = useState(false)
  const t0 = useRef(0)
  const done = useRef(false)
  const words = (content.ozet ?? '').split(/\s+/).length

  useEffect(() => {
    t0.current = performance.now()
    return () => {
      if (done.current) return
      const elapsed = (performance.now() - t0.current) / 1000
      if (elapsed < 1) return
      const progress = Math.round(Math.min(1, elapsed / Math.max(5, words * 0.3)) * 100) / 100
      postEvent('CONTENT_VIEWED', { node_id: nodeId, content_type: type, progress }).then(onDerived).catch(() => {})
    }
  }, [nodeId, type, words, onDerived])

  const spoken = (mode === 'audio' && content.sesli_anlatim) || content.ozet || ''
  useEffect(() => {
    if (!autoSpeak || !spoken) return undefined
    const t = setTimeout(() => {
      setSpeaking(true)
      speak(spoken).then(() => setSpeaking(false))
    }, 400)
    return () => { clearTimeout(t); stopAll() }
  }, [autoSpeak, spoken])

  function toggleSpeak() {
    if (speaking) { stopAll(); setSpeaking(false); return }
    setSpeaking(true)
    speak(spoken).then(() => setSpeaking(false))
  }

  async function finish() {
    stopAll()
    done.current = true
    onReward?.({ xp: 15 })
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
        <a href={content.video} target="_blank" rel="noreferrer" style={{ color: 'var(--subject-accent, var(--primary))' }}>
          Videoyu yeni sekmede aç
        </a>
      )}
      {type !== 'ozet' && type !== 'video' && (
        <p className="muted small">Bu içerik türü özet kartı olarak sunuluyor.</p>
      )}
      {mode === 'visual' && content.kavram_haritasi ? (
        <>
          <ConceptMap map={content.kavram_haritasi} />
          <CardGrid cards={content.kartlar} />
          <details className="ch-more"><summary>Metin olarak oku</summary><p className="ozet">{content.ozet}</p></details>
        </>
      ) : mode === 'audio' && content.sesli_anlatim ? (
        <>
          <div className="ch-listen">
            <button className="primary big" onClick={toggleSpeak} aria-pressed={speaking}>
              {speaking ? '⏹ Durdur' : '🎧 Anlatımı dinle'}
            </button>
            <span className="muted small">{speaking ? 'Dinliyorsun…' : 'Konuyu sesli anlatımla dinle.'}</span>
          </div>
          {content.hatirlatici && <p className="ch-mnemonic">🎵 {content.hatirlatici}</p>}
          <details className="ch-more"><summary>Anlatımın yazılı hâli</summary><p className="ozet">{content.sesli_anlatim}</p></details>
        </>
      ) : (
        <>
          <p className="ozet">{content.ozet}</p>
          {content.neden && <div className="ch-why"><strong>Neden böyle?</strong><p>{content.neden}</p></div>}
          <TermList terms={content.terimler} />
        </>
      )}
      {content.ozet_kaynak && <p className="muted small">Kaynak: {content.ozet_kaynak}</p>}
      <div className="toolbar">
        {mode !== 'audio' && (
          <button className="ghost" onClick={toggleSpeak} aria-pressed={speaking}>
            {speaking ? '⏹ Sesi durdur' : '🔊 Sesli dinle'}
          </button>
        )}
        <button className="primary big" onClick={finish}>
          Okudum, Devam Et <ArrowRight size={17} />
        </button>
      </div>
    </div>
  )
}

function QuestionCard({ q, nodeId, onDerived, onNext, onReward, onSparkle, mode = 'verbal' }) {
  const showVisual = mode === 'visual' && !!q.gorsel
  const t0 = useRef(0)
  const [chosen, setChosen] = useState(null)
  const [hint, setHint] = useState(false)

  useEffect(() => {
    t0.current = performance.now()
  }, [q.id])

  // İşitsel yol: soru ve seçenekler otomatik okunur.
  const readAloud = useCallback(() => {
    const opts = Object.entries(q.secenekler).map(([k, v]) => `${k.toUpperCase()}: ${v}`).join('. ')
    speak(`${q.soru}. ${opts}`)
  }, [q])
  useEffect(() => {
    if (mode !== 'audio') return undefined
    const t = setTimeout(readAloud, 300)
    return () => { clearTimeout(t); stopAll() }
  }, [mode, readAloud])

  async function answer(k) {
    if (chosen) return
    const time_s = elapsedSeconds(t0.current)
    const isRight = k === q.dogru
    setChosen(k)
    if (isRight) {
      onSparkle?.()
      onReward?.({ xp: 25, streakDelta: 1 })
    } else {
      onReward?.({ resetStreak: true })
    }
    try {
      onDerived(
        await postEvent('ANSWER_SUBMITTED', {
          node_id: nodeId,
          question_id: q.id,
          correct: isRight,
          time_s,
          presentation: showVisual ? 'visual' : 'verbal',
        }),
      )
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
    <div className="stack-sm">
      <p className="soru">{q.soru}</p>
      {showVisual && <QuestionVisual v={q.gorsel} />}
      {mode === 'audio' && (
        <button className="ghost compact-btn" onClick={readAloud}>🔊 Soruyu tekrar dinle</button>
      )}
      <div className="options">
        {Object.entries(q.secenekler).map(([k, v]) => {
          const isPicked = chosen === k
          const isRightOpt = chosen && k === q.dogru
          const isWrongPicked = chosen && isPicked && !correct
          const stateCls = chosen ? (isRightOpt ? 'ok' : isWrongPicked ? 'bad' : 'answered-muted') : ''
          return (
            <motion.button
              key={k}
              disabled={!!chosen}
              onClick={() => answer(k)}
              className={`option ${stateCls}`}
              whileHover={!chosen ? { x: 2 } : undefined}
              whileTap={!chosen ? { scale: 0.995 } : undefined}
              animate={isWrongPicked ? { x: [0, -6, 6, -4, 0] } : undefined}
              transition={{ duration: 0.25 }}
            >
              <span className="opt-key">{k.toUpperCase()}</span>
              <span className="opt-text">{v}</span>
              {isRightOpt && <CheckCircle2 size={16} className="opt-state-icon" aria-label="Doğru şık" />}
            </motion.button>
          )
        })}
      </div>

      <HintDrawer open={hint} text={q.ipucu} onOpen={askHint} disabled={!!chosen} />

      {chosen && (
        <motion.div className="stack-sm" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <div className={`banner ${correct ? 'ok' : 'warn'}`}>
            {correct ? (
              <>
                <CheckCircle2 size={18} /> Doğru cevap! (+25 XP)
              </>
            ) : (
              <span>Bu sefer olmadı. Doğru cevap: <b>{q.secenekler[q.dogru]}</b></span>
            )}
          </div>
          {q.aciklama && (
            <div className="ch-why">
              <strong>{mode === 'verbal' ? 'Neden bu cevap?' : 'Açıklama'}</strong>
              <p>{q.aciklama}</p>
            </div>
          )}
          <div className="toolbar">
            <button className="primary big" onClick={onNext}>
              Sıradaki Adım <ArrowRight size={17} />
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}

function RecPlayer({ rec, dersId, onDerived, onFinished, onLoaded, onReward, dominant = null }) {
  const mode = dominant === 'visual' || dominant === 'audio' ? dominant : 'verbal'
  const [content, setContent] = useState(null)
  const [waiting, setWaiting] = useState(0)
  const [error, setError] = useState(null)
  const [step, setStep] = useState(0)
  const [tries, setTries] = useState(0)
  const [burst, setBurst] = useState(0)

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
        <p>{waiting ? `İçerik hazırlanıyor… (${waiting}/10)` : 'Yükleniyor…'}</p>
      </div>
    )

  const matchedLabMeta = labForTopic({
    topicTitle: content.node?.ad ?? rec.node_name ?? '',
    summaryText: content.ozet ?? '',
    dersId: dersId ?? '',
    nodeLabId: rec.lab_id ?? content.node?.lab_id ?? null,
  })
  const items = buildItems(rec, content, matchedLabMeta, dominant)
  const item = items[step]
  const labStepIdx = items.findIndex((x) => x.type === 'lab')
  const labStepMeta = labStepIdx >= 0 ? items[labStepIdx].labMeta : null
  const next = () => (step + 1 >= items.length ? onFinished() : setStep(step + 1))
  if (!item) return <EndOfItems onFinished={onFinished} />

  return (
    <div className="card lesson-stage stack-sm">
      <SparkleBurst trigger={burst} />
      <span className="card-accent-stripe" aria-hidden="true" />
      <LlmBadge content={content} />
      <div className="toolbar">
        <span className="pill subject-pill">{TYPE_LABEL[item.type] ?? item.type}</span>
        {labStepIdx >= 0 && step !== labStepIdx && (
          <button
            className="ghost compact-btn"
            style={{ borderColor: labStepMeta?.color ?? 'var(--subject-accent)' }}
            onClick={() => setStep(labStepIdx)}
          >
            <FlaskConical size={14} color={labStepMeta?.color ?? 'var(--subject-accent)'} />
            Sanal Deney: {labStepMeta?.shortTitle ?? 'Aç'}
          </button>
        )}
        {item.type === 'lab' && (
          <button className="ghost compact-btn" onClick={next} title="Deneyi sonra yapabilirsin; sıradaki adıma geç">
            Deneyi atla <ArrowRight size={14} />
          </button>
        )}
        <span className="spacer" />
        <ProgressRing value={step + 1} total={items.length} size={42} />
      </div>

      {item.type === 'soru' || item.type === 'kolay_soru' ? (
        <QuestionCard
          key={item.q.id}
          q={item.q}
          nodeId={rec.node_id}
          onDerived={onDerived}
          onNext={next}
          onReward={onReward}
          onSparkle={() => setBurst((b) => b + 1)}
          mode={mode}
        />
      ) : item.type === 'lab' ? (
        <LabRunner
          key={`lab-${step}`}
          labId={item.labId}
          nodeId={rec.node_id}
          reportEvents={true}
          onDerived={onDerived}
          onDone={next}
          onReward={onReward}
        />
      ) : (
        <SummaryCard
          key={`s-${step}`}
          type={item.type}
          content={content}
          nodeId={rec.node_id}
          onDerived={onDerived}
          onNext={next}
          onReward={onReward}
          autoSpeak={mode === 'audio'}
          mode={mode}
        />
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

export default function Lesson({ session, start, xp = 0, streak = 0, onReward, onBack }) {
  const { account } = useAuth()
  const [rec, setRec] = useState(() => start.rec ?? { node_id: start.node_id, package: null, backstep: false })
  const [loadedName, setLoadedName] = useState(null)
  const [playKey, setPlayKey] = useState(0)
  const tested = account ? pretestService.latest(account.id)?.dominant ?? null : null
  // Sunum için elle değiştirilebilir; varsayılan Öğrenme Profili testinin sonucu.
  const [dominant, setDominant] = useState(() => sessionStorage.getItem('mg.lessonPath') || tested)
  const choosePath = (v) => { sessionStorage.setItem('mg.lessonPath', v); setDominant(v); setPlayKey((k) => k + 1) }
  const path = dominant ? PATHS[dominant] : null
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

  const transitionLab = transition
    ? labForTopic({ topicTitle: transition.node_name ?? '', dersId: session?.ders_id ?? '', nodeLabId: transition.lab_id ?? null })
    : null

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
    <div className="lesson-grid" style={subjectVars(session?.ders_id)}>
      <div className="stack-sm">
        <div className="card toolbar subject-header-card compact-card">
          <span className="card-accent-stripe" aria-hidden="true" />
          <button className="ghost compact-btn" onClick={onBack}>
            <ArrowLeft size={15} /> Harita
          </button>
          <div className="lesson-head-text">
            {session?.ders_adi && <span className="subject-mini-badge">{session.ders_adi}</span>}
            <h2 style={{ margin: 0 }}>{title}</h2>
            {rec.reason && <small className="muted">{rec.reason}</small>}
          </div>
          {rec.backstep && <span className="pill durum-ornek">Önkoşul Tekrarı</span>}
          <label className="path-pick" title={path ? path.how : 'Öğrenme Profili testini çözersen yol sana göre seçilir'}>
            <span>Öğrenme yolu{tested && dominant === tested ? ' (testine göre)' : ''}:</span>
            <select value={dominant ?? 'dengeli'} onChange={(e) => choosePath(e.target.value)} aria-label="Öğrenme yolu">
              <option value="visual">Görsel</option>
              <option value="audio">İşitsel</option>
              <option value="verbal">Sözel</option>
              <option value="dengeli">Dengeli</option>
            </select>
          </label>
          <span className="spacer" />
          <span className="lesson-meta-compact tabular-nums" title="Oturum XP ve seri">
            <StreakBar xp={xp} streak={streak} compact />
          </span>
          <RiskBadge risk={risk} />
        </div>

        {transition ? (
          <motion.div
            className="card transition-card stack"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <SupportChoice
              transition={transition}
              lab={transitionLab}
              onEasy={() => openRec(transition)}
              onLab={() => openRec({ ...transition, package: ['lab', 'kolay_soru'], lab_id: transitionLab.id })}
              onKeep={() => setTransition(null)}
            />
          </motion.div>
        ) : finished ? (
          <motion.div className="card stack" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="banner ok">
              <Sparkles size={19} />
              <strong>Bu bölümü tamamladın!</strong>
            </div>
            {nextRec ? (
              <>
                <p className="ozet">
                  Sıradaki öneri: <b>{nextRec.node_name}</b>{' '}
                  <span className="muted">
                    ({(nextRec.package ?? [nextRec.content_type]).map((t) => TYPE_LABEL[t] ?? t).join(' · ')})
                  </span>
                </p>
                {nextRec.reason && <p className="muted small">{nextRec.reason}</p>}
              </>
            ) : (
              <p className="muted">Bu konuda şimdilik tüm içerikleri bitirdin.</p>
            )}
            <div className="toolbar">
              {nextRec && (
                <button className="primary" onClick={() => openRec(nextRec)}>
                  Sıradakine Geç <ArrowRight size={16} />
                </button>
              )}
              <button className="ghost" onClick={onBack}>
                Konu Haritasına Dön
              </button>
            </div>
          </motion.div>
        ) : (
          <RecPlayer
            key={playKey}
            rec={rec}
            dersId={session?.ders_id}
            onDerived={onDerived}
            onFinished={onFinished}
            onLoaded={onLoaded}
            onReward={onReward}
            dominant={dominant}
          />
        )}
      </div>

      <aside className="lesson-side">
        <Chat
          kademe={session?.kademe}
          context={{ sinif: session?.sinif, ders: session?.ders_adi, konu: loadedName ?? rec.node_name, node_id: rec.node_id }}
          onDerived={onDerived}
          askSelf={askSelf}
          onSelfDone={() => setAskSelf(false)}
          mismatch={mismatch}
        />
      </aside>
    </div>
  )
}
