// Ön-Test: GET /pretest?sinif= → 9 madde, ProgressRing, SparkleBurst, akıcı soru geçişleri ve başlangıç hipotezi profili.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, ChevronUp, RotateCcw, Sparkles } from 'lucide-react'
import { getPretest, pick, postEvent } from '../api.js'
import { ErrorBox, QuestionText } from '../components.jsx'
import { ProgressRing, SparkleBurst } from '../components/Gamification.jsx'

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
            <button className="ghost" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Yukarı taşı">
              <ChevronUp size={15} />
            </button>
            <button className="ghost" disabled={i === order.length - 1} onClick={() => move(i, 1)} aria-label="Aşağı taşı">
              <ChevronDown size={15} />
            </button>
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
            <button
              key={k}
              className={`option ${value === k ? 'chosen' : ''}`}
              onClick={() => onChange(k)}
              aria-pressed={value === k}
            >
              <span className="opt-key">{k.toUpperCase()}</span>
              <span>{v}</span>
            </button>
          ))}
        </div>
      )
    case 'acik_uclu':
      return <textarea rows={3} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="1–2 cümleyle açıkla…" />
    case 'sira':
      return <OrderItem item={item} value={value} onChange={onChange} />
    case 'likert':
      return (
        <div className="likert">
          {LIKERT.map((l, i) => (
            <button key={l} className={value === i + 1 ? 'chosen' : ''} onClick={() => onChange(i + 1)} aria-pressed={value === i + 1}>
              <b className="mono">{i + 1}</b>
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
      <span className="mastery">
        <span className="mastery-fill" style={{ width: `${Math.round(value * 100)}%` }} />
      </span>
      <b className="mono">{Math.round(value * 100)}%</b>
    </div>
  )
}

export default function Pretest({ sinif: initialSinif = 8, dersId, onRec, onReward }) {
  const [sinif, setSinif] = useState(initialSinif)
  const [items, setItems] = useState(null)
  const [answers, setAnswers] = useState({})
  const [i, setI] = useState(0)
  const [profile, setProfile] = useState(null)
  const [rec, setRec] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [burst, setBurst] = useState(0)
  const started = useRef(false)

  useEffect(() => {
    let alive = true
    getPretest(sinif, dersId)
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
  }, [sinif, dersId])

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
      const derived = await postEvent('DIAGNOSTIC_COMPLETED', { responses, sinif, ders_id: dersId })
      setProfile(pick(derived, 'PROFILE_ASSIGNED') ?? null)
      setRec(pick(derived, 'CONTENT_RECOMMENDED') ?? null)
      setBurst((b) => b + 1)
      onReward?.({ xp: 60 })
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  if (profile)
    return (
      <div className="pretest-wrap">
        <motion.div
          className="card lesson-stage stack"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <SparkleBurst trigger={burst} />
          <div className="toolbar">
            <h2 style={{ margin: 0 }}>Başlangıç Profilin</h2>
            <span className="pill lab-pill"><Sparkles size={13} /> +60 XP</span>
          </div>
          <div className="banner info">
            Bu bir etiket değil, başlangıç hipotezi. Ders ilerledikçe cevaplarına göre otomatik güncellenir.
          </div>
          <Bar label="Görsel anlatım" value={profile.w_visual} />
          <Bar label="Sözel anlatım" value={profile.w_verbal} />
          <Bar label="Duyuşsal destek ihtiyacı" value={profile.w_affective} />
          {profile.mixed && (
            <p className="muted">Dengeli bir profilin var: hem görsel hem sözel anlatım sana uygun görünüyor.</p>
          )}
          <div className="toolbar">
            {rec && onRec && (
              <button className="primary big" onClick={() => onRec(rec)}>
                Derse Başla: {rec.node_name} <ArrowRight size={17} />
              </button>
            )}
            <button className="ghost" onClick={() => { setProfile(null); setI(0); setAnswers({}) }}>
              <RotateCcw size={15} /> Testi Tekrar Çöz
            </button>
          </div>
        </motion.div>
      </div>
    )

  const item = items?.[i]
  const answered = (it) => it.type === 'sira' || (answers[it.id] !== undefined && answers[it.id] !== '')

  return (
    <div className="pretest-wrap">
      <div className="card stack">
        <div className="toolbar">
          <div>
            <h2 style={{ margin: 0 }}>Ön-Test</h2>
            <small className="muted">Sınıf bandı: {band(sinif)}. sınıf</small>
          </div>
          <span className="spacer" />
          <label className="toolbar" style={{ gap: 8 }}>
            <span className="muted small">Sınıf</span>
            <select
              value={sinif}
              onChange={(e) => {
                setItems(null)
                setSinif(Number(e.target.value))
              }}
            >
              {Array.from({ length: 12 }, (_, k) => (
                <option key={k + 1} value={k + 1}>
                  {k + 1}. Sınıf
                </option>
              ))}
            </select>
          </label>
          {items && <ProgressRing value={i + 1} total={items.length} />}
        </div>

        <ErrorBox error={error} />
        {!items && !error && <p className="muted">Sorular yükleniyor…</p>}

        {item && (
          <AnimatePresence mode="wait">
            <motion.div
              key={item.id}
              className="stack"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
            >
              <QuestionText text={item.soru} />
              {item.gorsel && <p className="gorsel">{item.gorsel}</p>}
              <Item item={item} value={answers[item.id]} onChange={(v) => setAnswers((a) => ({ ...a, [item.id]: v }))} />
              <div className="toolbar" style={{ paddingTop: 6 }}>
                <button className="ghost" disabled={i === 0} onClick={() => setI(i - 1)}>
                  <ArrowLeft size={16} /> Geri
                </button>
                <span className="spacer" />
                {i < items.length - 1 ? (
                  <button className="primary" disabled={!answered(item)} onClick={() => setI(i + 1)}>
                    İleri <ArrowRight size={16} />
                  </button>
                ) : (
                  <button className="primary big" disabled={busy || !items.every(answered)} onClick={submit}>
                    <CheckCircle2 size={17} /> Testi Bitir
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}
