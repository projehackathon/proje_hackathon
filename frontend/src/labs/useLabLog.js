import { useCallback, useState } from 'react'

/** "Ne oldu" günlüğü: push(tag, text, tone?) */
export function useLabLog() {
  const [log, setLog] = useState([])
  const push = useCallback((tag, text, tone = '') => setLog((l) => [{ id: `${Date.now()}${Math.random()}`, tag, text, tone, at: new Date() }, ...l].slice(0, 60)), [])
  const clear = useCallback(() => setLog([]), [])
  return [log, push, clear]
}
