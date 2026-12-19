// Ekranlar arası paylaşılan arayüz parçaları (Tailwind). Arayüz karar vermez; yalnızca gösterir.
import { AlertTriangle, Bot, LoaderCircle, RotateCcw } from 'lucide-react'
import { cx, subjectStyle } from './utils.js'


/* ------------------------------------------------------------------ temel parçalar */
export function Button({ variant = 'primary', size = 'md', className, children, ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold transition-all active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 ring-slate-300'
  const sizes = { sm: 'h-9 rounded-lg px-3 text-sm', md: 'h-11 rounded-xl px-5', lg: 'h-14 rounded-2xl px-7 text-lg' }
  const variants = {
    primary: 'bg-accent text-white shadow-sm hover:brightness-110',
    secondary: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
    ghost: 'text-slate-600 hover:bg-slate-100',
    dark: 'bg-slate-900 text-white hover:bg-slate-800',
  }
  return <button className={cx(base, sizes[size], variants[variant], className)} {...props}>{children}</button>
}

export function Card({ className, children, ...props }) {
  return <div className={cx('rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,.04)]', className)} {...props}>{children}</div>
}

export function Badge({ tone = 'slate', className, children }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700', accent: 'bg-accent-soft text-accent-ink', amber: 'bg-amber-100 text-amber-800',
    green: 'bg-emerald-100 text-emerald-800', red: 'bg-rose-100 text-rose-800', violet: 'bg-violet-100 text-violet-800',
  }
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', tones[tone], className)}>{children}</span>
}

export function Progress({ value, className }) {
  const pct = Math.max(0, Math.min(100, Math.round((value ?? 0) * 100)))
  return (
    <div className={cx('h-2 w-full overflow-hidden rounded-full bg-slate-200/70', className)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${pct}%` }} />
    </div>
  )
}

/** Hâkimiyet halkası (Khan Academy'deki beceri seviyesi gibi). */
export function Ring({ value = 0, size = 44, stroke = 5, children }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="fill-none stroke-slate-200" />
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} strokeLinecap="round"
          className="fill-none transition-[stroke-dashoffset] duration-700" style={{ stroke: 'var(--accent)' }}
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))} />
      </svg>
      <span className="absolute inset-0 grid place-items-center">{children}</span>
    </span>
  )
}

export function Spinner({ label }) {
  return (
    <div className="flex flex-col items-center gap-3 py-14 text-slate-500">
      <LoaderCircle className="size-8 animate-spin text-accent" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  )
}

export function ErrorBox({ error, onRetry }) {
  if (!error) return null
  return (
    <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-900">
      <AlertTriangle className="size-5 shrink-0" />
      <span className="flex-1 text-sm">Bir sorun oldu: {String(error.message ?? error)}</span>
      {onRetry && <Button size="sm" variant="secondary" onClick={onRetry}><RotateCcw className="size-4" />Tekrar dene</Button>}
    </div>
  )
}

/* ------------------------------------------------------------------ alan parçaları */
const DURUM = { ornek: ['Örnek içerik', 'violet'], taslak_llm: ['YZ taslağı', 'amber'], resmi: ['Resmi', 'green'] }
export function DurumBadge({ durum }) {
  const [label, tone] = DURUM[durum] ?? [durum, 'slate']
  return <Badge tone={tone}>{label}</Badge>
}

/** İçeriğin kaynağını dürüstçe gösterir (YZ taslağı / yedek). */
export function LlmBadge({ content }) {
  if (!content) return null
  if (content.durum === 'yedek')
    return <Badge tone="amber"><AlertTriangle className="size-3.5" />Kısa özet · sorular hazırlanıyor</Badge>
  if (content.uretim === 'llm' && content.dogrulandi === false)
    return <Badge tone="amber"><Bot className="size-3.5" />Yapay zekâ taslağı · öğretmen onayı bekliyor</Badge>
  if (content.dogrulandi) return <Badge tone="green">Öğretmen onaylı</Badge>
  return null
}

const RISK = { green: ['İyi gidiyor', 'green'], yellow: ['Dikkat', 'amber'], red: ['Zorlanıyor', 'red'] }
export function RiskBadge({ risk }) {
  if (!risk) return null
  const [label, tone] = RISK[risk.level] ?? RISK.green
  return <Badge tone={tone}>{label} · {Number(risk.risk).toFixed(2)}</Badge>
}

export function SubjectIcon({ dersId, size = 'md' }) {
  const { Icon, gradient } = subjectStyle(dersId)
  const box = size === 'lg' ? 'size-14 rounded-2xl' : size === 'sm' ? 'size-8 rounded-lg' : 'size-11 rounded-xl'
  const icon = size === 'lg' ? 'size-7' : size === 'sm' ? 'size-4' : 'size-5'
  return (
    <span className={cx('grid shrink-0 place-items-center bg-gradient-to-br text-white shadow-sm', box, gradient)}>
      <Icon className={icon} strokeWidth={2.2} />
    </span>
  )
}

/** Soru metni: başta bir veri bloğu varsa (satırlar + boş satır) onu tablo ya da kutu olarak gösterir.
 *  "A | B | C" satırları gerçek tabloya, diğer veri satırları (→, :) gri kutuya dönüşür. */
export function QuestionText({ text, className }) {
  const [head, ...rest] = String(text ?? '').split(/\n\s*\n/)
  const lines = head.split('\n').map((l) => l.trim()).filter(Boolean)
  const hasBlock = rest.length > 0 && lines.length >= 2
  const body = hasBlock ? rest.join('\n\n') : text
  let block = null
  if (hasBlock && lines.every((l) => l.includes('|'))) {
    const rows = lines.map((l) => l.split('|').map((c) => c.trim()))
    const headerRow = rows.length >= 3 && !/\d/.test(lines[0])
    block = (
      <div className="mb-4 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-[15px]">
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className={i === 0 && headerRow ? 'bg-slate-100 font-bold text-slate-700' : 'border-t border-slate-100'}>
                {r.map((c, j) => <td key={j} className="px-4 py-2.5">{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  } else if (hasBlock) {
    block = <div className="mb-4 whitespace-pre-line rounded-xl bg-slate-50 px-4 py-3 font-mono text-[15px] text-slate-700">{lines.join('\n')}</div>
  }
  return (
    <div className={className}>
      {block}
      <p className="kademe-text whitespace-pre-line text-xl font-semibold leading-relaxed text-slate-900">{body}</p>
    </div>
  )
}
