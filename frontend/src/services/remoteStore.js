// Arayüz verilerini backend veritabanıyla eşitler (mesajlar, check-in, profil testi geçmişi, sınıf, veli eşleşmeleri).
// Servisler okumayı yine anında localStorage'dan yapar; yazınca burası backend'e gönderir,
// açılışta ve birkaç saniyede bir backend'den çekip yerel kopyayı günceller (başka cihaz/tarayıcı değişiklikleri).
import { MOCK, authHeaders, getToken } from '../api.js'

const PREFIX = 'mg.'
const LOCAL_ONLY = new Set(['mg.session', 'mg.a11y.audio'])
const EVENT_OF = (k) =>
  k.startsWith('mg.messages') ? 'mg:messages'
    : k.startsWith('mg.pretestHistory') ? 'mg:pretest'
      : k.startsWith('mg.wellbeing') ? 'mg:wellbeing'
        : k.startsWith('mg.grade') ? 'mg:grade' : 'mg:store'
const pending = new Map()
const denied = new Set() // bu kullanıcının yazma yetkisi olmayan anahtarlar (403): tekrar gönderme

export function push(key) {
  if (MOCK || !getToken() || denied.has(key) || LOCAL_ONLY.has(key) || !key.startsWith(PREFIX)) return
  clearTimeout(pending.get(key))
  pending.set(key, setTimeout(async () => {
    pending.delete(key)
    let value = localStorage.getItem(key)
    try { value = JSON.parse(value) } catch { /* düz metin */ }
    try {
      const r = await fetch(`/api/kv/${encodeURIComponent(key)}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify({ value }),
      })
      if (r.status === 403) denied.add(key)
      if (r.ok && key === 'mg.messages') {
        const { value: merged } = await r.json() // sunucu iki sekmenin mesajlarını birleştirir
        apply(key, merged)
      }
    } catch { /* çevrimdışı: yerel kopya kalır, sonraki yazımda yeniden denenir */ }
  }, 150))
}

function apply(key, value) {
  const next = typeof value === 'string' ? value : JSON.stringify(value)
  if (localStorage.getItem(key) === next) return false
  localStorage.setItem(key, next)
  window.dispatchEvent(new CustomEvent(EVENT_OF(key), { detail: { key, remote: true } }))
  return true
}

export async function pull() {
  if (MOCK || !getToken()) return
  try {
    const r = await fetch(`/api/kv?prefix=${PREFIX}`, { headers: authHeaders() })
    if (!r.ok) return
    const { items } = await r.json()
    const remote = new Set(Object.keys(items))
    for (const [k, v] of Object.entries(items)) if (!pending.has(k)) apply(k, v)
    // Yalnızca bu tarayıcıda olan eski veriler (veritabanından önce yazılmış): bir kez yukarı gönder.
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith(PREFIX) && !LOCAL_ONLY.has(k) && !remote.has(k)) push(k)
    }
  } catch { /* backend kapalı: yerel kopyayla devam */ }
}

let timer = null
export function startSync(intervalMs = 4000) {
  if (timer) return
  pull()
  timer = setInterval(pull, intervalMs)
}
