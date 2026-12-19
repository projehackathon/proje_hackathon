import { useEffect, useRef } from 'react'

/** <canvas> için requestAnimationFrame döngüsü. draw(ctx, tSeconds, w, h) her karede çağrılır. */
export function useCanvasAnim(draw) {
  const ref = useRef(null)
  const drawRef = useRef(draw)
  useEffect(() => {
    drawRef.current = draw
  })
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    let id
    const t0 = performance.now()
    const loop = (now) => {
      ctx.clearRect(0, 0, cv.width, cv.height)
      drawRef.current(ctx, (now - t0) / 1000, cv.width, cv.height)
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [])
  return ref
}
