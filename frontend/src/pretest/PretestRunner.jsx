// Bilişsel Eğilim ve Öğrenme Profili: 3 kademeli, görsel + işitsel + sözel 12 soru.
// IQ testi formatından ilham alınmış soru tipleri; IQ puanı ya da tanı üretmez.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Accessibility, Ear, Eye, MessageSquareText, Play } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { pretestService } from '../services/pretestService.js'
import { syncProfile } from '../services/profileSync.js'
import { gradeToTier, tierLabel } from '../utils/grade.js'
import AudioPlayer from './AudioPlayer.jsx'
import { questionsForTier, seedOf } from './bank/index.js'
import { PREFERENCE, preferenceScores } from './bank/preference.js'
import { scoreSession } from './engine/scoring.js'
import ResultReport from './ResultReport.jsx'
import MatrixGrid from './svg/MatrixGrid.jsx'
import OptionSvgCard from './svg/OptionSvgCard.jsx'
import { describeCell } from './svg/cell.js'

const BADGE = { visual: [Eye, 'Görsel'], audio: [Ear, 'İşitsel'], verbal: [MessageSquareText, 'Sözel'] }
const A11Y_KEY = 'mg.a11y.audio'

export default function PretestRunner({ grade, studentId, onLearn }) {
  const tier = gradeToTier(grade)
  // Her öğrenci ve her denemede eşdeğer soruların farklı biçimleri gelir.
  const [attempt, setAttempt] = useState(() => pretestService.history(studentId).length)
  const questions = useMemo(() => questionsForTier(tier, seedOf(`${studentId}:${attempt}`)), [tier, studentId, attempt])
  const [stage, setStage] = useState('intro')
  const [accessible, setAccessible] = useState(() => localStorage.getItem(A11Y_KEY) === '1')
  const [i, setI] = useState(0)
  const [choice, setChoice] = useState(null)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [picks, setPicks] = useState({})
  const [pi, setPi] = useState(0)
  const t0 = useRef(0)
  const listens = useRef(0)

  const q = questions[i]
  useEffect(() => {
    t0.current = performance.now()
    listens.current = 0
  }, [i, stage])

  const toggleA11y = () => setAccessible((v) => { localStorage.setItem(A11Y_KEY, v ? '0' : '1'); return !v })

  const next = useCallback(() => {
    if (choice === null) return
    const rec = { choice, responseTimeMs: Math.round(performance.now() - t0.current), replays: Math.max(0, listens.current - 1) }
    const all = { ...answers, [q.id]: rec }
    setAnswers(all)
    if (i + 1 < questions.length) {
      setI(i + 1)
      setChoice(null)
      return
    }
    setStage('pref') // performans soruları bitti; kısa tercih anketi
  }, [choice, answers, q, i, questions])

  function pick(channel) {
    const all = { ...picks, [PREFERENCE[pi].id]: channel }
    setPicks(all)
    if (pi + 1 < PREFERENCE.length) return setPi(pi + 1)
    const res = { ...scoreSession(questions, answers), preference: preferenceScores(all) }
    pretestService.save(studentId, { grade, tier, channels: res.channels, dominant: res.dominant, overallPct: res.overallPct, details: res.details, preference: res.preference })
    syncProfile(studentId, grade)
    setResult(res)
    setStage('result')
  }

  useEffect(() => {
    if (stage !== 'quiz') return undefined
    const on = (e) => {
      const n = Number(e.key)
      if (n >= 1 && n <= q.options.length) setChoice(n - 1)
      else if (e.key === 'Enter' && choice !== null) next()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [stage, q, choice, next])

  function restart() {
    setAnswers({}); setI(0); setChoice(null); setResult(null); setPicks({}); setPi(0); setAttempt((a) => a + 1); setStage('intro')
  }

  if (stage === 'pref') {
    const item = PREFERENCE[pi]
    return (
      <div className="pretest-wrap">
        <section className="card stack">
          <span className="pill lab-pill">Kısa anket · {pi + 1}/{PREFERENCE.length}</span>
          <p className="muted small">Doğru ya da yanlış cevap yok; sana en yakın olanı seç.</p>
          <h3 style={{ margin: 0 }}>{item.q}</h3>
          <div className="opt-grid text" role="radiogroup" aria-label="Tercih">
            {Object.entries(item.o).map(([ch, text]) => (
              <button key={ch} className="opt" onClick={() => pick(ch)}>{text}</button>
            ))}
          </div>
        </section>
      </div>
    )
  }

  if (stage === 'result') return <ResultReport result={result} questions={questions} grade={grade} onRetry={restart} onLearn={onLearn} />

  if (stage === 'intro')
    return (
      <div className="pretest-wrap">
        <section className="card stack">
          <span className="pill lab-pill">Bilişsel Eğilim ve Öğrenme Profili</span>
          <h2 style={{ margin: 0 }}>{tierLabel(grade)} testi</h2>
          <p className="muted">{questions.length} soru ve 6 soruluk kısa bir anket. {questions.some((x) => x.group) ? 'Aynı tür sorular görsel, sesli ya da yazılı olarak karışık gelir; hangi biçimde daha iyi çözdüğünü görürüz.' : '4 görsel, 4 işitsel, 4 sözel soru.'} Süre baskısı yoktur; zor sorular daha çok puan getirir.</p>
          <ul className="muted small intro-list">
            <li><Eye size={14} /> Görsel: örüntü ve matris soruları</li>
            <li><Ear size={14} /> İşitsel: sesi dinleyip cevapla (kulaklık önerilir). Her soruda 2 tekrar dinleme hakkın var.</li>
            <li><MessageSquareText size={14} /> Sözel: analoji, mantık ve çıkarım</li>
          </ul>
          <label className="a11y-toggle">
            <input type="checkbox" checked={accessible} onChange={toggleA11y} />
            <Accessibility size={16} /> Engelsiz Erişim: sesli soruların metnini ve görsel ritmini göster
          </label>
          <p className="muted small">Bu bir IQ puanı ya da psikolojik tanı üretmez.</p>
          <button className="primary big" onClick={() => setStage('quiz')}><Play size={16} /> Teste Başla</button>
        </section>
      </div>
    )

  const [Badge, badgeLabel] = BADGE[q.channel]
  return (
    <div className="pretest-wrap">
      <section className="card stack">
        <div className="toolbar">
          <span className="pill lab-pill"><Badge size={13} /> {badgeLabel}</span>
          <span className="pill">{q.difficulty}</span>
          <span className="spacer" />
          <small className="muted">{i + 1} / {questions.length}</small>
        </div>
        <div className="progress" role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={questions.length}><span style={{ width: `${((i + 1) / questions.length) * 100}%` }} /></div>

        <AnimatePresence mode="wait">
          <motion.div key={q.id} className="stack" initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.18 }}>
            <p className="soru">{q.prompt}</p>
            {q.channel === 'visual' && (
              <div className="matrix-wrap">
                <MatrixGrid rows={q.matrix.rows} cols={q.matrix.cols} cells={q.matrix.cells} max={q.matrix.max ?? 360}
                  label={`Matris: ${q.matrix.cells.map((c) => describeCell(c)).join('; ')}`} />
              </div>
            )}
            {q.channel === 'audio' && <AudioPlayer q={q} accessible={accessible} onListen={() => { listens.current += 1 }} />}
            <div className={`opt-grid ${q.channel === 'verbal' ? 'text' : ''}`} role="radiogroup" aria-label="Seçenekler">
              {q.options.map((opt, k) => (
                <OptionSvgCard key={k} index={k} opt={opt} selected={choice === k} onSelect={() => setChoice(k)} />
              ))}
            </div>
            <div className="toolbar">
              <small className="muted">Klavye: 1-{q.options.length} seç, Enter ilerle</small>
              <span className="spacer" />
              <button className="primary" disabled={choice === null} onClick={next}>
                {i + 1 === questions.length ? 'Bitir' : 'İleri'} <ArrowRight size={15} />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  )
}
