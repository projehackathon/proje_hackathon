// Rol seçimli giriş: Öğrenci / Ebeveyn / Öğretmen. Demo hesap kartları tek tıkla girer.
import { motion } from 'framer-motion'
import { GraduationCap, Heart, Presentation } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../auth/useAuth.js'
import KitabimLogo from '../components/KitabimLogo.jsx'
import { ROLES } from '../data/demoAccounts.js'
import { authService } from '../services/authService.js'

const ICON = { student: GraduationCap, parent: Heart, teacher: Presentation }

export default function Login({ go }) {
  const { login } = useAuth()
  const [role, setRole] = useState('student')
  const accounts = authService.accountsByRole(role)

  function enter(id) {
    const acc = login(id)
    go(ROLES[acc.role].home, { replace: true })
  }

  return (
    <div className="login-wrap">
      <motion.div className="login-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
        <div className="login-brand">
          <span className="brand-mark lg" aria-hidden="true"><KitabimLogo size={42} /></span>
          <div className="login-brand-text">
            <h1>Kitabım</h1>
            <small>AKILLI ÖĞRENME &amp; SANAL LABORATUVAR</small>
          </div>
        </div>
        <p className="muted">Kim olarak devam edeceksin?</p>

        <div className="role-tabs" role="tablist" aria-label="Rol seçimi">
          {Object.entries(ROLES).map(([key, r]) => {
            const Icon = ICON[key]
            return (
              <button key={key} role="tab" aria-selected={role === key} className={`role-tab ${role === key ? 'active' : ''}`} onClick={() => setRole(key)}>
                <Icon size={22} /><strong>{r.label}</strong><small>{r.desc}</small>
              </button>
            )
          })}
        </div>

        <h3 className="login-sub">Demo hesabı ({ROLES[role].label})</h3>
        <div className="stack">
          {accounts.map((a) => (
            <button key={a.id} className="demo-account" onClick={() => enter(a.id)}>
              <span className="avatar" aria-hidden="true">{a.name.charAt(0)}</span>
              <span className="demo-meta"><strong>{a.fullName}</strong><small>Tek tıkla giriş yap</small></span>
            </button>
          ))}
        </div>
        <p className="muted small login-note">Demo: öğrenci, bağlı velisi ve sınıf öğretmeni aynı veriyi paylaşır.</p>
      </motion.div>
    </div>
  )
}
