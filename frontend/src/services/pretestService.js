// Ön-test sonuç geçmişi (localStorage). Ebeveyn ve öğretmen panelleri buradan okur.
// TODO(backend): sonuçları öğrenci kaydına POST et; kalıcılık sunucuda olsun.
import { push } from './remoteStore.js'
const key = (studentId) => `mg.pretestHistory.${studentId}`
const read = (id) => { try { return JSON.parse(localStorage.getItem(key(id))) ?? [] } catch { return [] } }

export const pretestService = {
  history: read,
  latest: (id) => read(id).at(-1) ?? null,
  save(studentId, result) {
    const list = read(studentId)
    const entry = { ...result, at: new Date().toISOString() }
    list.push(entry)
    localStorage.setItem(key(studentId), JSON.stringify(list.slice(-30)))
    push(key(studentId))
    window.dispatchEvent(new CustomEvent('mg:pretest', { detail: { studentId } }))
    return entry
  },
}
