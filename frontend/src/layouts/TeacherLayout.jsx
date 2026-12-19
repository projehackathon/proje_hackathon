import ProfileSummary from '../components/ProfileSummary.jsx'
import Teacher from '../screens/Teacher.jsx'
import { useAuth } from '../auth/useAuth.js'
import { authService } from '../services/authService.js'
import RoleLayout from './RoleLayout.jsx'

/** Mevcut öğretmen paneli aynen korunur; üstüne sınıf bilgisi eklenir. Faz 5'te "Veli Mesajları" sekmesi gelecek. */
export default function TeacherLayout() {
  const { account } = useAuth()
  const classes = authService.teacherClasses(account.id)
  return (
    <RoleLayout nav={[{ id: 'panel', label: 'Sınıf paneli' }]} active="panel" onNav={() => {}}>
      <p className="muted small">Sınıflarım: {classes.map((c) => `${c.label} (${c.students.length} demo öğrenci)`).join(', ')}</p>
      {classes.flatMap((c) => c.students).map((st) => <ProfileSummary key={st.id} studentId={st.id} name={st.name} />)}
      <Teacher />
    </RoleLayout>
  )
}
