// Sınıf ve ders seçimi: GET /catalog → 1–12 sınıf kartları → ders kartları. Seçimde SESSION_STARTED gönderilir.
import { useEffect, useState } from 'react'
import { STUDENT_ID, getCatalog, pick, postEvent } from '../api.js'
import { DurumBadge, ErrorBox } from '../components.jsx'

const KADEME_AD = { ilkokul: 'İlkokul', ortaokul: 'Ortaokul', lise: 'Lise' }
const DERS_EMOJI = {
  turkce: '📖', matematik: '📐', fen: '🔬', hayat_bilgisi: '🌿', sosyal: '🧭', ingilizce: '🌐',
  fizik: '⚛️', kimya: '🧪', biyoloji: '🧬', tarih: '🏛️', cografya: '🗺️',
}
const kademeOf = (s) => (s <= 4 ? 'ilkokul' : s <= 8 ? 'ortaokul' : 'lise')

export default function Select({ onStart, onKademe, onPretest, initialSinif }) {
  const [catalog, setCatalog] = useState(null)
  const [error, setError] = useState(null)
  const [sinif, setSinif] = useState(initialSinif ?? null)
  const [starting, setStarting] = useState(null)
  const [tries, setTries] = useState(0)

  useEffect(() => {
    let alive = true
    getCatalog()
      .then((d) => alive && setCatalog(d))
      .catch((e) => alive && setError(e))
    return () => { alive = false }
  }, [tries])

  const load = () => {
    setError(null)
    setTries((t) => t + 1)
  }

  // 12 sınıf her zaman görünür; katalogda olmayan sınıf da "yakında" olarak listelenir.
  const siniflar = Array.from({ length: 12 }, (_, i) => {
    const s = catalog?.siniflar.find((x) => x.sinif === i + 1)
    return { sinif: i + 1, kademe: s?.kademe ?? kademeOf(i + 1), dersler: s?.dersler ?? [] }
  })
  const secili = siniflar.find((s) => s.sinif === sinif)

  function chooseSinif(s) {
    setSinif(s.sinif)
    onKademe?.(s.kademe)
  }

  async function chooseDers(d) {
    setStarting(d.ders_id)
    setError(null)
    try {
      const derived = await postEvent('SESSION_STARTED', { sinif: secili.sinif, ders_id: d.ders_id, node_id: null })
      const rec = pick(derived, 'CONTENT_RECOMMENDED') ?? null
      onStart({ sinif: secili.sinif, kademe: secili.kademe, ders_id: d.ders_id, ders_adi: d.ders_adi, durum: d.durum }, rec)
    } catch (e) {
      setError(e)
    } finally {
      setStarting(null)
    }
  }

  return (
    <div className="stack">
      <section className="hero">
        <div>
          <h1>Merhaba, {STUDENT_ID}</h1>
          <p>
            Sınıfını ve dersini seç, konu haritasından kendi hızında ilerle. Takıldığında kısa özetler ve etkileşimli
            deneylerle hemen yanında olacağız.
          </p>
        </div>
        {onPretest && (
          <div className="hero-actions">
            <button className="hero-btn" onClick={onPretest}>Önce Ön-Testi Çöz →</button>
          </div>
        )}
      </section>

      <ErrorBox error={error} onRetry={catalog ? null : load} />

      <section className="card">
        <div className="section-head">
          <h2>Kaçıncı sınıftasın?</h2>
          <span className="muted small">1–4 İlkokul · 5–8 Ortaokul · 9–12 Lise</span>
        </div>
        {!catalog && !error && <p className="muted">Yükleniyor…</p>}
        <div className="grid-cards sinif-grid">
          {siniflar.map((s) => (
            <button
              key={s.sinif}
              className={`sinif-card k-${s.kademe} ${s.sinif === sinif ? 'selected' : ''}`}
              onClick={() => chooseSinif(s)}
              aria-pressed={s.sinif === sinif}
            >
              <span className="big">{s.sinif}</span>
              <span>. sınıf</span>
              <small>{KADEME_AD[s.kademe]}</small>
              {s.dersler.length === 0 && <small className="soon">yakında</small>}
            </button>
          ))}
        </div>
      </section>

      {secili && (
        <section className="card" key={secili.sinif}>
          <div className="section-head">
            <h2>{secili.sinif}. sınıf dersleri</h2>
            <span className="pill">{KADEME_AD[secili.kademe]}</span>
          </div>
          {secili.dersler.length === 0 ? (
            <p className="soon-big">Bu sınıfın dersleri yakında eklenecek.</p>
          ) : (
            <div className="grid-cards">
              {secili.dersler.map((d) => (
                <button key={d.ders_id} className="ders-card" onClick={() => chooseDers(d)} disabled={!!starting}>
                  <span className="emoji">{DERS_EMOJI[d.ders_id] ?? '📘'}</span>
                  <strong>{d.ders_adi}</strong>
                  <div className="ders-meta">
                    <DurumBadge durum={d.durum} />
                    {(d.unite_sayisi != null || d.konu_sayisi != null) && (
                      <small className="muted">
                        {d.unite_sayisi ?? '?'} ünite · {d.konu_sayisi ?? '?'} konu
                      </small>
                    )}
                  </div>
                  {starting === d.ders_id && <small className="muted">Başlatılıyor…</small>}
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
