// Sohbet ve öz-rapor. CHAT_MESSAGE_SENT gönderir; EMOTION_DETECTED.ask_self_report true ise tek tık duygu sorusu (S1).
import { MessageCircle, Send } from 'lucide-react'
import { useState } from 'react'
import { postEvent } from '../api.js'
import { Card } from '../components.jsx'
import { cx } from '../utils.js'

const SELF = [['😟', 'kaygı', 'Endişeli'], ['😐', 'kafa_karışıklığı', 'Kafam karışık'], ['🙂', 'motivasyonlu', 'İyiyim'], ['😴', 'bıkkınlık', 'Sıkıldım']]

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
    setMsgs((m) => [...m, { from: 'me', text: emoji }, { from: 'sys', text: 'Paylaştığın için teşekkürler 💙 Buna göre ilerleyeceğiz.' }])
    try { onDerived(await postEvent('SELF_REPORT_SUBMITTED', { label })) } catch (err) { console.warn(err) }
  }

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
        <MessageCircle className="size-4 text-accent" />
        <h3 className="font-bold text-slate-900">{kademe === 'ilkokul' ? 'Bana yaz' : 'Mentorun'}</h3>
      </div>
      <div className="flex min-h-40 max-h-80 flex-col gap-2 overflow-y-auto p-4" aria-live="polite">
        {msgs.length === 0 && <p className="text-sm text-slate-500">Takıldığın ya da hissettiğin bir şey olursa buraya yazabilirsin. Kimse not vermiyor.</p>}
        {msgs.map((m, i) => (
          <div key={i} className={cx('max-w-[85%] rounded-2xl px-3 py-2 text-sm animate-rise',
            m.from === 'me' ? 'self-end rounded-br-md bg-accent text-white' : 'self-start rounded-bl-md bg-slate-100 text-slate-700')}>{m.text}</div>
        ))}
      </div>
      {askSelf && (
        <div className="animate-pop border-t border-slate-100 bg-violet-50 p-4">
          <p className="text-sm font-bold text-violet-900">Şu an nasıl hissediyorsun?</p>
          <p className="text-xs text-violet-700">Yapay zekâ tahmin edebilir ama senin söylediğin daha önemli.</p>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {SELF.map(([emoji, label, ad]) => (
              <button key={label} onClick={() => report(label, emoji)} title={ad} aria-label={ad}
                className="flex flex-col items-center gap-1 rounded-xl bg-white p-2 transition hover:-translate-y-0.5 hover:shadow">
                <span className="text-2xl">{emoji}</span><span className="text-[10px] font-semibold text-slate-600">{ad}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {mismatch && <p className="px-4 pb-2 text-xs text-slate-500">Senin söylediğin dikkate alındı ({mismatch.reported}).</p>}
      <form onSubmit={send} className="flex gap-2 border-t border-slate-100 p-3">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Mesajını yaz…" aria-label="Mesaj"
          className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-accent focus:ring-4 ring-slate-200" />
        <button disabled={busy || !text.trim()} aria-label="Gönder"
          className="grid size-10 place-items-center rounded-xl bg-accent text-white transition hover:brightness-110 disabled:opacity-40"><Send className="size-4" /></button>
      </form>
    </Card>
  )
}
