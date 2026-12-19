// Ön-test: GET /pretest?sinif= → 9 madde (cevaplar gelmez). Tipler: secim, acik_uclu, sira, likert, senaryo.
// Başlarken DIAGNOSTIC_STARTED, bitince DIAGNOSTIC_COMPLETED; dönen PROFILE_ASSIGNED "başlangıç hipotezi" olarak gösterilir.
import { useEffect, useRef, useState } from 'react'
import { getPretest, pick, postEvent } from '../api.js'
import { ErrorBox } from '../components.jsx'

const LIKERT = ['Hiç katılmıyorum', 'Katılmıyorum', 'Kararsızım', 'Katılıyorum', 'Tamamen katılıyorum']
const band = (s) => (s <= 4 ? '1–4' : s <= 8 ? '5–8' : '9–12')

function OrderItem({ item, value, onChange }) {
  const order = value ?? Object.keys(item.adimlar)
  const move = (i, d) => {
    const next = [...order]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  return (
    <ol className="order">
      {order.map((k, i) => (
        <li key={k}>
          <span>{item.adimlar[k]}</span>
          <span className="order-btns">
            <button disabled={i === 0} onClick={() => move(i, -1)} aria-label="Yukarı taşı">▲</button>
            <button disabled={i === order.length - 1} onClick={() => move(i, 1)} aria-label="Aşağı taşı">▼</button>
          </span>
        </li>
      ))}
    </ol>
  )
}

function Item({ item, value, onChange }) {
  switch (item.type) {
    case 'secim':
    case 'senaryo':
      return (
        <div className="options">
          {Object.entries(item.secenekler ?? {}).map(([k, v]) => (
            <button key={k} className={`option ${value === k ? 'chosen' : ''}`} onClick={() => onChange(k)} aria-pressed={value === k}>
              <b>{k.toUpperCase()})</b> {v}
            </button>
          ))}
        </div>
      )
    case 'acik_uclu':
      return <textarea rows={3} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="1–2 cümleyle yaz…" />
    case 'sira':
      return <OrderItem item={item} value={value} onChange={onChange} />
    case 'likert':
      return (
        <div className="likert">
          {LIKERT.map((l, i) => (
            <button key={l} className={value === i + 1 ? 'chosen' : ''} onClick={() => onChange(i + 1)} aria-pressed={value === i + 1}>
              <b>{i + 1}</b>
              <small>{l}</small>
            </button>
          ))}
        </div>
      )
    default:
      return <p className="muted">Desteklenmeyen madde tipi: {item.type}</p>
  }
}

function Bar({ label, value }) {
  return (
    <div className="pbar">
      <span>{label}</span>
      <span className="mastery"><span className="mastery-fill" style={{ width: `${Math.round(value * 100)}%` }} /></span>
      <b>{Math.round(value * 100)}%</b>
    </div>
  )
}

export default function Pretest({ sinif: initialSinif = 8, onRec }) {
  const [sinif, setSinif] = useState(initialSinif)
  const [items, setItems] = useState(null)
  const [answers, setAnswers] = useState({})
  const [i, setI] = useState(0)
  const [profile, setProfile] = useState(null)
  const [rec, setRec] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    let alive = true
    getPretest(sinif)
      .then((d) => {
        if (!alive) return
        setItems(d.items)
        setAnswers({})
        setI(0)
        setProfile(null)
      })
      .catch((e) => alive && setError(e))
    return () => {
      alive = false
    }
  }, [sinif])

  useEffect(() => {
    if (items && !started.current) {
      started.current = true
      postEvent('DIAGNOSTIC_STARTED', {}).catch(() => {})
    }
  }, [items])

  async function submit() {
    setBusy(true)
    setError(null)
    try {
      const responses = { ...answers }
      for (const it of items) if (it.type === 'sira' && !responses[it.id]) responses[it.id] = Object.keys(it.adimlar)
      const derived = await postEvent('DIAGNOSTIC_COMPLETED', { responses })
      setProfile(pick(derived, 'PROFILE_ASSIGNED') ?? null)
      setRec(pick(derived, 'CONTENT_RECOMMENDED') ?? null)
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  if (profile)
    return (
      <div className="pretest-wrap">
        <div className="card stack">
        <h2>Başlangıç profilin</h2>
        <p className="banner info">Bu bir etiket değil, başlangıç hipotezi. Ders ilerledikçe senin cevaplarına göre güncellenir.</p>
        <Bar label="Görsel anlatım" value={profile.w_visual} />
        <Bar label="Sözel anlatım" value={profile.w_verbal} />
        <Bar label="Duyuşsal destek ihtiyacı" value={profile.w_affective} />
        {profile.mixed && <p className="muted">Dengeli bir profilin var: iki anlatım türü de sana uygun görünüyor.</p>}
        <div className="toolbar">
          {rec && onRec && <button className="primary" onClick={() => onRec(rec)}>Derse başla: {rec.node_name} →</button>}
          <button onClick={() => { setProfile(null); setI(0); setAnswers({}) }}>Testi tekrar çöz</button>
        </div>
        </div>
      </div>
    )

  const item = items?.[i]
  const answered = (it) => it.type === 'sira' || (answers[it.id] !== undefined && answers[it.id] !== '')
  return (
    <div className="pretest-wrap">
      <div className="card stack">
      <div className="toolbar">
        <h2 style={{ margin: 0 }}>Ön-Test</h2>
        <span className="spacer" />
        <label>
          Sınıf:{' '}
          <select value={sinif} onChange={(e) => { setItems(null); setSinif(Number(e.target.value)) }}>
            {Array.from({ length: 12 }, (_, k) => <option key={k + 1} value={k + 1}>{k + 1}</option>)}
          </select>
        </label>
        <span className="muted small">Bant: {band(sinif)}. sınıf</span>
      </div>
      <ErrorBox error={error} />
      {!items && !error && <p className="muted">Yükleniyor…</p>}
      {item && (
        <>
          <div className="progress"><span style={{ width: `${((i + 1) / items.length) * 100}%` }} /></div>
          <p className="muted small">Soru {i + 1} / {items.length}</p>
          <p className="soru">{item.soru}</p>
          {item.gorsel && <p className="gorsel">🖼️ {item.gorsel}</p>}
          <Item item={item} value={answers[item.id]} onChange={(v) => setAnswers((a) => ({ ...a, [item.id]: v }))} />
          <div className="toolbar">
            <button disabled={i === 0} onClick={() => setI(i - 1)}>← Geri</button>
            <span className="spacer" />
            {i < items.length - 1 ? (
              <button className="primary" disabled={!answered(item)} onClick={() => setI(i + 1)}>İleri →</button>
            ) : (
              <button className="primary" disabled={busy || !items.every(answered)} onClick={submit}>Bitir ✓</button>
            )}
          </div>
        </>
      )}
      </div>
    </div>
  )
}
