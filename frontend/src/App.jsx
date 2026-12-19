// Kök kabuk: oturum + rol bazlı yönlendirme (#/giris, #/ogrenci, #/veli, #/ogretmen) ve route guard.
import { useEffect } from 'react'
import { AuthProvider } from './auth/AuthContext.jsx'
import RoleGuard from './auth/RoleGuard.jsx'
import { useAuth } from './auth/useAuth.js'
import { useHashRoute } from './auth/useHashRoute.js'
import { ROLES } from './data/demoAccounts.js'
import ParentLayout from './layouts/ParentLayout.jsx'
import TeacherLayout from './layouts/TeacherLayout.jsx'
import Login from './screens/Login.jsx'
import StudentApp from './student/StudentApp.jsx'

const ROUTES = [
  ['/ogrenci', 'student', StudentApp],
  ['/veli', 'parent', ParentLayout],
  ['/ogretmen', 'teacher', TeacherLayout],
]

function Router() {
  const { role } = useAuth()
  const [route, go] = useHashRoute()

  useEffect(() => {
    if (!role && route !== '/giris') go('/giris', { replace: true })
    else if (role && (route === '/' || route === '/giris')) go(ROLES[role].home, { replace: true })
  }, [role, route, go])

  if (!role) return <Login go={go} />
  const hit = ROUTES.find(([path]) => route.startsWith(path))
  if (!hit) return null
  const [, allow, Page] = hit
  return <RoleGuard allow={[allow]} go={go}><Page /></RoleGuard>
}

export default function App() {
  return <AuthProvider><Router /></AuthProvider>
}
