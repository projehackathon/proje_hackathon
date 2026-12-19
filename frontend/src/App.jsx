import { useState } from 'react'
import DevPanel from './screens/DevPanel.jsx'
import Lesson from './screens/Lesson.jsx'
import Pretest from './screens/Pretest.jsx'
import Teacher from './screens/Teacher.jsx'
import LabKum from './labs/LabKum.jsx'
import LabTank from './labs/LabTank.jsx'
import { STUDENT_ID } from './api.js'

const TABS = {
  dev: ['Geliştirici paneli', DevPanel],
  pretest: ['Ön-Test', Pretest],
  lesson: ['Ders', Lesson],
  labKum: ['Lab: Kumda Batma', LabKum],
  labTank: ['Lab: Su Tankı', LabTank],
  teacher: ['Öğretmen Paneli', Teacher],
}

export default function App() {
  const [tab, setTab] = useState('dev')
  const Screen = TABS[tab][1]
  return (
    <div className="app">
      <header>
        <strong>MindGraph</strong>
        <nav>
          {Object.entries(TABS).map(([k, [label]]) => (
            <button key={k} className={k === tab ? 'active' : ''} onClick={() => setTab(k)}>
              {label}
            </button>
          ))}
        </nav>
        <span className="who">Öğrenci: {STUDENT_ID}</span>
      </header>
      <main>
        <Screen />
      </main>
    </div>
  )
}
