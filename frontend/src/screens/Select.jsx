// Ana Sayfa: İlkokul (1–4), Ortaokul (5–8) ve Lise (9–12) üç ayrı geniş bölümde; seçilen sınıfın dersleri ferah kartlarda.
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Atom,
  BookOpen,
  Calculator,
  Compass,
  Cpu,
  FlaskConical,
  Globe,
  HeartHandshake,
  Landmark,
  Microscope,
  Music,
  Palette,
} from 'lucide-react'
import { STUDENT_ID, getCatalog, pick, postEvent } from '../api.js'
import { DurumBadge, ErrorBox } from '../components.jsx'
import GradePicker from '../components/GradePicker.jsx'
import ComingSoon from '../components/ComingSoon.jsx'
import { labsForSubject } from '../labs/index.js'
import { tierLabel } from '../utils/grade.js'

const SUBJECT_ICON = {
  turkce: BookOpen,
  edebiyat: BookOpen,
  matematik: Calculator,
  fen: Microscope,
  fizik: Atom,
  kimya: FlaskConical,
  biyoloji: Microscope,
  bilisim: Cpu,
  teknoloji: Cpu,
  ingilizce: Globe,
  sosyal: Compass,
  cografya: Compass,
  tarih: Landmark,
  inkilap: Landmark,
  felsefe: Compass,
  muzik: Music,
  gorsel_sanatlar: Palette,
  hayat_bilgisi: HeartHandshake,
  rehberlik: HeartHandshake,
}

const kademeOf = (s) => (s <= 4 ? 'ilkokul' : s <= 8 ? 'ortaokul' : 'lise')

export default function Select({ onStart, onKademe, onPretest, onOpenLabHub, initialSinif, onGradeChange }) {
  const [changing, setChanging] = useState(false)
  const [catalog, setCatalog] = useState(null)
  const [error, setError] = useState(null)
  const sinif = initialSinif ?? 8 // sınıf öğrencinin profilinden gelir; değişiklik onGradeChange ile üstte yapılır
  const [starting, setStarting] = useState(null)
  const [tries, setTries] = useState(0)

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
      <section className="hero-banner">
        <div>
          <h1>Hoş geldin, {STUDENT_ID}</h1>
          <p>
            Kademeni ve sınıfını seç, müfredat haritasında kendi hızında ilerle. Fen, Kimya, Fizik, Matematik ve Biyoloji
            konularını etkileşimli 60 FPS sanal laboratuvarlarla deneyimle.
          </p>
        </div>
        <div className="hero-actions">
          {onOpenLabHub && (
            <button className="primary" onClick={onOpenLabHub}>
              <FlaskConical size={17} /> Sanal Laboratuvar
            </button>
          )}
          {onPretest && (
            <button className="ghost" onClick={onPretest}>
              Ön-Testi Çöz <ArrowRight size={16} />
            </button>
          )}
        </div>
      </section>

      <ErrorBox error={error} onRetry={catalog ? null : load} />

      {/* Öğrencinin sınıfı profilinden gelir; yalnızca o sınıfın dersleri gösterilir */}
      <section className="card grade-banner">
        <div className="toolbar">
          <div>
            <strong>{sinif}. sınıf</strong> <span className="muted">· {tierLabel(sinif)}</span>
          </div>
          <span className="spacer" />
          <button className="ghost" onClick={() => setChanging((v) => !v)}>{changing ? 'Kapat' : 'Sınıfımı değiştir'}</button>
        </div>
        {changing && (
          <GradePicker value={sinif} onChange={(g) => { chooseSinif(byGrade[g]); setChanging(false) }} />
        )}
      </section>

      {/* Seçili Sınıfın Dersleri */}
      <AnimatePresence mode="wait">
        {secili && (
          <motion.section
            key={secili.sinif}
            className="card"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <div className="section-head">
              <h2>{secili.sinif}. Sınıf Dersleri</h2>
              <div className="toolbar">
                <span className="pill">{secili.dersler.length} ders</span>
                {!catalog && !error && <span className="muted small">Katalog yükleniyor…</span>}
              </div>
            </div>

            {secili.dersler.length === 0 ? (
              <ComingSoon grade={secili.sinif} title="Dersler" preview={['Türkçe', 'Matematik', 'Fen / Hayat Bilgisi']} />
            ) : (
              <div className="subjects-grid">
                {secili.dersler.map((d, idx) => {
                  const Icon = SUBJECT_ICON[d.ders_id] ?? BookOpen
                  const matchingLabs = labsForSubject(d.ders_id)
                  return (
                    <motion.button
                      key={d.ders_id}
                      className="subject-card"
                      onClick={() => chooseDers(d)}
                      disabled={!!starting}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.03, 0.28) }}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <div className="subject-top">
                        <span className="subject-icon">
                          <Icon size={21} />
                        </span>
                        <div className="toolbar" style={{ gap: 6 }}>
                          {matchingLabs.length > 0 && (
                            <span className="pill lab-pill">
                              <FlaskConical size={12} /> {matchingLabs.length} Lab
                            </span>
                          )}
                          <DurumBadge durum={d.durum} />
                        </div>
                      </div>
                      <strong>{d.ders_adi}</strong>
                      <div className="subject-foot">
                        <span>
                          {d.unite_sayisi ?? '?'} ünite · {d.konu_sayisi ?? '?'} konu
                        </span>
                        <span style={{ color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {starting === d.ders_id ? 'Açılıyor…' : 'İlerle'}
                          <ArrowRight size={14} />
                        </span>
                      </div>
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
