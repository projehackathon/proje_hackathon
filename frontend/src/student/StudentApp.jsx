// Kitabım — Tam ekran karanlık stüdyo kabuğu (sol daraltılabilir menü + geniş çalışma alanı + Framer Motion).
// DevPanel sunumda gizlidir; yalnızca adres çubuğunda ?dev=1 varken görünür.
import { useCallback, useState } from 'react'
import GradePicker from '../components/GradePicker.jsx'
import MoodCheckIn from '../components/MoodCheckIn.jsx'
import { wellbeingService } from '../services/wellbeingService.js'
import PretestRunner from '../pretest/PretestRunner.jsx'
import { profileService } from '../services/profileService.js'
import { gradeToTier } from '../utils/grade.js'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BookOpen,
  ClipboardCheck,
  Flame,
  LogOut,
  FlaskConical,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Stethoscope,
  Terminal,
  Users,
} from 'lucide-react'
import { MOCK, STUDENT_ID } from '../api.js'
import { useAuth } from '../auth/useAuth.js'
import LabBiyoloji from '../labs/LabBiyoloji.jsx'
import LabElektrik from '../labs/LabElektrik.jsx'
import LabKimya from '../labs/LabKimya.jsx'
import LabKum from '../labs/LabKum.jsx'
import LabMatematik from '../labs/LabMatematik.jsx'
import { LAB_CATALOG } from '../labs/index.js'
import LabTank from '../labs/LabTank.jsx'
import LabDevre from '../labs/LabDevre.jsx'
import LabKimyaSerbest from '../labs/LabKimyaSerbest.jsx'
import LabMakara from '../labs/LabMakara.jsx'
import LabSerbestDusme from '../labs/LabSerbestDusme.jsx'
import LabSurtunme from '../labs/LabSurtunme.jsx'
import DevPanel from '../screens/DevPanel.jsx'
import LabHub from '../screens/LabHub.jsx'
import Lesson from '../screens/Lesson.jsx'
import Pretest from '../screens/Pretest.jsx'
import Select from '../screens/Select.jsx'
import Teacher from '../screens/Teacher.jsx'
import TopicMap from '../screens/TopicMap.jsx'

const SHOW_DEV = new URLSearchParams(location.search).get('dev') === '1'
const kademeOf = (s) => (s <= 4 ? 'ilkokul' : s <= 8 ? 'ortaokul' : 'lise')
const KADEME_AD = { ilkokul: 'İlkokul (1–4)', ortaokul: 'Ortaokul (5–8)', lise: 'Lise (9–12)' }

function StudioLab({ labId, onBack, onDone, onReward }) {
  switch (labId) {
    case 'lab_kimya':
      return <LabKimya onBack={onBack} onDone={onDone} onReward={onReward} />
    case 'lab_tank':
      return <LabTank reportEvents={false} onBack={onBack} onDone={onDone} onReward={onReward} />
    case 'lab_kum':
      return <LabKum reportEvents={false} onBack={onBack} onDone={onDone} onReward={onReward} />
    case 'lab_elektrik':
      return <LabElektrik onBack={onBack} onDone={onDone} onReward={onReward} />
    case 'lab_matematik':
      return <LabMatematik onBack={onBack} onDone={onDone} onReward={onReward} />
    case 'lab_surtunme':
      return <LabSurtunme onBack={onBack} onDone={onDone} onReward={onReward} />
    case 'lab_kimya_serbest':
      return <LabKimyaSerbest onBack={onBack} onDone={onDone} onReward={onReward} />
    case 'lab_makara':
      return <LabMakara onBack={onBack} onDone={onDone} onReward={onReward} />
    case 'lab_serbest_dusme':
      return <LabSerbestDusme onBack={onBack} onDone={onDone} onReward={onReward} />
    case 'lab_devre':
      return <LabDevre onBack={onBack} onDone={onDone} onReward={onReward} />
    case 'lab_biyoloji':
      return <LabBiyoloji onBack={onBack} onDone={onDone} onReward={onReward} />
    default:
      return null
  }
}

export default function StudentApp() {
  const { logout, account } = useAuth()
  const [mood, setMood] = useState(false)
  const [moodDismissed, setMoodDismissed] = useState(false)
  const [grade, setGradeState] = useState(() => profileService.getGrade(account.id)) // null → onboarding
  const [tab, setTab] = useState('student') // student | labs | pretest | teacher | dev
  const [collapsed, setCollapsed] = useState(false)
  const [kademe, setKademe] = useState(() => (grade ? gradeToTier(grade) : 'ortaokul'))
  const [session, setSession] = useState(null)
  const [startRec, setStartRec] = useState(null)
  const [lessonStart, setLessonStart] = useState(null)
  const [activeLabId, setActiveLabId] = useState(null)
  const [xp, setXp] = useState(120)
  const [streak, setStreak] = useState(0)
  const [completedLabs, setCompletedLabs] = useState([])

  const handleReward = useCallback(({ xp: gain = 0, streakDelta, resetStreak, labId } = {}) => {
    if (gain) setXp((v) => v + gain)
    if (resetStreak) setStreak(0)
    else if (streakDelta) setStreak((s) => Math.max(0, s + streakDelta))
    if (labId) setCompletedLabs((prev) => (prev.includes(labId) ? prev : [...prev, labId]))
  }, [])

  function changeGrade(g) {
    profileService.setGrade(account.id, g)
    setGradeState(g)
    setKademe(gradeToTier(g))
    // sınıf değişince eski sınıfın oturumu/dersi geçersiz
    setSession(null)
    setStartRec(null)
    setLessonStart(null)
    setActiveLabId(null)
  }

  function handleStartSession(sess, rec) {
    setSession(sess)
    setKademe(sess.kademe ?? kademeOf(sess.sinif))
    setStartRec(rec)
    setLessonStart(null)
    setTab('student')
  }

  function openLesson(nodeId, rec = null) {
    setLessonStart({ node_id: nodeId, rec })
    setTab('student')
  }

  function openStudioLab(labId) {
    setActiveLabId(labId)
    setTab('labs')
  }

  function openFromPretest(rec) {
    if (!session) {
      setSession({ sinif: 8, kademe: 'ortaokul', ders_id: 'fen', ders_adi: 'Fen Bilimleri', durum: 'ornek' })
      setKademe('ortaokul')
    }
    setLessonStart({ node_id: rec.node_id, rec })
    setTab('student')
  }

  const navItems = [
    { id: 'student', label: kademe === 'ilkokul' ? 'Derslerim' : 'Keşfet & Dersler', icon: BookOpen },
    { id: 'labs', label: 'Sanal Laboratuvar', icon: FlaskConical },
    { id: 'pretest', label: 'Öğrenme Profili', icon: ClipboardCheck },
    { id: 'diagnostic', label: 'Ders Tanısı', icon: Stethoscope },
    { id: 'teacher', label: 'Öğretmen Paneli', icon: Users },
    ...(SHOW_DEV ? [{ id: 'dev', label: 'Geliştirici', icon: Terminal }] : []),
  ]

  const initial = (STUDENT_ID || 'K').trim().charAt(0).toLocaleUpperCase('tr')
  const viewKey = `${tab}-${session?.sinif ?? 'none'}-${session?.ders_id ?? 'none'}-${lessonStart?.node_id ?? 'map'}-${activeLabId ?? 'hub'}`

  return (
    <div className={`shell theme-${kademe} ${collapsed ? 'collapsed' : ''}`}>
      {/* Masaüstü Sol Menü */}
      {!grade && (
        <div className="onboarding" role="dialog" aria-modal="true" aria-label="Sınıf seçimi">
          <div className="onboarding-card">
            <h2>Hoş geldin, {account.name}! 👋</h2>
            <p className="muted">Sana uygun testi, dersleri ve deneyleri göstermek için kaçıncı sınıfta olduğunu seç. Sonra profilinden değiştirebilirsin.</p>
            <GradePicker value={null} onChange={changeGrade} />
          </div>
        </div>
      )}
      {mood && <MoodCheckIn studentId={account.id} onClose={() => { setMood(false); setMoodDismissed(true) }} />}
      <aside className="sidebar" aria-label="Yan menü">
        <div className="sidebar-top">
          <button
            className="brand-btn"
            onClick={() => {
              setLessonStart(null)
              setSession(null)
              setActiveLabId(null)
              setTab('student')
            }}
          >
            <span className="brand-mark" aria-hidden="true">K</span>
            {!collapsed && <span>Kitabım</span>}
            {!collapsed && MOCK && <span className="pill mock-pill">MOCK</span>}
          </button>
          <button
            className="collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Menüyü genişlet' : 'Menüyü daralt'}
            title={collapsed ? 'Menüyü genişlet' : 'Menüyü daralt'}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        <nav className="side-nav" aria-label="Ana menü">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = tab === id
            return (
              <button
                key={id}
                className={`side-item ${active ? 'active' : ''}`}
                title={collapsed ? label : undefined}
                onClick={() => {
                  if (id === 'labs') setActiveLabId(null)
                  setTab(id)
                }}
              >
                {active && (
                  <motion.div
                    layoutId="sidebarActivePill"
                    className="side-active-bg"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  />
                )}
                <Icon size={19} />
                {!collapsed && <span>{label}</span>}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          {!collapsed && (
            <div className="xp-card">
              <div className="xp-row">
                <span className="muted">Oturum İlerlemesi</span>
                <span className="streak-val"><Flame size={14} /> {streak}</span>
              </div>
              <div className="xp-row">
                <span className="xp-val"><Sparkles size={14} /> {xp} XP</span>
                <span className="muted small">{completedLabs.length}/{LAB_CATALOG.length} lab</span>
              </div>
            </div>
          )}
          <div className="profile-card">
            <span className="avatar" aria-hidden="true">{initial}</span>
            {!collapsed && (
              <div className="profile-meta">
                <strong>{STUDENT_ID}</strong>
                <small>{grade ? `${grade}. sınıf · ` : ''}{KADEME_AD[kademe]}</small>
              </div>
            )}
          </div>
          <button className="side-item" onClick={logout} title="Çıkış yap / rol değiştir">
            <LogOut size={19} />
            {!collapsed && <span>Çıkış yap</span>}
          </button>
          {!collapsed && account?.linkCode && <small className="muted link-code">Veli eşleşme kodu: <b>{account.linkCode}</b></small>}
        </div>
      </aside>

      {/* Mobil Üst Çubuk */}
      <div className="mobile-bar">
        <button
          className="brand-btn"
          onClick={() => {
            setLessonStart(null)
            setSession(null)
            setActiveLabId(null)
            setTab('student')
          }}
        >
          <span className="brand-mark" aria-hidden="true">K</span>
          <span>Kitabım</span>
        </button>
        <span className="spacer" />
        <span className="xp-val"><Sparkles size={14} /> {xp}</span>
        <nav className="mobile-nav" aria-label="Mobil menü">
          {navItems.map(({ id, label }) => (
            <button
              key={id}
              className={tab === id ? 'active' : ''}
              onClick={() => {
                if (id === 'labs') setActiveLabId(null)
                setTab(id)
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Geniş Ana Çalışma Alanı */}
      <main className="workspace">
        {grade && !moodDismissed && !mood && !wellbeingService.checkedInToday(account.id) && (
          <div className="mood-nudge">
            <span>💙 Bugün nasılsın? 10 saniyelik isteğe bağlı bir check-in.</span>
            <button className="primary" onClick={() => setMood(true)}>Check-in yap</button>
            <button className="ghost" onClick={() => setMoodDismissed(true)}>Şimdi değil</button>
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={viewKey}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {tab === 'student' && !session && (
              <Select
                onStart={handleStartSession}
                onKademe={setKademe}
                onPretest={() => setTab('pretest')}
                onOpenLabHub={() => {
                  setActiveLabId(null)
                  setTab('labs')
                }}
                initialSinif={grade ?? 8}
                onGradeChange={changeGrade}
              />
            )}
            {tab === 'student' && session && !lessonStart && (
              <TopicMap
                session={session}
                rec={startRec}
                onOpen={openLesson}
                onOpenLab={openStudioLab}
                onBack={() => {
                  setSession(null)
                  setStartRec(null)
                }}
              />
            )}
            {tab === 'student' && session && lessonStart && (
              <Lesson
                key={lessonStart.node_id}
                session={session}
                start={lessonStart}
                xp={xp}
                streak={streak}
                onReward={handleReward}
                onBack={() => setLessonStart(null)}
              />
            )}
            {tab === 'labs' && !activeLabId && (
              <LabHub onOpenLab={(id) => setActiveLabId(id)} completedLabs={completedLabs} grade={grade} />
            )}
            {tab === 'labs' && activeLabId && (
              <StudioLab
                labId={activeLabId}
                onBack={() => setActiveLabId(null)}
                onDone={() => setActiveLabId(null)}
                onReward={handleReward}
              />
            )}
            {tab === 'pretest' && grade && (
              <PretestRunner key={`${account.id}-${grade}`} grade={grade} studentId={account.id} onLearn={() => setTab('student')} />
            )}
            {tab === 'diagnostic' && (
              <Pretest key={grade} sinif={grade ?? 8} onRec={openFromPretest} onReward={handleReward} />
            )}
            {tab === 'teacher' && <Teacher />}
            {tab === 'dev' && SHOW_DEV && <DevPanel />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
