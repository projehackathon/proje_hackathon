// Sanal Laboratuvar Stüdyosu (26 React.lazy 60 FPS simülasyon): kademe + branş filtresi + canlı konu araması.
import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Atom, Check, Search, X } from 'lucide-react'
import LabPreview from '../components/labs/LabPreview.jsx'
import { LAB_CATALOG } from '../labs/index.js'
import { getLabCategoryTheme } from '../theme/subjects.js'
import { inGradeRange } from '../utils/grade.js'

const KADEME_FILTERS = [
  ['tumu', 'Tümü'],
  ['ilkokul', 'İlkokul (1–4)'],
  ['ortaokul', 'Ortaokul (5–8)'],
  ['lise', 'Lise (9–12)'],
]

const FILTERS = [
  'Tümü',
  'Fizik / Fen',
  'Kimya',
  'Biyoloji',
  'Matematik',
  'Astronomi / Coğrafya',
  'Bilişim / Mantık',
  'Sanat & Tasarım',
]

export default function LabHub({ onOpenLab, completedLabs = [], grade = null }) {
  const [gradeOnly, setGradeOnly] = useState(false)
  const [kademeFilter, setKademeFilter] = useState('tumu')
  const [filter, setFilter] = useState('Tümü')
  const [query, setQuery] = useState('')

  const qNorm = query.trim().toLocaleLowerCase('tr')

  const list = useMemo(() => {
    return LAB_CATALOG.filter((lab) => {
      if (grade && gradeOnly && !inGradeRange(grade, lab.minGrade, lab.maxGrade)) return false
      if (kademeFilter !== 'tumu' && !lab.kademeler.includes(kademeFilter)) return false
      if (filter !== 'Tümü' && lab.category !== filter) return false
      if (!qNorm) return true
      const haystack = [
        lab.title,
        lab.shortTitle,
        lab.summary,
        lab.grades,
        lab.category,
        ...(lab.keywords ?? []),
      ]
        .join(' ')
        .toLocaleLowerCase('tr')
      return haystack.includes(qNorm)
    })
  }, [kademeFilter, filter, qNorm, grade, gradeOnly])

  const resetFilters = () => {
    setGradeOnly(false)
    setKademeFilter('tumu')
    setFilter('Tümü')
    setQuery('')
  }

  return (
    <div className="stack">
      <section className="hero-banner">
        <div>
          <span className="pill lab-pill" style={{ marginBottom: 10 }}>
            <Atom size={14} /> 60 FPS Etkileşimli Simülasyon Stüdyosu
          </span>
          <h1>Sanal Laboratuvar</h1>
          <p>
            İlkokul, ortaokul ve lise müfredatına birebir uyumlu {LAB_CATALOG.length} etkileşimli deney:
            kesirlerden trigonometriye, fotosentezden osmoza, depremden mantık kapılarına ve renk teorisine
            kadar tüm konuları canlı deneyimle.
          </p>
        </div>
        <div className="telemetry-strip" style={{ minWidth: 230 }}>
          <div className="telemetry-box">
            <small>Toplam Deney</small>
            <strong>{LAB_CATALOG.length}</strong>
          </div>
          <div className="telemetry-box">
            <small>Tamamlanan</small>
            <strong style={{ color: '#15803D' }}>{completedLabs.length}</strong>
          </div>
        </div>
      </section>

      <div className="lab-filter-stack">
        <div className="toolbar" style={{ justifyContent: 'space-between', gap: 12 }}>
          <div className="toolbar" style={{ gap: 8 }}>
            <div className="seg" role="tablist" aria-label="Kademe filtreleri">
              {KADEME_FILTERS.map(([id, label]) => (
                <button
                  key={id}
                  className={!gradeOnly && kademeFilter === id ? 'active' : ''}
                  onClick={() => {
                    setGradeOnly(false)
                    setKademeFilter(id)
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            {grade && (
              <button
                type="button"
                className={gradeOnly ? 'primary' : 'ghost'}
                aria-pressed={gradeOnly}
                onClick={() => {
                  setGradeOnly((v) => {
                    const next = !v
                    if (next) setKademeFilter('tumu')
                    return next
                  })
                }}
              >
                Yalnızca {grade}. sınıf
              </button>
            )}
          </div>

          <div className="lab-search-wrap">
            <Search size={16} className="lab-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="lab-search-input"
              placeholder="Deney veya konu ara (ör. fotosentez, kesir, deprem)…"
              aria-label="Deney veya konu ara"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="lab-search-clear"
                aria-label="Aramayı temizle"
                onClick={() => setQuery('')}
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="toolbar" style={{ gap: 10 }}>
          <div className="seg" role="tablist" aria-label="Laboratuvar kategorileri">
            {FILTERS.map((f) => (
              <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>
                {f}
              </button>
            ))}
          </div>
          <span className="spacer" />
          <span className="muted small">
            {list.length} / {LAB_CATALOG.length} etkileşimli deney hazır
          </span>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="card center stack-sm" style={{ padding: '40px 24px' }}>
          <p className="muted" style={{ margin: 0 }}>
            Seçtiğin filtrelerle eşleşen deney bulunamadı.
          </p>
          <button className="primary" onClick={resetFilters}>
            Filtreleri Sıfırla
          </button>
        </div>
      ) : (
        <div className="lab-hub-grid">
          {list.map((lab, idx) => {
            const done = completedLabs.includes(lab.id)
            const cat = getLabCategoryTheme(lab.category)
            const badges = (
              <>
                <span className="pill lab-img-pill" style={{ color: cat.accent }}>
                  {lab.category}
                </span>
                {done && (
                  <span className="pill risk-green lab-img-pill">
                    <Check size={12} /> Tamamlandı
                  </span>
                )}
              </>
            )
            return (
              <motion.button
                key={lab.id}
                className="lab-hub-card group"
                style={{ '--lab-color': cat.accent }}
                onClick={() => onOpenLab(lab.id)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.02, 0.2), type: 'spring', stiffness: 240, damping: 26 }}
              >
                <LabPreview lab={lab} variant="card" badges={badges} />
                <div className="lab-hub-body">
                  <div className="lab-hub-title-row">
                    <h3>{lab.title}</h3>
                    {lab.mode === 'free' && <span className="pill lab-pill">Serbest</span>}
                  </div>
                  <p>{lab.summary}</p>
                  <div className="subject-foot">
                    <span>{lab.grades}</span>
                    <span className="lab-start-link">
                      Deneyi Başlat <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </motion.button>
            )
          })}
        </div>
      )}
    </div>
  )
}
