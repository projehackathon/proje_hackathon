// Ortak tam sahne düzeni (Astra tarzı): üst çubuk, sahne, sağ panel (Kontroller / Hakkında / Ne oldu), alt araç çubuğu.
// Izgara düzeni: parçalar birbirinin üstüne BİNMEZ; dar ekranda panel sahnenin altına geçer.
import { ArrowLeft, Info, ListChecks, ScrollText, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'

const TABS = [['controls', 'Kontroller', SlidersHorizontal], ['about', 'Hakkında', Info], ['log', 'Ne oldu', ScrollText]]

export default function LabStage({ title, category, onBack, hint, equation, controls, about, log = [], onClearLog, toolbar, mission, children, stats }) {
  const [tab, setTab] = useState('controls')
  return (
    <div className="lab-stage">
      <header className="ls-top">
        <button className="ls-back" onClick={onBack} aria-label="Laboratuvarlara dön"><ArrowLeft size={18} /></button>
        <div className="ls-title"><strong>{title}</strong><small>{category} · SİMÜLASYON</small></div>
        <span className="pill lab-pill">Serbest oyun</span>
        {mission && <span className="ls-mission"><ListChecks size={15} /> {mission}</span>}
        <span className="spacer" />
        {stats && <div className="ls-stats">{stats.map(([k, v]) => <span key={k}><small>{k}</small><b>{v}</b></span>)}</div>}
      </header>

      <section className="ls-scene" aria-label="Deney sahnesi">
        {children}
        {hint && <div className="ls-hint">{hint}{equation && <b>{equation}</b>}</div>}
      </section>

      <aside className="ls-panel">
        <div className="ls-tabs" role="tablist">
          {TABS.map(([id, label, Icon]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
              <Icon size={14} /> {label}{id === 'log' && log.length > 0 ? ` (${log.length})` : ''}
            </button>
          ))}
        </div>
        <div className="ls-panel-body">
          {tab === 'controls' && controls}
          {tab === 'about' && about}
          {tab === 'log' && (
            <div className="ls-log">
              <div className="ls-log-head"><small>LABORATUVAR GÜNLÜĞÜ</small>{log.length > 0 && <button className="chip" onClick={onClearLog}>Temizle</button>}</div>
              {log.length === 0 && <p className="muted small">Henüz bir şey olmadı. Sahnede bir deney yap; olanlar burada listelenir.</p>}
              {log.map((e) => (
                <div key={e.id} className={`ls-log-row ${e.tone}`}><b>{e.tag}</b><span>{e.text}</span><small>{e.at.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</small></div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {toolbar && <footer className="ls-bar">{toolbar}</footer>}
    </div>
  )
}
