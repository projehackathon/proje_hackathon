// Veli ve öğretmen için ortak kabuk: üst çubuk, rol rozeti, menü, çıkış.
import { LogOut, Repeat } from 'lucide-react'
import { useAuth } from '../auth/useAuth.js'
import KitabimLogo from '../components/KitabimLogo.jsx'
import { ROLES } from '../data/demoAccounts.js'

export default function RoleLayout({ nav = [], active, onNav, children }) {
  const { account, role, logout } = useAuth()
  return (
    <div className="role-shell">
      <header className="role-bar">
        <span className="brand-mark" aria-hidden="true"><KitabimLogo size={38} /></span>
        <strong>Kitabım</strong>
        <span className="pill lab-pill">{ROLES[role].label} paneli</span>
        <nav className="role-nav" aria-label="Panel menüsü">
          {nav.map((n) => (
            <button key={n.id} className={active === n.id ? 'active' : ''} onClick={() => onNav(n.id)}>{n.label}{n.badge > 0 && <b className="badge" aria-label={`${n.badge} okunmamış mesaj`}>{n.badge}</b>}</button>
          ))}
        </nav>
        <span className="spacer" />
        <span className="muted small">{account.name}</span>
        <button className="ghost" onClick={logout} title="Rol değiştir"><Repeat size={15} /> Rol değiştir</button>
        <button className="ghost" onClick={logout}><LogOut size={15} /> Çıkış</button>
      </header>
      <main className="role-main">{children}</main>
    </div>
  )
}
