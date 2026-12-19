import { useContext } from 'react'
import { AuthCtx } from './context.js'

export function useAuth() {
  const v = useContext(AuthCtx)
  if (!v) throw new Error('useAuth, AuthProvider içinde kullanılmalı')
  return v
}
