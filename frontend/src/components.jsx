// Ekranlar arası paylaşılan küçük görsel bileşenler (dark-first).
import { AlertTriangle, RefreshCw, Sparkles } from 'lucide-react'

const RISK = {
  green: { label: 'İyi gidiyor', dot: 'dot-green' },
  yellow: { label: 'Dikkat', dot: 'dot-yellow' },
  red: { label: 'Zorlanıyor', dot: 'dot-red' },
}

/** DROPOUT_RISK_UPDATED payload'ını gösterir. Arayüz riski hesaplamaz, yalnızca gösterir. */
export function RiskBadge({ risk }) {
  if (!risk) return <span className="pill muted">Risk: veri bekleniyor</span>
  const r = RISK[risk.level] ?? RISK.green
  return (
    <span className={`pill risk-${risk.level}`} title={`Risk ${risk.risk}`} aria-live="polite">
      <span className={`dot ${r.dot}`} aria-hidden="true" />
      {r.label} <small className="mono">({Number(risk.risk).toFixed(2)})</small>
    </span>
  )
}

const DURUM = {
  ornek: ['Örnek', 'durum-ornek'],
  taslak_llm: ['YZ taslağı', 'durum-taslak'],
  resmi: ['Resmi', 'durum-resmi'],
}

export function DurumBadge({ durum }) {
  const [label, cls] = DURUM[durum] ?? [durum, '']
  return <span className={`pill ${cls}`}>{label}</span>
}

export function LlmBadge({ content }) {
  if (!content) return null
  if (content.durum === 'yedek')
    return (
      <div className="banner warn">
        <AlertTriangle size={17} />
        Basit özet: içerik şu an üretilemedi, kazanım metninden hazırlandı.
      </div>
    )
  if (content.uretim === 'llm' && content.dogrulandi === false)
    return (
      <div className="banner warn">
        <Sparkles size={17} />
        Yapay zekâ taslağı, öğretmen onayı bekliyor
      </div>
    )
  return null
}

export function ErrorBox({ error, onRetry }) {
  if (!error) return null
  return (
    <div className="banner error">
      <AlertTriangle size={18} />
      <span>Bir sorun oldu: {String(error.message ?? error)}</span>
      {onRetry && (
        <button className="ghost" onClick={onRetry} style={{ marginLeft: 'auto' }}>
          <RefreshCw size={14} /> Tekrar dene
        </button>
      )}
    </div>
  )
}


/** Soru metni: başta bir veri bloğu varsa (satırlar + boş satır) tablo ya da kutu olarak gösterir. */
export function QuestionText({ text, className = 'soru' }) {
  const [head, ...rest] = String(text ?? '').split(/\n\s*\n/)
  const lines = head.split('\n').map((l) => l.trim()).filter(Boolean)
  const hasBlock = rest.length > 0 && lines.length >= 2
  const body = hasBlock ? rest.join('\n\n') : text
  let block = null
  if (hasBlock && lines.every((l) => l.includes('|'))) {
    const rows = lines.map((l) => l.split('|').map((c) => c.trim()))
    block = (
      <div className="qdata-wrap">
        <table className="qdata"><tbody>
          {rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}
        </tbody></table>
      </div>
    )
  } else if (hasBlock) {
    block = <pre className="qdata-pre">{lines.join('\n')}</pre>
  }
  return <>{block}<p className={className} style={{ whiteSpace: 'pre-line' }}>{body}</p></>
}
