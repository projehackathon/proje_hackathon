import { motion } from 'framer-motion'
import { TIERS, gradeToTier } from '../utils/grade.js'

/** 1-12 sınıf seçici; kademelere ayrılmış. */
export default function GradePicker({ value, onChange }) {
  return (
    <div className="grade-picker" role="radiogroup" aria-label="Sınıf seçimi">
      {Object.entries(TIERS).map(([key, t]) => (
        <div key={key} className={`gp-tier gp-${key}`}>
          <small>{t.label}</small>
          <div className="gp-row">
            {Array.from({ length: 4 }, (_, i) => t.range[0] + i).map((g) => (
              <motion.button key={g} role="radio" aria-checked={value === g} className={`gp-btn ${value === g ? 'selected' : ''}`}
                whileTap={{ scale: 0.95 }} onClick={() => onChange(g)} title={`${g}. sınıf (${TIERS[gradeToTier(g)].label})`}>
                {g}
              </motion.button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
