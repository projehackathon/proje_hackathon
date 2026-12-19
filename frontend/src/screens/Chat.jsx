// Sohbet ve öz-rapor. CHAT_MESSAGE_SENT gönderir; EMOTION_DETECTED.ask_self_report true ise tek tık duygu sorusu.
import { useState } from 'react'
import { postEvent } from '../api.js'

const SELF = [
  ['😟', 'kaygı', 'Endişeli'],
  ['😐', 'kafa_karışıklığı', 'Kafam karışık'],
  ['🙂', 'motivasyonlu', 'İyiyim'],
  ['😴', 'bıkkınlık', 'Sıkıldım'],
]

export default function Chat({ onDerived, askSelf, onSelfDone, mismatch, kademe }) {
  const [text, setText] = useState('')
  const [msgs, setMsgs] = useState([])
  const [busy, setBusy] = useState(false)

  async function send(e) {
    e?.preventDefault()
    const t = text.trim()
    if (!t || busy) return
    setText('')
    setBusy(true)
    setMsgs((m) => [...m, { from: 'me', text: t }])
    try {
      onDerived(await postEvent('CHAT_MESSAGE_SENT', { text: t, message_id: `m${Date.now()}` }))
    } catch (err) {
      setMsgs((m) => [...m, { from: 'sys', text: `Mesaj gönderilemedi (${err.message})` }])
    } finally {
      setBusy(false)
    }
  }

  async function report(label, emoji) {
    onSelfDone()
    setMsgs((m) => [...m, { from: 'me', text: emoji }, { from: 'sys', text: 'Paylaştığın için teşekkürler 💙' }])
    try {
      onDerived(await postEvent('SELF_REPORT_SUBMITTED', { label }))
    } catch (err) {
      console.warn(err)
    }
  }

  return (
    <div className="card chat">
      <h3>💬 {kademe === 'ilkokul' ? 'Bana yaz' : 'Sohbet'}</h3>
      <div className="chat-log" aria-live="polite">
        {msgs.length === 0 && <p className="muted small">Takıldığın ya da hissettiğin bir şey olursa buraya yazabilirsin.</p>}
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.from}`}>{m.text}</div>
        ))}
      </div>
      {askSelf && (
        <div className="self-report">
          <p><b>Şu an nasıl hissediyorsun?</b></p>
          <div className="emoji-row">
            {SELF.map(([emoji, label, ad]) => (
              <button key={label} onClick={() => report(label, emoji)} title={ad} aria-label={ad}>
                <span className="emoji">{emoji}</span>
                <small>{ad}</small>
              </button>
            ))}
          </div>
        </div>
      )}
      {mismatch && <p className="muted small">Not: senin söylediğin dikkate alındı ({mismatch.reported}).</p>}
      <form onSubmit={send} className="chat-form">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Mesajını yaz…" aria-label="Mesaj" />
        <button className="primary" disabled={busy || !text.trim()}>Gönder</button>
      </form>
    </div>
  )
}
