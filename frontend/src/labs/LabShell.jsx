// Astra AI tarzı karanlık stüdyo kabuğu: 1. Tahmin Et → 2. Gözle → 3. Açıkla → ✓ Sonuç.
// Backend'e yalnızca geçerli nodeId ve reportEvents=true olduğunda LAB_STARTED / LAB_COMPLETED gönderir.
import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, Play, RotateCcw, Sparkles } from 'lucide-react'
import { postEvent } from '../api.js'
import { SparkleBurst } from '../components/Gamification.jsx'

function Choice({ item, value, onChange, disabled, feedback }) {
  return (
    <fieldset className="choice">
      <legend>{item.soru}</legend>
      {Object.entries(item.secenekler).map(([k, v]) => (
        <label
          key={k}
          className={`opt ${value === k ? 'chosen' : ''} ${feedback && value === k ? (k === item.dogru ? 'ok' : 'bad') : ''}`}
        >
          <input type="radio" name={item.id} checked={value === k} disabled={disabled} onChange={() => onChange(k)} />
          <span>{v}</span>
        </label>
      ))}
    </fieldset>
  )
}

const STEPS = [
  ['predict', '1. Tahmin Et'],
  ['observe', '2. Gözle'],
  ['explain', '3. Açıkla'],
  ['done', 'Sonuç'],
]

export default function LabShell({
  labId,
  nodeId,
  reportEvents = true,
  title,
  subtitle,
  intro,
  predictions,
  explains,
  vars,
  minTrials = 3,
  runLabel = 'Deneyi Çalıştır',
  allowRepeatRun = false,
  onRun,
  onDerived,
  onDone,
  onBack,
  onReward,
  children,
}) {
  const [phase, setPhase] = useState('predict')
  const [pred, setPred] = useState({})
  const [expl, setExpl] = useState({})
  const [checked, setChecked] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [trials, setTrials] = useState([])
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [burst, setBurst] = useState(0)
  const startRef = useRef(0)

  const send = async (type, payload) => {
    if (!reportEvents || !nodeId) return
    try {
      const derived = await postEvent(type, payload)
      onDerived?.(derived)
    } catch (e) {
      console.warn(type, e)
    }
  }

  async function startObserve() {
    startRef.current = performance.now()
    const prediction = predictions.map((p) => `${p.id}:${pred[p.id]} (${p.secenekler[pred[p.id]]})`).join('; ')
    setPhase('observe')
    await send('LAB_STARTED', { lab_id: labId, node_id: nodeId, prediction })
  }

  function run(customVars) {
    const next = { ...(customVars ?? vars) }
    setTrials((t) => [...t, next])
    onRun?.(next)
  }

  const lastRun = trials.length ? trials[trials.length - 1] : null
  const sameAsLast = !allowRepeatRun && lastRun && Object.keys(vars).every((k) => vars[k] === lastRun[k])

  function controlledRatio() {
    if (trials.length < 2) return 0
    let ok = 0
    for (let i = 1; i < trials.length; i++) {
      const changed = Object.keys(trials[i]).filter((k) => trials[i][k] !== trials[i - 1][k]).length
      if (changed === 1) ok++
    }
    return Math.round((ok / (trials.length - 1)) * 100) / 100
  }

  async function finish(success) {
    setBusy(true)
    const elapsed = Math.round((performance.now() - startRef.current) / 100) / 10
    const predictionCorrect = predictions.every((p) => pred[p.id] === p.dogru)
    const mis = predictions.filter((p) => p.kavram && pred[p.id] !== p.dogru)
    const misconceptionResolved = mis.length
      ? mis.every((p) => explains.filter((e) => e.kavram === p.kavram).every((e) => expl[e.id] === e.dogru))
      : null
    const payload = {
      lab_id: labId,
      node_id: nodeId,
      trials: trials.length,
      controlled_ratio: controlledRatio(),
      prediction_correct: predictionCorrect,
      time_to_correct_s: elapsed,
      misconception_resolved: misconceptionResolved,
      success,
    }
    setResult(payload)
    setPhase('done')
    if (success) {
      setBurst((b) => b + 1)
      onReward?.({ xp: 50, labId })
    }
    await send('LAB_COMPLETED', payload)
    setBusy(false)
  }

  function check() {
    setChecked(true)
    setAttempts((a) => a + 1)
    if (explains.every((e) => expl[e.id] === e.dogru)) finish(true)
  }

  const phaseIdx = STEPS.findIndex(([k]) => k === phase)

  return (
    <div className="lab-studio">
      <SparkleBurst trigger={burst} />
      <div className="lab-head">
        <div className="toolbar">
          {onBack && (
            <button className="ghost" onClick={onBack}>
              <ArrowLeft size={16} /> Stüdyo
            </button>
          )}
          <div className="lab-title-col">
            <h2>{title}</h2>
            {subtitle && <small className="muted">{subtitle}</small>}
          </div>
        </div>
        <ol className="lab-steps">
          {STEPS.map(([k, label], idx) => (
            <li key={k} className={k === phase ? 'active' : idx < phaseIdx ? 'done' : ''}>
              {label}
            </li>
          ))}
        </ol>
      </div>

      {phase === 'predict' && (
        <motion.div className="stack" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <p className="ozet" style={{ margin: 0 }}>{intro}</p>
          <div className="banner info">
            <strong>Önce tahmin et:</strong> Deneyi çalıştırmadan önce ne olacağını düşünelim.
          </div>
          <div className="stack-sm">
            {predictions.map((p) => (
              <Choice key={p.id} item={p} value={pred[p.id]} onChange={(v) => setPred((s) => ({ ...s, [p.id]: v }))} />
            ))}
          </div>
          <div className="toolbar">
            <button className="primary big" disabled={predictions.some((p) => !pred[p.id])} onClick={startObserve}>
              Tahminimi Kaydet ve Deneye Başla <ArrowRight size={17} />
            </button>
          </div>
        </motion.div>
      )}

      {phase === 'observe' && (
        <motion.div className="stack" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {children({ phase, run, lastRun, trialsCount: trials.length })}
          <div className="toolbar" style={{ paddingTop: 4 }}>
            <button className="primary" onClick={() => run()} disabled={sameAsLast}>
              <Play size={16} /> {runLabel}
            </button>
            <span className="pill">
              Deneme: <b className="mono">{trials.length}</b>
              {trials.length < minTrials && ` / min ${minTrials}`}
            </span>
            {sameAsLast && <span className="muted small">Yeni deneme için bir değişkeni değiştir.</span>}
            <span className="spacer" />
            <button className="primary" disabled={trials.length < minTrials} onClick={() => setPhase('explain')}>
              Gözlemlerim Tamam <ArrowRight size={16} />
            </button>
          </div>
          <p className="muted small" style={{ margin: 0 }}>
            İpucu: Kontrollü deney için her seferinde yalnızca <b>bir</b> değişkeni değiştir.
          </p>
        </motion.div>
      )}

      {phase === 'explain' && (
        <motion.div className="stack" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="banner info">
            <strong>Şimdi açıkla:</strong> Canlı simülasyonda gözlemlediklerine göre soruları yanıtla.
          </div>
          {explains.map((e) => (
            <Choice
              key={e.id}
              item={e}
              value={expl[e.id]}
              feedback={checked}
              onChange={(v) => {
                setChecked(false)
                setExpl((s) => ({ ...s, [e.id]: v }))
              }}
            />
          ))}
          {checked && !busy && (
            <div className="banner warn">Bazı cevaplar henüz tam doğru değil. Deneye dönüp tekrar gözlemleyebilirsin.</div>
          )}
          <div className="toolbar">
            <button className="ghost" onClick={() => setPhase('observe')}>
              <ArrowLeft size={16} /> Deneye Dön
            </button>
            <button className="primary" disabled={busy || explains.some((e) => !expl[e.id])} onClick={check}>
              <CheckCircle2 size={16} /> Cevapları Kontrol Et
            </button>
            {attempts >= 2 && (
              <button className="ghost" onClick={() => finish(false)} disabled={busy}>
                Deneyi Bitir
              </button>
            )}
          </div>
        </motion.div>
      )}

      {phase === 'done' && result && (
        <motion.div className="stack" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
          <div className={`banner ${result.success ? 'ok' : 'info'}`}>
            <Sparkles size={20} />
            <strong>
              {result.success
                ? 'Tebrikler! Deneyi başarıyla tamamladın (+50 XP).'
                : 'Deney tamamlandı. Bir sonraki denemede daha güçlü olacaksın.'}
            </strong>
          </div>
          <div className="telemetry-strip">
            <div className="telemetry-box">
              <small>Deneme Sayısı</small>
              <strong>{result.trials}</strong>
            </div>
            <div className="telemetry-box">
              <small>Kontrollü Deney</small>
              <strong>%{Math.round(result.controlled_ratio * 100)}</strong>
            </div>
            <div className="telemetry-box">
              <small>İlk Tahmin</small>
              <strong style={{ color: result.prediction_correct ? '#15803D' : '#1F5F5B' }}>
                {result.prediction_correct ? 'Doğruydu' : 'Keşfedildi'}
              </strong>
            </div>
            {result.misconception_resolved === true && (
              <div className="telemetry-box">
                <small>Kavram Yanılgısı</small>
                <strong style={{ color: '#15803D' }}>Giderildi</strong>
              </div>
            )}
          </div>
          <div className="toolbar">
            <button
              className="ghost"
              onClick={() => {
                setPhase('observe')
                setChecked(false)
                setResult(null)
              }}
            >
              <RotateCcw size={15} /> Tekrar Gözlemle
            </button>
            {onDone && (
              <button className="primary" onClick={onDone} disabled={busy}>
                Devam Et <ArrowRight size={16} />
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  )
}
