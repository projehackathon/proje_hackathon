// Sohbet ve öz-rapor: CHAT_MESSAGE_SENT ve EMOTION_DETECTED.ask_self_report için tek tık duygu seçimi.
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageCircle, Send } from 'lucide-react'
import { STUDENT_ID, askCoach, postEvent } from '../api.js'

const SELF = [
  ['😟', 'kaygı', 'Endişeli'],
  ['😐', 'kafa_karışıklığı', 'Kafam karışık'],
  ['🙂', 'motivasyonlu', 'İyiyim'],
  ['😴', 'bıkkınlık', 'Sıkıldım'],
]

const QUICK_PROMPTS = ['Günlük hayat örneği ver', 'Daha basit anlat']

export default function Chat({ onDerived, askSelf, onSelfDone, mismatch, kademe, context = {} }) {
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
      onDerived(await postEvent('CHAT_MESSAGE_SENT', { text: t, message_id: `m${Date.now()}`, node_id: context.node_id }))
    } catch (err) {
      setMsgs((m) => [...m, { from: 'sys', text: `Mesaj gönderilemedi (${err.message})` }])
    }
    try {
      const { reply } = await askCoach({ message: t, student_id: STUDENT_ID, ...context })
      setMsgs((m) => [...m, { from: 'sys', text: reply }])
    } catch {
      setMsgs((m) => [...m, { from: 'sys', text: 'Koç şu an yanıt veremiyor, biraz sonra tekrar dene.' }])
    } finally {
      setBusy(false)
    }
  }

  async function report(label, emoji) {
    onSelfDone()
    setMsgs((m) => [...m, { from: 'me', text: emoji }, { from: 'sys', text: 'Paylaştığın için teşekkürler.' }])
    try {
      onDerived(await postEvent('SELF_REPORT_SUBMITTED', { label }))
    } catch (err) {
      console.warn(err)
    }
  }

  const hasText = text.trim().length > 0

  return (
    <div className="card chat">
      <div className="chat-head">
        <MessageCircle size={17} color="var(--subject-accent, #1C1917)" />
        <h3>{kademe === 'ilkokul' ? 'Bana Yaz' : 'Öğrenme Koçu'}</h3>
      </div>
      <div className={`chat-log ${msgs.length === 0 ? 'empty' : ''}`} aria-live="polite">
        {msgs.length === 0 && (
          <div className="chat-empty">
            <p className="chat-empty-text">
              Takıldığın bir yer veya merak ettiğin bir soru varsa hemen yazabilirsin.
            </p>
            <div className="chat-quick-chips">
              {QUICK_PROMPTS.map((q) => (
                <button key={q} type="button" className="chat-chip" onClick={() => setText(q)}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <motion.div
            key={i}
            className={`msg ${m.from}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
          >
            {m.text}
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {askSelf && (
          <motion.div
            className="self-report"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
          >
            <p><b>Şu an nasıl hissediyorsun?</b></p>
            <div className="emoji-row">
              {SELF.map(([emoji, label, ad]) => (
                <button key={label} onClick={() => report(label, emoji)} title={ad} aria-label={ad}>
                  <span className="emoji">{emoji}</span>
                  <small>{ad}</small>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {mismatch && <p className="muted small" style={{ margin: 0 }}>Not: senin belirttiğin duygu dikkate alındı ({mismatch.reported}).</p>}

      <form onSubmit={send} className="chat-form">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Mesajını yaz…" aria-label="Mesaj" />
        <button
          type="submit"
          className={`chat-send-btn ${hasText ? 'ready' : ''}`}
          disabled={busy || !hasText}
          aria-label="Gönder"
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  )
}
