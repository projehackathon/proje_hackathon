// Backend ile konuşan tek dosya. Uçlar: contracts/api.md · Olaylar: contracts/events.schema.json
// Arayüz karar vermez: olay gönderir, dönen 'derived' olayları gösterir.
// Mock modu: `VITE_MOCK=1 npm run dev` (PowerShell: $env:VITE_MOCK=1; npm run dev) → istekler src/mock/server.js'e gider.

export const MOCK = import.meta.env.VITE_MOCK === '1'
// Oturumdaki öğrencinin kimliği. 'export let': canlı bağlama, setStudentId() sonrası tüm importlar yeni değeri görür.
export let STUDENT_ID = new URLSearchParams(location.search).get('ogrenci') || 'Ayşe'
export function setStudentId(id) {
  STUDENT_ID = id
}
const SESSION_ID = `sess_${Date.now()}`

const TOKEN_KEY = 'mg.token'
export const getToken = () => sessionStorage.getItem(TOKEN_KEY)
export const setToken = (t) => (t ? sessionStorage.setItem(TOKEN_KEY, t) : sessionStorage.removeItem(TOKEN_KEY))
export const authHeaders = () => (getToken() ? { Authorization: `Bearer ${getToken()}` } : {})

/** Ham istek: { status, body } döner (202 gibi durumları ayırt etmek için). */
async function raw(path, options = {}) {
  if (MOCK) {
    const { mockFetch } = await import('./mock/server.js')
    return mockFetch(path, options)
  }
  const r = await fetch(`/api${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...authHeaders(), ...(options.headers ?? {}) } })
  if (r.status === 401 && getToken()) window.dispatchEvent(new CustomEvent('mg:unauthorized'))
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
export const getPretest = (sinif) => req(`/pretest${qs({ sinif })}`)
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

/** Öğrenme koçu yanıtı: { reply, source }. */
export async function askCoach({ message, student_id, sinif, ders, konu }) {
  if (MOCK) return { reply: 'Birlikte düşünelim: konuyu kendi cümlelerinle anlatır mısın?', source: 'local' }
  return req('/coach', { method: 'POST', body: JSON.stringify({ message, student_id, sinif, ders, konu }) })
}

/** Giriş: { token, account }. Parola yalnızca bu isteğe gider, saklanmaz. */
export async function apiLogin(kullanici, parola) {
  const { status, body } = await raw('/auth/login', { method: 'POST', body: JSON.stringify({ kullanici, parola }) })
  if (status !== 200) throw new Error(body?.detail ?? 'Giriş başarısız')
  return body
}
export const apiLogout = () => raw('/auth/logout', { method: 'POST' }).catch(() => null)
export async function apiDemoLogin(kullanici) {
  const { status, body } = await raw('/auth/demo', { method: 'POST', body: JSON.stringify({ kullanici }) })
  if (status !== 200) throw new Error(body?.detail ?? 'Giriş başarısız')
  return body
}
