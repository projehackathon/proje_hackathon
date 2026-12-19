// Sanal Laboratuvar Stüdyosu (Astra AI ilhamlı): 6 interaktif simülasyonun kategoriye göre keşfi ve açılışı.
import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Atom, Droplets, FlaskConical, Microscope, Mountain, Sigma, Zap } from 'lucide-react'
import { LAB_CATALOG } from '../labs/index.js'

const ICONS = {
  lab_kimya: FlaskConical,
  lab_tank: Droplets,
  lab_kum: Mountain,
  lab_elektrik: Zap,
  lab_matematik: Sigma,
  lab_biyoloji: Microscope,
}

const FILTERS = ['Tümü', 'Kimya', 'Fizik / Fen', 'Matematik', 'Biyoloji']

export default function LabHub({ onOpenLab, completedLabs = [] }) {
  const [filter, setFilter] = useState('Tümü')
  const list = filter === 'Tümü' ? LAB_CATALOG : LAB_CATALOG.filter((l) => l.category === filter)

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
        <span className="muted small">{list.length} etkileşimli deney hazır</span>
      </div>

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
