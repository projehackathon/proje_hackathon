// Ebeveyn kabuğu. FAZ 1: yalnızca bağlı öğrenciyi gösterir; grafikler FAZ 4, sohbet FAZ 5.
import { Link2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import ChatPanel from '../components/chat/ChatPanel.jsx'
import { messageService } from '../services/messageService.js'
import ParentDashboard from '../screens/ParentDashboard.jsx'
import { useAuth } from '../auth/useAuth.js'
import { authService } from '../services/authService.js'
import RoleLayout from './RoleLayout.jsx'

export default function ParentLayout() {
  const { account } = useAuth()
  const [, setTick] = useState(0) // eşleştirme sonrası yeniden çizim
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const students = authService.linkedStudents(account.id) // yalnızca bağlı çocuklar
  function link(e) {
    e.preventDefault()
    try { authService.linkByCode(account.id, code); setErr(''); setCode(''); setTick((t) => t + 1) } catch (x) { setErr(x.message) }
  }

  const [tab, setTab] = useState('ozet')
  const [draft, setDraft] = useState({ key: 0, text: '' })
  const [unread, setUnread] = useState(() => messageService.unreadTotal(account))
  useEffect(() => messageService.subscribe(() => setUnread(messageService.unreadTotal(account))), [account])
  const [pick, setPick] = useState(0)
  const child = students[Math.min(pick, students.length - 1)]

  return (
    <RoleLayout nav={[{ id: 'ozet', label: 'Özet ve Grafikler' }, { id: 'iletisim', label: 'Öğretmenle İletişim', badge: unread }, { id: 'baglan', label: 'Çocuk Ekle' }]} active={tab} onNav={setTab}>
      {tab === 'ozet' && (
        <div className="stack">
          {students.length > 1 && (
            <div className="seg">{students.map((s, k) => <button key={s.id} className={pick === k ? 'active' : ''} onClick={() => setPick(k)}>{s.name}</button>)}</div>
          )}
          {child ? <ParentDashboard student={child} onMessage={() => { setDraft((d) => ({ key: d.key + 1, text: 'Çocuğumun son günlerde stres yaşadığını ve motivasyonunun düştüğünü gözlemliyorum. Sizinle paylaşmak ve destek planı konuşmak isterim.' })); setTab('iletisim') }} /> : <p className="muted">Henüz bağlı çocuk yok. "Çocuk Ekle" sekmesinden eşleşme koduyla ekleyin.</p>}
        </div>
      )}
      {tab === 'iletisim' && <ChatPanel key={draft.key} account={account} initialDraft={draft.text} />}
      {tab === 'baglan' && (
        <section className="card stack">
          <h2>Çocuk Ekle</h2>
          <form className="link-form" onSubmit={link}>
            <Link2 size={16} />
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Öğrenci eşleşme kodu (örn. AYSE-2026)" aria-label="Eşleşme kodu" />
            <button className="primary" disabled={!code.trim()}>Eşleştir</button>
          </form>
          {err && <p className="banner warn">{err}</p>}
        </section>
      )}
    </RoleLayout>
  )
}
