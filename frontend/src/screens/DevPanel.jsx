// Geliştirici paneli: backend'in uçtan uca çalıştığını görmek ve demo akışını tek tıkla oynatmak için.
// Sunumda gizlidir; yalnızca adres çubuğunda ?dev=1 varken görünür.
import { useState } from 'react'
import { pick, postEvent, resetStudent } from '../api.js'

const RISK_COLOR = { green: '#2e9e5b', yellow: '#d9a400', red: '#d64545' }

export default function DevPanel() {
  const [log, setLog] = useState([])
  const [risk, setRisk] = useState(null)
  const [rec, setRec] = useState(null)
  const [text, setText] = useState('Bunu zaten yapamıyorum')

  async function send(type, payload) {
    try {
      const derived = await postEvent(type, payload)
      const r = pick(derived, 'DROPOUT_RISK_UPDATED')
      if (r) setRisk(r)
      const c = pick(derived, 'CONTENT_RECOMMENDED')
      if (c) setRec(c)
      setLog((l) => [{ type, payload, derived }, ...l].slice(0, 30))
    } catch (e) {
      setLog((l) => [{ type, error: String(e) }, ...l])
    }
  }

  async function demo() {
    await resetStudent()
    await send('SESSION_STARTED', { sinif: 8, ders_id: 'fen', node_id: 's08.fen.u03.k06' })
    for (const q of ['q_k06_1', 'q_k06_2', 'q_k06_3'])
      await send('ANSWER_SUBMITTED', { node_id: 's08.fen.u03.k06', question_id: q, correct: false, time_s: 4 })
    await send('CHAT_MESSAGE_SENT', { text: 'Bunu zaten yapamıyorum', message_id: 'm1' })
    await send('SELF_REPORT_SUBMITTED', { label: 'kaygı' })
    await send('CONTENT_VIEWED', { node_id: 's08.fen.u03.k03', content_type: 'ozet', progress: 1 })
    await send('ANSWER_SUBMITTED', { node_id: 's08.fen.u03.k03', question_id: 'e_k03_1', correct: true, time_s: 9 })
    await send('ANSWER_SUBMITTED', { node_id: 's08.fen.u03.k03', question_id: 'e_k03_2', correct: true, time_s: 8 })
    await send('LAB_COMPLETED', { lab_id: 'lab_tank', node_id: 's08.fen.u03.k06', trials: 3, controlled_ratio: 1,
      prediction_correct: false, time_to_correct_s: 40, misconception_resolved: true, success: true })
  }

  return (
    <section className="grid2">
      <div className="card">
        <h2>Olay gönder</h2>
        <button onClick={demo}>▶ Demo senaryosunu oynat</button>{' '}
        <button onClick={() => resetStudent().then(() => { setLog([]); setRisk(null); setRec(null) })}>Sıfırla</button>
        <hr />
        <button onClick={() => send('ANSWER_SUBMITTED', { node_id: 's08.fen.u03.k06', question_id: 'q_k06_1', correct: false, time_s: 4 })}>
          k06: hızlı yanlış
        </button>{' '}
        <button onClick={() => send('ANSWER_SUBMITTED', { node_id: 's08.fen.u03.k06', question_id: 'q_k06_1', correct: true, time_s: 28 })}>
          k06: doğru
        </button>
        <p>
          <input value={text} onChange={(e) => setText(e.target.value)} style={{ width: '70%' }} />{' '}
          <button onClick={() => send('CHAT_MESSAGE_SENT', { text, message_id: `m${Date.now()}` })}>Sohbet</button>
        </p>
        {risk && (
          <p>
            Risk: <b style={{ color: RISK_COLOR[risk.level] }}>{risk.risk} ({risk.level})</b>
          </p>
        )}
        {rec && (
          <p>
            Öneri: <b>{rec.node_name}</b> → {rec.package.join(' + ')}
            <br />
            <small>{rec.reason}</small>
          </p>
        )}
      </div>
      <div className="card log">
        <h2>Olay günlüğü</h2>
        {log.map((x, i) => (
          <details key={i}>
            <summary>
              {x.type} → {x.error ?? x.derived.map((d) => d.event_type).join(', ')}
            </summary>
            <pre>{JSON.stringify(x, null, 2)}</pre>
          </details>
        ))}
      </div>
    </section>
  )
}
