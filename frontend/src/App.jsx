// Ana uygulama: sınıf/ders seçimi → konu haritası → ders ekranı, ön-test, laboratuvarlar ve öğretmen paneli.
// Kademeye göre tema (ilkokul 1-4, ortaokul 5-8, lise 9-12) uygulanır.
// DevPanel sunumda gizlidir; yalnızca adres çubuğunda ?dev=1 varken görünür.
import { useState } from 'react'
import { MOCK, STUDENT_ID } from './api.js'
import LabKum from './labs/LabKum.jsx'
import LabTank from './labs/LabTank.jsx'
import DevPanel from './screens/DevPanel.jsx'
import Lesson from './screens/Lesson.jsx'
import Pretest from './screens/Pretest.jsx'
import Select from './screens/Select.jsx'
import Teacher from './screens/Teacher.jsx'
import TopicMap from './screens/TopicMap.jsx'

const SHOW_DEV = new URLSearchParams(location.search).get('dev') === '1'
const kademeOf = (s) => (s <= 4 ? 'ilkokul' : s <= 8 ? 'ortaokul' : 'lise')

export default function App() {
  const [tab, setTab] = useState('student') // student | pretest | teacher | labTank | labKum | dev
  const [kademe, setKademe] = useState('ortaokul')
  const [session, setSession] = useState(null) // { sinif, kademe, ders_id, ders_adi, durum }
  const [startRec, setStartRec] = useState(null)
  const [lessonStart, setLessonStart] = useState(null) // { node_id, rec? }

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

  function openFromPretest(rec) {
    if (!session) {
      setSession({ sinif: 8, kademe: 'ortaokul', ders_id: 'fen', ders_adi: 'Fen Bilimleri', durum: 'ornek' })
      setKademe('ortaokul')
    }
    setLessonStart({ node_id: rec.node_id, rec })
    setTab('student')
  }

  const navItems = [
    ['student', kademe === 'ilkokul' ? 'Dersim' : 'Ders'],
    ['pretest', kademe === 'ilkokul' ? 'Tanıma Testi' : 'Ön-Test'],
    ['labTank', 'Su Tankı'],
    ['labKum', 'Kumda Batma'],
    ['teacher', 'Öğretmen Paneli'],
    ...(SHOW_DEV ? [['dev', 'Geliştirici']] : []),
  ]

  const viewKey = `${tab}-${session?.sinif ?? 'none'}-${session?.ders_id ?? 'none'}-${lessonStart?.node_id ?? 'map'}`
  const initial = (STUDENT_ID || 'Ö').trim().charAt(0).toLocaleUpperCase('tr')

  return (
    <div className={`app theme-${kademe}`}>
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand" onClick={() => { setLessonStart(null); setSession(null); setTab('student') }}>
            <span className="brand-mark" aria-hidden="true">K</span>
            <strong>Kitabım</strong>
            {MOCK && <span className="pill mock-pill">MOCK</span>}
          </button>
          <nav aria-label="Ana menü">
            {navItems.map(([k, label]) => (
              <button key={k} className={k === tab ? 'active' : ''} onClick={() => setTab(k)}>
                {label}
              </button>
            ))}
          </nav>
          <div className="who">
            <span className="kademe-tag" title="Yaş grubu teması">
              {kademe === 'ilkokul' ? 'İlkokul' : kademe === 'lise' ? 'Lise' : 'Ortaokul'}
            </span>
            <span className="user-chip">
              <span className="avatar" aria-hidden="true">{initial}</span>
              <span>{STUDENT_ID}</span>
            </span>
          </div>
        </div>
      </header>

      <main className="container">
        <div key={viewKey} className="page-enter">
          {tab === 'student' && !session && (
            <Select
              onStart={handleStartSession}
              onKademe={setKademe}
              onPretest={() => setTab('pretest')}
              initialSinif={session?.sinif}
            />
          )}
          {tab === 'student' && session && !lessonStart && (
            <TopicMap
              session={session}
              rec={startRec}
              onOpen={openLesson}
              onBack={() => { setSession(null); setStartRec(null) }}
            />
          )}
          {tab === 'student' && session && lessonStart && (
            <Lesson
              key={lessonStart.node_id}
              session={session}
              start={lessonStart}
              onBack={() => setLessonStart(null)}
            />
          )}
          {tab === 'pretest' && <Pretest sinif={session?.sinif ?? 8} onRec={openFromPretest} />}
          {tab === 'labTank' && <LabTank onDone={() => setTab('student')} />}
          {tab === 'labKum' && <LabKum onDone={() => setTab('student')} />}
          {tab === 'teacher' && <Teacher />}
          {tab === 'dev' && SHOW_DEV && <DevPanel />}
        </div>
      </main>
    </div>
  )
}
