// Öğrenci profili (seçilen sınıf). localStorage; sonra backend'e taşınır.
import { push } from './remoteStore.js'
const key = (accountId) => `mg.grade.${accountId}`

export const profileService = {
  getGrade(accountId) {
    const v = Number(localStorage.getItem(key(accountId)))
    return Number.isInteger(v) && v >= 1 && v <= 12 ? v : null
  },
  setGrade(accountId, grade) {
    const g = Number(grade)
    if (!Number.isInteger(g) || g < 1 || g > 12) throw new RangeError('Sınıf 1-12 olmalı')
    localStorage.setItem(key(accountId), String(g))
    push(key(accountId))
    window.dispatchEvent(new CustomEvent('mg:grade', { detail: { accountId, grade: g } }))
    return g
  },
}
