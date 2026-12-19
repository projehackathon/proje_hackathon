import { useEffect } from 'react'
import { ROLES } from '../data/demoAccounts.js'
import { useAuth } from './useAuth.js'

/** Yetkisiz erişimde kullanıcıyı kendi rolünün ana paneline yönlendirir. */
export default function RoleGuard({ allow, go, children }) {
  const { role } = useAuth()
  const ok = role && allow.includes(role)
  useEffect(() => {
    if (!ok) go(role ? ROLES[role].home : '/giris', { replace: true })
  }, [ok, role, go])
  return ok ? children : null
}
