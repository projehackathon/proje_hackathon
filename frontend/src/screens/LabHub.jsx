// Sanal Laboratuvar Stüdyosu (26 React.lazy 60 FPS simülasyon): kademe + branş filtresi + canlı konu araması.
import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity,
  Anchor,
  ArrowRight,
  Atom,
  Compass,
  Cpu,
  Dice5,
  Dna,
  Droplet,
  Droplets,
  FlaskConical,
  Leaf,
  Magnet,
  Microscope,
  Moon,
  Mountain,
  Palette,
  PieChart,
  Scale,
  Search,
  Sigma,
  Sparkles,
  Sun,
  TestTube2,
  Thermometer,
  Waves,
  X,
  Zap,
} from 'lucide-react'
import { LAB_CATALOG } from '../labs/index.js'
import { inGradeRange } from '../utils/grade.js'

const ICONS = {
  lab_kimya: FlaskConical,
  lab_asitbaz: TestTube2,
  lab_hal: Thermometer,
  lab_atom: Atom,
  lab_tank: Droplets,
  lab_kum: Mountain,
  lab_kaldirma: Anchor,
  lab_makineler: Scale,
  lab_enerji: Activity,
  lab_elektrik: Zap,
  lab_surtunme: Scale,
  lab_devre: Zap,
  lab_kimya_serbest: FlaskConical,
  lab_makara: Anchor,
  lab_serbest_dusme: Activity,
  lab_manyetizma: Magnet,
  lab_optik: Sparkles,
  lab_dalgalar: Waves,
  lab_mevsimler: Sun,
  lab_tutulma: Moon,
  lab_deprem: Activity,
  lab_biyoloji: Microscope,
  lab_osmoz: Droplet,
  lab_fotosentez: Leaf,
  lab_dna: Dna,
  lab_kesirler: PieChart,
  lab_matematik: Sigma,
  lab_trigonometri: Compass,
  lab_olasilik: Dice5,
  lab_mantik: Cpu,
  lab_renk: Palette,
}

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
  const [showAll, setShowAll] = useState(false)
  const [kademeFilter, setKademeFilter] = useState('tumu')
  const [filter, setFilter] = useState('Tümü')
  const [query, setQuery] = useState('')

  const qNorm = query.trim().toLocaleLowerCase('tr')

  const list = useMemo(() => {
    return LAB_CATALOG.filter((lab) => {
      if (grade && !showAll && !inGradeRange(grade, lab.minGrade, lab.maxGrade)) return false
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
  }, [kademeFilter, filter, qNorm, grade, showAll])

  const resetFilters = () => {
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
            <strong style={{ color: '#34d399' }}>{completedLabs.length}</strong>
          </div>
        </div>
      </section>

      <div className="lab-filter-stack">
        <div className="toolbar" style={{ justifyContent: 'space-between', gap: 12 }}>
          <div className="seg" role="tablist" aria-label="Kademe filtreleri">
            {KADEME_FILTERS.map(([id, label]) => (
              <button key={id} className={kademeFilter === id ? 'active' : ''} onClick={() => setKademeFilter(id)}>
                {label}
              </button>
            ))}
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
          <span className="muted small">{list.length} etkileşimli deney hazır</span>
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
          {grade && <button className="ghost" style={{ gridColumn: '1 / -1', justifySelf: 'start' }} onClick={() => setShowAll((v) => !v)}>{showAll ? `Yalnızca ${grade}. sınıf` : `${grade}. sınıf gösteriliyor · tüm sınıflar`}</button>}
          {list.map((lab, idx) => {
            const Icon = ICONS[lab.id] ?? FlaskConical
            const done = completedLabs.includes(lab.id)
            return (
              <motion.button
                key={lab.id}
                className="lab-hub-card"
                style={{ '--lab-color': lab.color }}
                onClick={() => onOpenLab(lab.id)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.025, 0.22), type: 'spring', stiffness: 220, damping: 24 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.99 }}
              >
                <div className="subject-top">
                  <span className="lab-hub-icon">
                    <Icon size={24} />
                  </span>
                  <div className="toolbar" style={{ gap: 6 }}>
                    <span className="pill">{lab.category}</span>
                    {lab.mode === 'free' && <span className="pill lab-pill">Serbest</span>}
                    {done && <span className="pill risk-green">Tamamlandı</span>}
                  </div>
                </div>
                <h3>{lab.title}</h3>
                <p>{lab.summary}</p>
                <div className="subject-foot">
                  <span>{lab.grades}</span>
                  <span style={{ color: lab.color, display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
                    Deneyi Başlat <ArrowRight size={15} />
                  </span>
                </div>
              </motion.button>
            )
          })}
        </div>
      )}
    </div>
  )
}
