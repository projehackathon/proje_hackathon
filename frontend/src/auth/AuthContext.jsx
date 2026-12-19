import { useCallback, useMemo, useState } from 'react'
import { setStudentId } from '../api.js'
import { authService } from '../services/authService.js'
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
  const login = useCallback((id) => {
    const a = authService.login(id)
    applyStudentId(a)
    setAccount(a)
    return a
  }, [])
  const logout = useCallback(() => {
    authService.logout()
    setAccount(null)
    location.hash = ''
  }, [])
  const value = useMemo(() => ({ account, role: account?.role ?? null, login, logout }), [account, login, logout])
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}
