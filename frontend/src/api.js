// Backend ile konuşan tek dosya. Uçlar: contracts/api.md · Olaylar: contracts/events.schema.json
// Arayüz karar vermez: olay gönderir, dönen 'derived' olayları gösterir.
// Mock modu: `VITE_MOCK=1 npm run dev` (PowerShell: $env:VITE_MOCK=1; npm run dev) → istekler src/mock/server.js'e gider.

export const MOCK = import.meta.env.VITE_MOCK === '1'
export const STUDENT_ID = new URLSearchParams(location.search).get('ogrenci') || 'Ayşe'
const SESSION_ID = `sess_${Date.now()}`

/** Ham istek: { status, body } döner (202 gibi durumları ayırt etmek için). */
async function raw(path, options = {}) {
  if (MOCK) {
    const { mockFetch } = await import('./mock/server.js')
    return mockFetch(path, options)
  }
  const r = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...options })
  const text = await r.text()
  let body = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = { detail: text }
  }
  return { status: r.status, body }
}

async function req(path, options) {
  const { status, body } = await raw(path, options)
  if (status < 200 || status >= 300) throw new Error(`${status} ${body?.detail ?? ''}`)
  return body
}

const qs = (params) => {
  const s = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
  return s.toString() ? `?${s}` : ''
}

export const getCatalog = () => req('/catalog')
export const getCurriculum = (sinif, dersId) => req(`/curriculum/${sinif}/${encodeURIComponent(dersId)}`)
/** Ön-test: dersId verilirse o derse özel (yoksa üretilir: 202 → bekleyip tekrar dener), verilmezse sınıf bandı. */
export async function getPretest(sinif, dersId, { onWaiting, maxTries = 30 } = {}) {
  for (let i = 1; i <= maxTries; i++) {
    const { status, body } = await raw(`/pretest${qs({ sinif, ders_id: dersId })}`)
    if (status === 200) return body
    if (status !== 202) throw new Error(`${status} ${body?.detail ?? ''}`)
    onWaiting?.(i)
    await new Promise((r) => setTimeout(r, body?.tekrar_dene_ms ?? 1500))
  }
  throw new Error('Test zamanında hazırlanamadı. Lütfen biraz sonra tekrar deneyin.')
}
export const getTeacherOverview = (filters = {}) => req(`/teacher/overview${qs(filters)}`)
export const getStudent = (sid = STUDENT_ID) => req(`/students/${encodeURIComponent(sid)}`)
export const resetStudent = (sid = STUDENT_ID) => req(`/students/${encodeURIComponent(sid)}/reset`, { method: 'POST' })
export const seedDemo = () => req('/demo/seed', { method: 'POST' })

/**
 * İçeriği getirir. HTTP 202 (üretiliyor) ise tekrar_dene_ms (varsayılan 1,5 sn) bekleyip en fazla 10 kez dener.
 * onWaiting(deneme) her 202'de çağrılır. signal.aborted olursa sessizce durur (null döner).
 */
export async function getContent(nodeId, { onWaiting, signal, maxTries = 10 } = {}) {
  for (let i = 1; i <= maxTries; i++) {
    if (signal?.aborted) return null
    const { status, body } = await raw(`/content/${encodeURIComponent(nodeId)}`)
    if (status === 200) return body
    if (status !== 202) throw new Error(`${status} ${body?.detail ?? ''}`)
    onWaiting?.(i)
    await new Promise((r) => setTimeout(r, body?.tekrar_dene_ms ?? 1500))
  }
  throw new Error('İçerik zamanında hazırlanamadı. Lütfen biraz sonra tekrar deneyin.')
}

/** Olay gönderir, türetilmiş olayların listesini döner. */
export async function postEvent(eventType, payload = {}, studentId = STUDENT_ID) {
  const body = {
    event_type: eventType,
    schema_version: '1.0.0',
    student_id: studentId,
    session_id: SESSION_ID,
    timestamp: new Date().toISOString(),
    producer: 'ui',
    payload,
  }
  const { derived } = await req('/events', { method: 'POST', body: JSON.stringify(body) })
  return derived ?? []
}

/** Türetilmiş olaylardan belli bir tipin (sonuncusunun) payload'ını bulur. */
export const pick = (derived, type) => derived.findLast((e) => e.event_type === type)?.payload
