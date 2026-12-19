// Sanal Laboratuvar Stüdyosu (Astra AI ilhamlı): 6 interaktif simülasyonun kategoriye göre keşfi ve açılışı.
import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Atom, Droplets, FlaskConical, Gauge, Microscope, Mountain, Sigma, Zap } from 'lucide-react'
import ComingSoon from '../components/ComingSoon.jsx'
import { LAB_CATALOG } from '../labs/index.js'
import { inGradeRange } from '../utils/grade.js'

const ICONS = {
  lab_kimya: FlaskConical,
  lab_tank: Droplets,
  lab_kum: Mountain,
  lab_elektrik: Zap,
  lab_matematik: Sigma,
  lab_biyoloji: Microscope,
  lab_surtunme: Gauge,
  lab_devre: Zap,
  lab_kimya_serbest: FlaskConical,
  lab_makara: Zap,
  lab_serbest_dusme: Zap,
}

const FILTERS = ['Tümü', 'Kimya', 'Fizik / Fen', 'Matematik', 'Biyoloji']

export default function LabHub({ onOpenLab, completedLabs = [], grade = null }) {
  const [filter, setFilter] = useState('Tümü')
  const [showAll, setShowAll] = useState(false)
  const forGrade = grade && !showAll ? LAB_CATALOG.filter((l) => inGradeRange(grade, l.minGrade, l.maxGrade)) : LAB_CATALOG
  const list = filter === 'Tümü' ? forGrade : forGrade.filter((l) => l.category === filter)

  return (
    <div className="stack">
      <section className="hero-banner">
        <div>
          <span className="pill lab-pill" style={{ marginBottom: 10 }}>
            <Atom size={14} /> 60 FPS Etkileşimli Simülasyon Stüdyosu
          </span>
          <h1>Sanal Laboratuvar</h1>
          <p>
            Deneyleri yalnızca okuma — değişkenleri değiştir, elementleri suya bırak, elektronları hızlandır ve
            mikroskobu odakla. Her deneyde önce tahmin et, sonra canlı gözlemle!
          </p>
        </div>
        <div className="telemetry-strip" style={{ minWidth: 220 }}>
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

      <div className="toolbar">
        <div className="seg" role="tablist" aria-label="Laboratuvar kategorileri">
          {FILTERS.map((f) => (
            <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
        <span className="spacer" />
        <span className="muted small">{grade && !showAll ? `${grade}. sınıf için ` : ""}{list.length} etkileşimli deney</span>
        {grade && <button className="ghost" onClick={() => setShowAll((v) => !v)}>{showAll ? `Yalnızca ${grade}. sınıf` : "Tüm sınıfların deneyleri"}</button>}
      </div>

      {list.length === 0 && (
        <ComingSoon grade={grade} title="Sanal laboratuvar" preview={LAB_CATALOG.slice(0, 3).map((l) => `${l.title} (${l.grades})`)} />
      )}
      <div className="lab-hub-grid">
        {list.map((lab, idx) => {
          const Icon = ICONS[lab.id] ?? FlaskConical
          const done = completedLabs.includes(lab.id)
          return (
            <motion.button
              key={lab.id}
              className="lab-hub-card"
              style={{ '--lab-color': lab.color }}
              onClick={() => onOpenLab(lab.id)}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, type: 'spring', stiffness: 220, damping: 24 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
            >
              <div className="subject-top">
                <span className="lab-hub-icon">
                  <Icon size={24} />
                </span>
                <div className="toolbar" style={{ gap: 6 }}>
                  {lab.mode === 'free' && <span className="pill lab-pill">Serbest</span>}
                  <span className="pill">{lab.category}</span>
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
    </div>
  )
}
