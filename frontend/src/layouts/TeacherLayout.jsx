import { useEffect, useState } from 'react'
import ChatPanel from '../components/chat/ChatPanel.jsx'
import { messageService } from '../services/messageService.js'
import ParentDashboard from '../screens/ParentDashboard.jsx'
import Teacher from '../screens/Teacher.jsx'
import { useAuth } from '../auth/useAuth.js'
import { authService } from '../services/authService.js'
import RoleLayout from './RoleLayout.jsx'

/** Mevcut öğretmen paneli aynen korunur; üstüne sınıf bilgisi eklenir. Faz 5'te "Veli Mesajları" sekmesi gelecek. */
export default function TeacherLayout() {
  const { account } = useAuth()
  const classes = authService.teacherClasses(account.id)
  const [tab, setTab] = useState('panel')
  const [unread, setUnread] = useState(() => messageService.unreadTotal(account))
  useEffect(() => messageService.subscribe(() => setUnread(messageService.unreadTotal(account))), [account])
  return (
    <RoleLayout nav={[{ id: 'panel', label: 'Sınıf paneli' }, { id: 'veli', label: 'Veli Mesajları', badge: unread }]} active={tab} onNav={setTab}>
      {tab === 'veli' ? <ChatPanel account={account} /> : <>
      <p className="muted small">Sınıflarım: {classes.map((c) => `${c.label} (${c.students.length} demo öğrenci)`).join(', ')}</p>
      {classes.flatMap((c) => c.students).map((st) => <ParentDashboard key={st.id} student={st} viewer="Öğretmen" onMessage={() => setTab('veli')} />)}
      <Teacher />
      </>}
    </RoleLayout>
  )
}
