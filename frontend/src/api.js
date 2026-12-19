// Backend ile konuşan tek dosya. Olay tipleri: contracts/events.schema.json
// Arayüz karar vermez: olay gönderir, dönen 'derived' olayları gösterir.

export const STUDENT_ID = new URLSearchParams(location.search).get('ogrenci') || 'Ayşe'
const SESSION_ID = `sess_${Date.now()}`

async function req(path, options) {
  const r = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`)
  return r.json()
}

export const getGraph = () => req('/graph')
export const getPretest = () => req('/pretest')
export const getContent = (nodeId) => req(`/content/${nodeId}`)
export const getTeacherOverview = () => req('/teacher/overview')
export const resetStudent = (sid = STUDENT_ID) => req(`/students/${encodeURIComponent(sid)}/reset`, { method: 'POST' })

/** Olay gönderir, türetilmiş olayların listesini döner. */
export async function postEvent(eventType, payload = {}, studentId = STUDENT_ID) {
  const body = {
    event_type: eventType,
    student_id: studentId,
    session_id: SESSION_ID,
    timestamp: new Date().toISOString(),
    producer: 'ui',
    payload,
  }
  const { derived } = await req('/events', { method: 'POST', body: JSON.stringify(body) })
  return derived
}

/** Türetilmiş olaylardan belli bir tipin payload'ını bulur. */
export const pick = (derived, type) => derived.find((e) => e.event_type === type)?.payload
