// Veli ↔ öğretmen mesajlaşma servisi. Şimdilik localStorage + 'storage' olayı (sekmeler arası anlık senkron).
// Aynı arayüz sonradan WebSocket/Supabase gerçeklemesiyle değiştirilebilir.
// TODO(backend): sunucuda saklama, kimlik doğrulamalı WebSocket, uçtan uca KVKK uyumlu erişim kaydı.
import { push } from './remoteStore.js'
import { authService } from './authService.js'

const KEY = 'mg.messages'
const SEEDED = 'mg.messages.seeded'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? [] } catch { return [] } }
const write = (list) => {
  localStorage.setItem(KEY, JSON.stringify(list))
  push(KEY)
  window.dispatchEvent(new CustomEvent('mg:messages')) // aynı sekme; diğer sekmeler 'storage' ile haberdar olur
}
const uid = () => `m_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
export const convIdOf = (parentId, teacherId, studentId) => `${parentId}:${teacherId}:${studentId}`

function seed() {
  if (localStorage.getItem(SEEDED)) return
  const id = convIdOf('fatma', 'mehmet-ogr', 'ayse')
  const t = (min) => new Date(Date.now() - min * 60000).toISOString()
  localStorage.setItem(KEY, JSON.stringify(read().concat([
    { id: uid(), convId: id, from: { id: 'mehmet-ogr', role: 'teacher' }, text: 'Merhaba Fatma Hanım, Ayşe bu hafta Basınç ünitesinde çok güzel ilerledi. 👏', at: t(60 * 26), readAt: t(60 * 25) },
    { id: uid(), convId: id, from: { id: 'fatma', role: 'parent' }, text: 'Teşekkür ederim hocam. Akşamları biraz yorgun görünüyor, sınav stresi olabilir mi?', at: t(60 * 25), readAt: t(60 * 24) },
    { id: uid(), convId: id, from: { id: 'mehmet-ogr', role: 'teacher' }, text: 'Evet, son günlerde derste de biraz çekingendi. Kısa mola ve tekrar planı yapalım, ben de ilgileneceğim.', at: t(60 * 20), readAt: null },
  ])))
  localStorage.setItem(SEEDED, '1')
  push(KEY)
  push(SEEDED)
}

export const messageService = {
  /** Hesabın görebileceği konuşmalar (veli: bağlı çocuğun öğretmenleri; öğretmen: sınıfındaki öğrencilerin velileri). */
  conversationsFor(account) {
    seed()
    const msgs = read()
    const pairs = []
    if (account.role === 'parent') {
      for (const st of authService.linkedStudents(account.id))
        for (const t of authService.teachersOfStudent(st.id)) pairs.push({ parent: account, teacher: t, student: st })
    } else if (account.role === 'teacher') {
      for (const st of authService.teacherStudents(account.id))
        for (const p of authService.parentsOfStudent(st.id)) pairs.push({ parent: p, teacher: account, student: st })
    }
    return pairs.map(({ parent, teacher, student }) => {
      const id = convIdOf(parent.id, teacher.id, student.id)
      const list = msgs.filter((m) => m.convId === id)
      const other = account.role === 'parent' ? teacher : parent
      return {
        id, parent, teacher, student, other,
        title: account.role === 'parent' ? `${teacher.fullName}` : `${parent.fullName}`,
        subtitle: `${student.name} hakkında`,
        last: list.at(-1) ?? null,
        unread: list.filter((m) => m.from.role !== account.role && !m.readAt).length,
      }
    }).sort((a, b) => (b.last?.at ?? '').localeCompare(a.last?.at ?? ''))
  },
  messages: (convId) => read().filter((m) => m.convId === convId).sort((a, b) => a.at.localeCompare(b.at)),
  send(convId, from, text) {
    const t = String(text).trim()
    if (!t) return null
    const msg = { id: uid(), convId, from: { id: from.id, role: from.role }, text: t, at: new Date().toISOString(), readAt: null }
    write([...read(), msg])
    return msg
  },
  /** Okuyucunun rolüne göre karşı tarafın okunmamış mesajlarını okundu yapar. */
  markRead(convId, readerRole) {
    const now = new Date().toISOString()
    let changed = false
    const next = read().map((m) => (m.convId === convId && m.from.role !== readerRole && !m.readAt ? ((changed = true), { ...m, readAt: now }) : m))
    if (changed) write(next)
  },
  unreadTotal: (account) => messageService.conversationsFor(account).reduce((a, c) => a + c.unread, 0),
  /** Değişiklikte cb çağırır (aynı sekme + diğer sekmeler). Döndürülen fonksiyon aboneliği kaldırır. */
  subscribe(cb) {
    const on = (e) => { if (!e || e.type !== 'storage' || e.key === KEY || e.key === null) cb() }
    window.addEventListener('mg:messages', on)
    window.addEventListener('storage', on)
    return () => { window.removeEventListener('mg:messages', on); window.removeEventListener('storage', on) }
  },
}
