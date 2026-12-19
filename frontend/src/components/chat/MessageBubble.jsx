import { Check, CheckCheck } from 'lucide-react'

const time = (iso) => new Date(iso).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

export default function MessageBubble({ msg, mine }) {
  return (
    <div className={`bubble-row ${mine ? 'mine' : ''}`}>
      <div className={`bubble ${mine ? 'mine' : ''}`}>
        <p>{msg.text}</p>
        <small>
          {time(msg.at)}
          {mine && (msg.readAt ? <span className="tick read" title="Okundu"><CheckCheck size={14} /></span> : <span className="tick" title="Gönderildi"><Check size={14} /></span>)}
        </small>
      </div>
    </div>
  )
}
