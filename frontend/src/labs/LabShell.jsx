// Laboratuvarlar için ortak "Tahmin Et → Gözle → Açıkla" kabuğu (docs/TASARIM.md §5).
import { useRef, useState } from 'react'
import { postEvent } from '../api.js'

function Choice({ item, value, onChange, disabled, feedback }) {
  return (
    <fieldset className="choice">
      <legend>{item.soru}</legend>
      {Object.entries(item.secenekler).map(([k, v]) => (
        <label key={k} className={`opt ${value === k ? 'chosen' : ''} ${feedback && value === k ? (k === item.dogru ? 'ok' : 'bad') : ''}`}>
          <input type="radio" name={item.id} checked={value === k} disabled={disabled} onChange={() => onChange(k)} />
          {v}
        </label>
      ))}
    </fieldset>
  )
}

const STEPS = [
  ['predict', '1. Tahmin et'],
  ['observe', '2. Gözle'],
  ['explain', '3. Açıkla'],
  ['done', '✓'],
]

/**
 * Ortak deney akışı.
 * - predictions / explains: [{ id, soru, secenekler, dogru, kavram? }]. Aynı 'kavram' iki listede de varsa
 *   ve tahmin yanlışsa, açıklamadaki doğru cevap "kavram yanılgısı giderildi" sayılır.
 * - vars: deneyin anlık değişkenleri (ör. { delik, sivi, kap }). Her "Çalıştır" bir deneme kaydeder.
 * - children({ phase, run, lastRun }): kontroller + canvas. lastRun: son çalıştırılan değişkenler (yoksa null).
 */
export default function LabShell({ labId, nodeId, title, intro, predictions, explains, vars, minTrials = 3, onDerived, onDone, children }) {
  const [phase, setPhase] = useState('predict')
  const [pred, setPred] = useState({})
  const [expl, setExpl] = useState({})
  const [checked, setChecked] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [trials, setTrials] = useState([])
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const startRef = useRef(0)

  const send = async (type, payload) => {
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

  function run() {
    setTrials((t) => [...t, { ...vars }])
  }
  const lastRun = trials.length ? trials[trials.length - 1] : null
  const sameAsLast = lastRun && Object.keys(vars).every((k) => vars[k] === lastRun[k])

  // controlled_ratio: ardışık denemelerin kaçında yalnızca TEK değişken değişti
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
      lab_id: labId, node_id: nodeId, trials: trials.length, controlled_ratio: controlledRatio(),
      prediction_correct: predictionCorrect, time_to_correct_s: elapsed, misconception_resolved: misconceptionResolved, success,
    }
    setResult(payload)
    setPhase('done')
    await send('LAB_COMPLETED', payload)
    setBusy(false)
  }

  function check() {
    setChecked(true)
    setAttempts((a) => a + 1)
    if (explains.every((e) => expl[e.id] === e.dogru)) finish(true)
  }

  return (
    <div className="card lab">
      <div className="lab-head">
        <h2>🧪 {title}</h2>
        <ol className="lab-steps">
          {STEPS.map(([k, label]) => (
            <li key={k} className={k === phase ? 'active' : ''}>{label}</li>
          ))}
        </ol>
      </div>

      {phase === 'predict' && (
        <div className="stack">
          <p>{intro}</p>
          <p><b>Önce tahmin et:</b> deneyi çalıştırmadan ne olacağını düşün.</p>
          {predictions.map((p) => (
            <Choice key={p.id} item={p} value={pred[p.id]} onChange={(v) => setPred((s) => ({ ...s, [p.id]: v }))} />
          ))}
          <button className="primary" disabled={predictions.some((p) => !pred[p.id])} onClick={startObserve}>
            Tahminimi kaydet, deneye başla →
          </button>
        </div>
      )}

      {phase === 'observe' && (
        <div className="stack">
          {children({ phase, run, lastRun })}
          <div className="toolbar">
            <button className="primary" onClick={run} disabled={sameAsLast}>▶ Çalıştır</button>
            <span className="muted">
              Deneme: <b>{trials.length}</b>
              {trials.length < minTrials && ` (en az ${minTrials})`}
              {sameAsLast && ' · Bir şeyi değiştir ve tekrar çalıştır'}
            </span>
            <span className="spacer" />
            <button disabled={trials.length < minTrials} onClick={() => setPhase('explain')}>Gözlemlerim tamam →</button>
          </div>
          <p className="muted small">💡 İpucu: Bilim insanları her denemede yalnızca <b>bir</b> şeyi değiştirir.</p>
        </div>
      )}

      {phase === 'explain' && (
        <div className="stack">
          <p><b>Şimdi açıkla:</b> gözlemlerine göre cevapla.</p>
          {explains.map((e) => (
            <Choice key={e.id} item={e} value={expl[e.id]} feedback={checked}
              onChange={(v) => { setChecked(false); setExpl((s) => ({ ...s, [e.id]: v })) }} />
          ))}
          {checked && !busy && <p className="banner warn">Bazı cevaplar henüz doğru değil. Deneye dönüp tekrar bakabilirsin.</p>}
          <div className="toolbar">
            <button onClick={() => setPhase('observe')}>← Deneye dön</button>
            <button className="primary" disabled={busy || explains.some((e) => !expl[e.id])} onClick={check}>Kontrol et</button>
            {attempts >= 2 && <button onClick={() => finish(false)} disabled={busy}>Bitir</button>}
          </div>
        </div>
      )}

      {phase === 'done' && result && (
        <div className="stack">
          <h3>{result.success ? '🎉 Harika, deneyi tamamladın!' : 'Deney bitti. Bir dahaki sefere daha iyi olacak 💪'}</h3>
          <ul>
            <li>Deneme sayısı: {result.trials}</li>
            <li>Kontrollü deney oranı: %{Math.round(result.controlled_ratio * 100)}</li>
            <li>İlk tahminin: {result.prediction_correct ? 'doğruydu ✅' : 'farklıydı, ama deney sana gösterdi 🔍'}</li>
            {result.misconception_resolved === true && <li>Yaygın bir yanılgıyı düzelttin 👏</li>}
          </ul>
          <button className="primary" onClick={onDone} disabled={busy}>Devam →</button>
        </div>
      )}
    </div>
  )
}
