// Veli ↔ öğretmen sohbet paneli (her iki rol için ortak). Mesajlar localStorage'da kalıcı; sekmeler arası anlık.
import { MessageSquare, Send } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { messageService } from '../../services/messageService.js'
import ConversationList from './ConversationList.jsx'
import MessageBubble from './MessageBubble.jsx'

const TEMPLATES = {
  parent: ['Ödev ve çalışma planı hakkında konuşmak istiyorum.', 'Bugünkü duygu/motivasyon gözlemim: ', 'Kısa bir görüşme talep ediyorum.'],
  teacher: ['Çocuğunuzun derse katılımı hakkında bilgi vermek isterim.', 'Çalışma planı için birkaç önerim var.', 'Kısa bir görüşme yapabilir miyiz?'],
}

export default function ChatPanel({ account, initialDraft = '' }) {
  const [tick, setTick] = useState(0)
  const [activeId, setActiveId] = useState(null)
  const [draft, setDraft] = useState(initialDraft)
  const endRef = useRef(null)

  useEffect(() => messageService.subscribe(() => setTick((t) => t + 1)), [])
  const conversations = useMemo(() => { void tick; return messageService.conversationsFor(account) }, [account, tick])
  const current = conversations.find((c) => c.id === activeId) ?? conversations[0] ?? null
  const msgs = useMemo(() => { void tick; return current ? messageService.messages(current.id) : [] }, [current, tick])

  // Açık konuşmadaki karşı taraf mesajları okundu olur
  useEffect(() => { if (current && current.unread > 0) messageService.markRead(current.id, account.role) }, [current, account.role, tick])
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }) }, [msgs.length, current?.id])

  function send(e) {
    e?.preventDefault()
    if (!current || !draft.trim()) return
    messageService.send(current.id, account, draft)
    setDraft('')
  }

  if (!conversations.length)
    return <section className="card empty-chat"><MessageSquare size={30} /><h3>Henüz konuşma yok</h3><p className="muted">Bağlı bir öğrenci ve öğretmen olduğunda konuşmalar burada görünür.</p></section>

  return (
    <section className="chat-grid" aria-label="Mesajlaşma">
      <ConversationList conversations={conversations} activeId={current.id} onSelect={setActiveId} />
      <div className="thread card">
        <header className="thread-head">
          <strong>{current.title}</strong>
          <small className="muted">{current.subtitle}</small>
        </header>
        <div className="thread-body" aria-live="polite">
          {msgs.length === 0 && <p className="muted empty-thread">Henüz mesaj yok. Aşağıdaki hızlı şablonlardan biriyle başlayabilirsin.</p>}
          {msgs.map((m) => <MessageBubble key={m.id} msg={m} mine={m.from.role === account.role} />)}
          <div ref={endRef} />
        </div>
        <div className="templates">
          {TEMPLATES[account.role].map((t) => <button key={t} type="button" className="chip" onClick={() => setDraft((d) => (d ? `${d} ${t}` : t))}>{t.replace(/:\s*$/, '')}</button>)}
        </div>
        <form className="thread-form" onSubmit={send}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Mesajını yaz…" aria-label="Mesaj" />
          <button className="primary" disabled={!draft.trim()}><Send size={15} /> Gönder</button>
        </form>
      </div>
    </section>
  )
}
