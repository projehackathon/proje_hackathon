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
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const accounts = authService.accountsByRole(role)

  async function quick(id) {
    setBusy(true)
    setErr('')
    try {
      const acc = await login(id)
      go(ROLES[acc.role].home, { replace: true })
    } catch (ex) {
      setErr(ex.message || 'Giriş başarısız')
    } finally {
      setBusy(false)
    }
  }

  async function submit(e) {
    e.preventDefault()
    if (!user.trim() || !pass) return setErr('Kullanıcı adı ve parola gerekli.')
    setBusy(true)
    setErr('')
    try {
      const acc = await login(user, pass)
      go(ROLES[acc.role].home, { replace: true })
    } catch (ex) {
      setErr(ex.message || 'Giriş başarısız')
    } finally {
      setBusy(false)
    }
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
            <button key={a.id} type="button" className="demo-account" disabled={busy} onClick={() => quick(a.id)}>
              <span className="avatar" aria-hidden="true">{a.name.charAt(0)}</span>
              <span className="demo-meta"><strong>{a.fullName}</strong><small>Tek tıkla giriş yap</small></span>
            </button>
          ))}
        </div>
        {err && <p className="banner warn small" role="alert">{err}</p>}

        <details className="login-pass">
          <summary>Parola ile giriş</summary>
          <form className="stack login-form" onSubmit={submit}>
            <label>Kullanıcı adı
              <input value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" placeholder="ör. ayse" />
            </label>
            <label>Parola
              <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" />
            </label>
            <button className="primary" disabled={busy}>{busy ? 'Giriş yapılıyor…' : 'Giriş yap'}</button>
          </form>
        </details>
        <p className="muted small login-note">Tanıtım modu: demo hesaplara parolasız girilir, yetkiler aynen geçerlidir. Öğrenci, bağlı velisi ve sınıf öğretmeni aynı veriyi paylaşır.</p>
      </motion.div>
    </div>
  )
}
