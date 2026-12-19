// Küçük, ekranlar arası paylaşılan görsel parçalar.

const RISK = {
  green: { label: 'İyi gidiyor', dot: 'dot-green' },
  yellow: { label: 'Dikkat', dot: 'dot-yellow' },
  red: { label: 'Zorlanıyor', dot: 'dot-red' },
}

/** DROPOUT_RISK_UPDATED payload'ını gösterir. Arayüz riski hesaplamaz, yalnızca gösterir. */
export function RiskBadge({ risk }) {
  if (!risk) return <span className="pill muted">Risk: henüz veri yok</span>
  const r = RISK[risk.level] ?? RISK.green
  return (
    <span className={`pill risk-${risk.level}`} title={`Risk ${risk.risk}`} aria-live="polite">
      <span className={`dot ${r.dot}`} aria-hidden="true" />
      {r.label} <small>({Number(risk.risk).toFixed(2)})</small>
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
    return <div className="banner warn">Basit özet: içerik şu an üretilemedi, kazanım metninden hazırlandı.</div>
  if (content.uretim === 'llm' && content.dogrulandi === false)
    return <div className="banner warn">Yapay zekâ taslağı, öğretmen onayı bekliyor</div>
  return null
}

export function ErrorBox({ error, onRetry }) {
  if (!error) return null
  return (
    <div className="banner error">
      Bir sorun oldu: {String(error.message ?? error)} {onRetry && <button onClick={onRetry}>Tekrar dene</button>}
    </div>
  )
}
