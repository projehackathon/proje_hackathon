import { useCallback, useEffect, useMemo, useState } from 'react'
import { setStudentId } from '../api.js'
import { authService } from '../services/authService.js'
import { pull } from '../services/remoteStore.js'
import { AuthCtx } from './context.js'

function applyStudentId(acc) {
  if (acc?.role === 'student') setStudentId(acc.studentId)
}

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(() => {
    const a = authService.currentAccount()
    applyStudentId(a)
    return a
  })
  const login = useCallback(async (id, password) => {
    const a = await authService.login(id, password)
    applyStudentId(a)
    await pull() // bu hesabın veritabanındaki verilerini getir
    setAccount(a)
    return a
  }, [])
  const logout = useCallback(() => {
    authService.logout()
    setAccount(null)
    location.hash = ''
  }, [])
  // Oturum süresi doldu ya da belirteç geçersiz: girişe dön.
  useEffect(() => {
    const on = () => logout()
    window.addEventListener('mg:unauthorized', on)
    return () => window.removeEventListener('mg:unauthorized', on)
  }, [logout])
  const value = useMemo(() => ({ account, role: account?.role ?? null, login, logout }), [account, login, logout])
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}
