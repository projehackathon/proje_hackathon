// Kimlik ve eşleşme servisi. Şimdilik localStorage; arayüz sabit kalır, sonra FastAPI'ye bağlanır.
// TODO(backend): parola/oturum belirteci, gerçek kullanıcı tablosu, KVKK onayı.
import { apiDemoLogin, apiLogin, apiLogout, getToken, MOCK, setToken } from '../api.js'
import { push } from './remoteStore.js'
import { DEMO_ACCOUNTS, DEMO_CLASSES } from '../data/demoAccounts.js'

// Oturum sekme bazlıdır (sessionStorage): aynı tarayıcıda bir sekme veli, diğeri öğretmen olabilir. Yenilemede korunur.
const SESSION_KEY = 'mg.session'
const LINKS_KEY = 'mg.parentLinks' // { [parentId]: studentAccountId[] } — kullanıcı eklemeleri

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const byId = (id) => DEMO_ACCOUNTS.find((a) => a.id === id) ?? null

export const authService = {
  accounts: () => DEMO_ACCOUNTS,
  accountsByRole: (role) => DEMO_ACCOUNTS.filter((a) => a.role === role),
  getAccount: byId,

  currentAccount() {
    const id = sessionStorage.getItem(SESSION_KEY)
    if (!MOCK && !getToken()) return null // belirteç yoksa oturum yok
    return id ? byId(id) : null
  },
  /** Backend'de parola doğrulanır; dönen belirteç sekme oturumunda tutulur. */
  async login(accountId, password) {
    const id = String(accountId).trim()
    if (!MOCK) {
      // Parola verilmezse tanıtım girişi (demo hesaplar, parolasız).
      const { token, account } = password ? await apiLogin(id, password) : await apiDemoLogin(id)
      setToken(token)
      sessionStorage.setItem(SESSION_KEY, account.id)
      return byId(account.id) ?? { id: account.id, role: account.rol, name: account.ad, fullName: account.tam_ad }
    }
    const acc = byId(id)
    if (!acc) throw new Error('Hesap bulunamadı')
    sessionStorage.setItem(SESSION_KEY, id)
    return acc
  },
  logout() {
    apiLogout()
    setToken(null)
    sessionStorage.removeItem(SESSION_KEY)
  },

  // Ebeveyn ↔ öğrenci: seed bağlantıları + öğrenci eşleşme koduyla eklenenler
  linkedStudents(parentId) {
    const seed = byId(parentId)?.studentIds ?? []
    const extra = read(LINKS_KEY, {})[parentId] ?? []
    return [...new Set([...seed, ...extra])].map(byId).filter(Boolean)
  },
  linkByCode(parentId, code) {
    const student = DEMO_ACCOUNTS.find((a) => a.role === 'student' && a.linkCode === String(code).trim().toUpperCase())
    if (!student) throw new Error('Bu koda ait öğrenci bulunamadı')
    const links = read(LINKS_KEY, {})
    links[parentId] = [...new Set([...(links[parentId] ?? []), student.id])]
    localStorage.setItem(LINKS_KEY, JSON.stringify(links))
    push(LINKS_KEY)
    return student
  },
  canParentSee: (parentId, studentAccountId) => authService.linkedStudents(parentId).some((s) => s.id === studentAccountId),

  // Bir öğrencinin velileri ve öğretmenleri (sohbet eşleşmesi için)
  parentsOfStudent: (studentId) => DEMO_ACCOUNTS.filter((a) => a.role === 'parent' && authService.canParentSee(a.id, studentId)),
  teachersOfStudent: (studentId) => DEMO_ACCOUNTS.filter((a) => a.role === 'teacher' && authService.teacherStudents(a.id).some((s) => s.id === studentId)),

  // Öğretmen ↔ sınıf / öğrenci
  teacherClasses(teacherId) {
    const ids = byId(teacherId)?.classIds ?? []
    return DEMO_CLASSES.filter((c) => ids.includes(c.id)).map((c) => ({ ...c, students: c.studentIds.map(byId).filter(Boolean) }))
  },
  teacherStudents: (teacherId) => authService.teacherClasses(teacherId).flatMap((c) => c.students),
}
