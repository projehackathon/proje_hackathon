// Uygulama kabuğu: tanıtım → sınıf/ders seçimi → öğrenme yolu → ders; ön-test, laboratuvarlar, öğretmen paneli.
// Kademeye göre tema (ilkokul 1-4, ortaokul 5-8, lise 9-12) data-kademe ile uygulanır.
// Geliştirici paneli yalnızca adres çubuğunda ?dev=1 varken görünür.
import { BrainCircuit, FlaskConical, GraduationCap, LayoutDashboard, Wrench } from 'lucide-react'
import { useState } from 'react'
import { MOCK, STUDENT_ID } from './api.js'
import { cx } from './utils.js'
import LabKum from './labs/LabKum.jsx'
import LabTank from './labs/LabTank.jsx'
import DevPanel from './screens/DevPanel.jsx'
import Home from './screens/Home.jsx'
import Labs from './screens/Labs.jsx'
import Lesson from './screens/Lesson.jsx'
import Pretest from './screens/Pretest.jsx'
import Select from './screens/Select.jsx'
import Teacher from './screens/Teacher.jsx'
import TopicMap from './screens/TopicMap.jsx'

const SHOW_DEV = new URLSearchParams(location.search).get('dev') === '1'
const kademeOf = (s) => (s <= 4 ? 'ilkokul' : s <= 8 ? 'ortaokul' : 'lise')

export default function App() {
  // view: home | select | course | lesson | pretest | labs | lab | teacher | dev
  const [view, setView] = useState('home')
  const [kademe, setKademe] = useState('ortaokul')
  const [session, setSession] = useState(null) // { sinif, kademe, ders_id, ders_adi, durum }
  const [startRec, setStartRec] = useState(null)
  const [lessonStart, setLessonStart] = useState(null) // { node_id, rec? }
  const [lab, setLab] = useState(null)

  function startSession(sess, rec) {
    setSession(sess)
    setKademe(sess.kademe ?? kademeOf(sess.sinif))
    setStartRec(rec)
    setView('course')
  }
  const openLesson = (nodeId, rec = null) => { setLessonStart({ node_id: nodeId, rec }); setView('lesson') }
  const openLab = (id) => { setLab(id); setView('lab') }

  const nav = [
    ['select', 'Öğren', GraduationCap, ['select', 'course', 'lesson', 'pretest']],
    ['labs', 'Sanal Lab', FlaskConical, ['labs', 'lab']],
    ['teacher', 'Öğretmen', LayoutDashboard, ['teacher']],
    ...(SHOW_DEV ? [['dev', 'Geliştirici', Wrench, ['dev']]] : []),
  ]

  return (
    <div data-kademe={kademe} className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <button onClick={() => setView('home')} className="flex items-center gap-2 font-extrabold tracking-tight text-slate-900">
            <span className="grid size-9 place-items-center rounded-xl bg-accent text-white"><BrainCircuit className="size-5" /></span>
            <span className="text-lg">MindGraph</span>
            {MOCK && <span className="rounded bg-amber-100 px-1.5 text-[10px] font-bold text-amber-800">MOCK</span>}
          </button>
          <nav className="ml-2 flex items-center gap-1" aria-label="Ana menü">
            {nav.map(([key, label, Icon, active]) => (
              <button key={key} onClick={() => setView(session && key === 'select' ? 'course' : key)}
                className={cx('flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition',
                  active.includes(view) ? 'bg-accent-soft text-accent-ink' : 'text-slate-600 hover:bg-slate-100')}>
                <Icon className="size-4" /><span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm text-slate-600">
            {session && (
              <span className="hidden items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-medium md:flex">
                {session.sinif}. sınıf · {session.ders_adi}
              </span>
            )}
            <span className="grid size-9 place-items-center rounded-full bg-slate-900 font-bold text-white" title={STUDENT_ID}>
              {STUDENT_ID.slice(0, 1).toUpperCase()}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {view === 'home' && <Home onStart={() => setView(session ? 'course' : 'select')} onTeacher={() => setView('teacher')} onLabs={() => setView('labs')} />}
        {view === 'select' && <Select onStart={startSession} onKademe={setKademe} />}
        {view === 'course' && session && (
          <TopicMap session={session} rec={startRec} onOpen={openLesson} onPretest={() => setView('pretest')}
            onBack={() => { setSession(null); setStartRec(null); setView('select') }} />
        )}
        {view === 'lesson' && session && lessonStart && (
          <Lesson key={lessonStart.node_id + (lessonStart.rec?.reason ?? '')} session={session} start={lessonStart} onBack={() => setView('course')} />
        )}
        {view === 'pretest' && (
          <Pretest session={session} onRec={(rec) => openLesson(rec.node_id, rec)} onBack={() => setView(session ? 'course' : 'select')} />
        )}
        {view === 'labs' && <Labs onOpen={openLab} />}
        {view === 'lab' && (
          <div className="lab-scope mx-auto max-w-4xl">
            {lab === 'lab_tank' ? <LabTank onDone={() => setView('labs')} /> : <LabKum onDone={() => setView('labs')} />}
          </div>
        )}
        {view === 'teacher' && <Teacher />}
        {view === 'dev' && SHOW_DEV && <div className="lab-scope"><DevPanel /></div>}
      </main>
    </div>
  )
}
