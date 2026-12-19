import { Search } from 'lucide-react'
import { useState } from 'react'

const short = (iso) => (iso ? new Date(iso).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }) : '')

export default function ConversationList({ conversations, activeId, onSelect }) {
  const [q, setQ] = useState('')
  const f = q.trim().toLocaleLowerCase('tr')
  const list = f ? conversations.filter((c) => `${c.title} ${c.subtitle} ${c.last?.text ?? ''}`.toLocaleLowerCase('tr').includes(f)) : conversations
  return (
    <div className="conv-list">
      <label className="conv-search"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ara (kişi, öğrenci, mesaj)" aria-label="Konuşma ara" /></label>
      {list.length === 0 && <p className="muted small">Eşleşen konuşma yok.</p>}
      {list.map((c) => (
        <button key={c.id} className={`conv-item ${c.id === activeId ? 'active' : ''}`} onClick={() => onSelect(c.id)}>
          <span className="avatar" aria-hidden="true">{c.other.name.charAt(0)}</span>
          <span className="conv-meta">
            <strong>{c.title}</strong>
            <small className="muted">{c.subtitle}</small>
            <small className="conv-last">{c.last ? c.last.text : 'Henüz mesaj yok'}</small>
          </span>
          <span className="conv-side"><small>{short(c.last?.at)}</small>{c.unread > 0 && <b className="badge" aria-label={`${c.unread} okunmamış`}>{c.unread}</b>}</span>
        </button>
      ))}
    </div>
  )
}
