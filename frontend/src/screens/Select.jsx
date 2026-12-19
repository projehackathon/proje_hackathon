// Öğrenci Ana Sayfası: sade Hero (sınıf seçimi dahil), kompakt ders filtreleme ve SubjectArtwork'lü ders kartları.
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, FlaskConical, Search, X } from 'lucide-react'
import { STUDENT_ID, getCatalog, pick, postEvent } from '../api.js'
import { ErrorBox } from '../components.jsx'
import ComingSoon from '../components/ComingSoon.jsx'
import GradePicker from '../components/GradePicker.jsx'
import SubjectArtwork from '../components/subjects/SubjectArtwork.jsx'
import { labsForSubject } from '../labs/index.js'
import { subjectVars } from '../theme/subjects.js'
import { tierLabel } from '../utils/grade.js'

const kademeOf = (s) => (s <= 4 ? 'ilkokul' : s <= 8 ? 'ortaokul' : 'lise')

export default function Select({ onStart, onKademe, onPretest, onOpenLabHub, initialSinif, onGradeChange }) {
  const [changing, setChanging] = useState(false)
  const [catalog, setCatalog] = useState(null)
  const [error, setError] = useState(null)
  const sinif = initialSinif ?? 8 // sınıf öğrencinin profilinden gelir; değişiklik onGradeChange ile üstte yapılır
  const [starting, setStarting] = useState(null)
  const [tries, setTries] = useState(0)
  const [query, setQuery] = useState('')
  const [labFilter, setLabFilter] = useState('all') // all | lab

  useEffect(() => {
    let alive = true
    getCatalog()
      .then((d) => alive && setCatalog(d))
      .catch((e) => alive && setError(e))
    return () => {
      alive = false
    }
  }, [tries])

  const load = () => {
    setError(null)
    setTries((t) => t + 1)
  }

  const byGrade = Object.fromEntries(
    Array.from({ length: 12 }, (_, i) => {
      const s = catalog?.siniflar.find((x) => x.sinif === i + 1)
      return [i + 1, { sinif: i + 1, kademe: s?.kademe ?? kademeOf(i + 1), dersler: s?.dersler ?? [] }]
    }),
  )

  const secili = sinif ? byGrade[sinif] : null

  const filteredDersler = useMemo(() => {
    const list = secili?.dersler ?? []
    const q = query.trim().toLocaleLowerCase('tr')
    return list.filter((d) => {
      if (labFilter === 'lab' && labsForSubject(d.ders_id).length === 0) return false
      if (q && !d.ders_adi.toLocaleLowerCase('tr').includes(q)) return false
      return true
    })
  }, [secili, query, labFilter])

  const hasDraft = (secili?.dersler ?? []).some((d) => d.durum === 'taslak_llm')

  function chooseSinif(s) {
    onKademe?.(s.kademe)
    onGradeChange?.(s.sinif)
  }

  async function chooseDers(d) {
    setStarting(d.ders_id)
    setError(null)
    try {
      const derived = await postEvent('SESSION_STARTED', { sinif: secili.sinif, ders_id: d.ders_id, node_id: null })
      const rec = pick(derived, 'CONTENT_RECOMMENDED') ?? null
      onStart(
        { sinif: secili.sinif, kademe: secili.kademe, ders_id: d.ders_id, ders_adi: d.ders_adi, durum: d.durum },
        rec,
      )
    } catch (e) {
      setError(e)
    } finally {
      setStarting(null)
    }
  }

  return (
    <div className="stack">
      {/* Kompakt Hero + Entegre Sınıf Rozeti */}
      <section className="hero-banner home-hero">
        <div className="home-hero-main">
          <div className="home-hero-copy">
            <div className="home-grade-row">
              <span className="pill home-grade-pill">
                <strong>{sinif}. sınıf</strong> · {tierLabel(sinif)}
              </span>
              <button
                type="button"
                className="home-grade-btn"
                onClick={() => setChanging((v) => !v)}
              >
                {changing ? 'Kapat' : 'Sınıfımı değiştir'}
              </button>
            </div>
            <h1>Hoş geldin, {STUDENT_ID}</h1>
            <p>
              Derslerini ve konularını kendi hızında keşfet; etkileşimli sanal laboratuvarlarla
              kavramları deneyerek pekiştir.
            </p>
          </div>
          <div className="hero-actions">
            {onOpenLabHub && (
              <button className="primary" onClick={onOpenLabHub}>
                <FlaskConical size={16} /> Sanal Laboratuvar
              </button>
            )}
            {onPretest && (
              <button className="ghost" onClick={onPretest}>
                Ön-Testi Çöz <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
        {changing && (
          <div className="home-grade-drawer">
            <GradePicker
              value={sinif}
              onChange={(g) => {
                chooseSinif(byGrade[g])
                setChanging(false)
              }}
            />
          </div>
        )}
      </section>

      <ErrorBox error={error} onRetry={catalog ? null : load} />

      {/* Seçili Sınıfın Dersleri */}
      <AnimatePresence mode="wait">
        {secili && (
          <motion.section
            key={secili.sinif}
            className="home-courses-section"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <div className="home-courses-head">
              <div className="home-courses-title">
                <h2>{secili.sinif}. Sınıf Dersleri</h2>
                <span className="pill tabular-nums">{secili.dersler.length} ders</span>
                {!catalog && !error && <span className="muted small">Yükleniyor…</span>}
              </div>

              {secili.dersler.length > 0 && (
                <div className="home-courses-controls">
                  <div className="home-search-wrap">
                    <Search size={14} className="home-search-icon" aria-hidden="true" />
                    <input
                      type="search"
                      className="home-search-input"
                      placeholder="Ders ara…"
                      aria-label="Ders ara"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && (
                      <button
                        type="button"
                        className="home-search-clear"
                        aria-label="Aramayı temizle"
                        onClick={() => setQuery('')}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                  <div className="seg home-seg" role="tablist" aria-label="Ders filtresi">
                    <button
                      type="button"
                      className={labFilter === 'all' ? 'active' : ''}
                      onClick={() => setLabFilter('all')}
                    >
                      Tümü
                    </button>
                    <button
                      type="button"
                      className={labFilter === 'lab' ? 'active' : ''}
                      onClick={() => setLabFilter('lab')}
                    >
                      Sanal Lablı
                    </button>
                  </div>
                </div>
              )}
            </div>

            {hasDraft && (
              <p className="home-draft-note">
                İçeriklerin bir kısmı YZ taslağı olarak hazırlanmıştır.
              </p>
            )}

            {secili.dersler.length === 0 ? (
              <ComingSoon grade={secili.sinif} title="Dersler" preview={['Türkçe', 'Matematik', 'Fen / Hayat Bilgisi']} />
            ) : filteredDersler.length === 0 ? (
              <div className="card center stack-sm" style={{ padding: '32px 20px' }}>
                <p className="muted" style={{ margin: 0 }}>
                  Arama veya filtreyle eşleşen ders bulunamadı.
                </p>
                <button
                  className="ghost"
                  onClick={() => {
                    setQuery('')
                    setLabFilter('all')
                  }}
                >
                  Filtreyi Temizle
                </button>
              </div>
            ) : (
              <div className="subjects-grid">
                {filteredDersler.map((d, idx) => {
                  const matchingLabs = labsForSubject(d.ders_id)
                  const progressPct = typeof d.ilerleme === 'number' && d.ilerleme > 0 ? Math.min(100, d.ilerleme) : 0
                  return (
                    <motion.button
                      key={d.ders_id}
                      className="subject-card group"
                      style={subjectVars(d.ders_id)}
                      onClick={() => chooseDers(d)}
                      disabled={!!starting}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.02, 0.2) }}
                    >
                      <SubjectArtwork
                        dersId={d.ders_id}
                        dersName={d.ders_adi}
                        coverImage={d.coverImage}
                        badges={
                          matchingLabs.length > 0 ? (
                            <span className="subject-lab-badge">
                              <FlaskConical size={11} /> {matchingLabs.length} Lab
                            </span>
                          ) : null
                        }
                      />
                      <div className="subject-body">
                        <strong>{d.ders_adi}</strong>
                      </div>
                      <div className="subject-foot">
                        <span className="tabular-nums">
                          {d.unite_sayisi ?? '?'} ünite · {d.konu_sayisi ?? '?'} konu
                        </span>
                        <span className="subject-go-link">
                          {starting === d.ders_id ? 'Açılıyor…' : 'İlerle'}
                          <ArrowRight size={13} />
                        </span>
                      </div>
                      {progressPct > 0 && (
                        <span
                          className="subject-progress-bar"
                          style={{ width: `${progressPct}%` }}
                          aria-hidden="true"
                        />
                      )}
                    </motion.button>
                  )
                })}
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
