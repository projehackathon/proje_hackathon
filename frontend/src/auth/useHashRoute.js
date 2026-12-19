import { useCallback, useEffect, useState } from 'react'

/** Router kütüphanesi olmadan #/yol yönlendirmesi. */
export function useHashRoute() {
  const get = () => location.hash.replace(/^#/, '') || '/'
  const [route, setRoute] = useState(get)
  useEffect(() => {
    const on = () => setRoute(get())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const go = useCallback((to, { replace = false } = {}) => {
    if (replace) history.replaceState(null, '', `#${to}`)
    else location.hash = to
    setRoute(to)
  }, [])
  return [route, go]
}
