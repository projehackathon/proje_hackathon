// Oyunlaştırma ve mikro-geri bildirim bileşenleri: ProgressRing, SparkleBurst, StreakBar, HintDrawer.
import { AnimatePresence, motion } from 'framer-motion'
import { Flame, Lightbulb, Sparkles } from 'lucide-react'

const SPARKS = [
  { x: -90, y: -70, c: '#25567B' },
  { x: -45, y: -95, c: '#1F6B48' },
  { x: 0, y: -105, c: '#B45309' },
  { x: 50, y: -90, c: '#7C4F2B' },
  { x: 95, y: -65, c: '#1F5F5B' },
  { x: -80, y: 20, c: '#C2410C' },
  { x: 85, y: 25, c: '#1F6B48' },
  { x: -35, y: -45, c: '#A63A2B' },
  { x: 40, y: -50, c: '#B45309' },
  { x: 15, y: -75, c: '#25567B' },
]

/** SVG animasyonlu ilerleme halkası (Ders ve Ön-Test için). */
export function ProgressRing({ value, total, size = 48 }) {
  const pct = total > 0 ? Math.min(1, Math.max(0, value / total)) : 0
  const r = (size - 8) / 2
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - pct)
  return (
    <div className="progress-ring" style={{ width: size, height: size }} aria-label={`Adım ${value} / ${total}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E7E5E4" strokeWidth="4" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#mgRingGrad)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={false}
          animate={{ strokeDashoffset: offset }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <defs>
          <linearGradient id="mgRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--subject-accent, #1F5F5B)" />
            <stop offset="100%" stopColor="#1F6B48" />
          </linearGradient>
        </defs>
      </svg>
      <span className="progress-ring-label">
        {value}/{total}
      </span>
    </div>
  )
}

/** Doğru cevap veya deney başarısında hafif parıltı patlaması. */
export function SparkleBurst({ trigger }) {
  return (
    <div className="sparkle-layer" aria-hidden="true">
      <AnimatePresence>
        {trigger > 0 &&
          SPARKS.map((s, idx) => (
            <motion.span
              key={`${trigger}-${idx}`}
              className="sparkle-dot"
              style={{ left: '50%', top: '42%', background: s.c, boxShadow: `0 0 12px ${s.c}` }}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
              animate={{ x: s.x, y: s.y, scale: [0, 1.3, 0], opacity: [1, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.72, ease: 'easeOut' }}
            />
          ))}
      </AnimatePresence>
    </div>
  )
}

/** Canlı XP ve art arda doğru (seri) çipi. */
export function StreakBar({ xp, streak, compact = false }) {
  if (compact) {
    return (
      <div className="toolbar" style={{ gap: 10 }}>
        <span className="small muted tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Sparkles size={13} color="#92400E" />
          {xp} XP
        </span>
        <span className="small tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: streak > 0 ? 'var(--accent-streak)' : 'var(--text-muted)' }}>
          <Flame size={13} color={streak > 0 ? 'var(--accent-streak)' : 'var(--text-muted)'} />
          {streak} seri
        </span>
      </div>
    )
  }
  return (
    <div className="toolbar" style={{ gap: 8 }}>
      <motion.span key={`xp-${xp}`} className="pill" initial={{ scale: 0.92 }} animate={{ scale: 1 }}>
        <Sparkles size={14} color="#92400E" />
        <span className="tabular-nums" style={{ color: 'var(--text-primary)' }}>{xp} XP</span>
      </motion.span>
      <motion.span key={`st-${streak}`} className="pill" initial={{ scale: 0.92 }} animate={{ scale: 1 }}>
        <Flame size={14} color={streak > 0 ? 'var(--accent-streak)' : 'var(--text-muted)'} />
        <span className="tabular-nums" style={{ color: streak > 0 ? 'var(--accent-streak)' : 'var(--text-muted)' }}>{streak} seri</span>
      </motion.span>
    </div>
  )
}

/** Akıllı açılır-kapanır ipucu çekmecesi. */
export function HintDrawer({ open, text, onOpen, disabled }) {
  if (!text) return null
  return (
    <div className="stack-sm">
      {!open && !disabled && (
        <button className="link" onClick={onOpen}>
          <Lightbulb size={16} />
          İpucu çekmecesini aç
        </button>
      )}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="hint-drawer"
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
          >
            <Lightbulb size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>İpucu:</strong> {text}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
