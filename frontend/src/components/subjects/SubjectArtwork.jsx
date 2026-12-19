// Ders kartları için kompakt (84px) editoryal / ders kitabı kenar çizimi tadında vektörel başlık görselleri.
// İleride public/subjects/<ders-slug>.webp eklendiğinde coverImage prop'u üzerinden otomatik gösterilir.
import { useState } from 'react'
import { getSubjectTheme } from '../../theme/subjects.js'

const INK = '#1C1917'
const MUTED = '#57534E'
const LINE = '#A8A29E'

const normalizeKey = (raw = '') =>
  raw
    .toLocaleLowerCase('tr')
    .replaceAll('ç', 'c')
    .replaceAll('ğ', 'g')
    .replaceAll('ı', 'i')
    .replaceAll('ö', 'o')
    .replaceAll('ş', 's')
    .replaceAll('ü', 'u')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')

function resolveMotif(dersId = '', dersName = '') {
  const key = normalizeKey(dersId || dersName)
  if (key.includes('biyoloji') || key.includes('fen')) return key.includes('fen') ? 'leaf_helix' : 'leaf'
  if (key.includes('kimya')) return 'flask'
  if (key.includes('fizik')) return 'pendulum'
  if (key.includes('matematik') || key.includes('geometri')) return 'math'
  if (key.includes('cografya')) return 'topo'
  if (key.includes('tarih') || key.includes('inkilap')) return 'history'
  if (key.includes('turkce') || key.includes('edebiyat')) return 'book_pen'
  if (key.includes('beden')) return 'sport'
  if (key.includes('din')) return 'star8'
  if (key.includes('felsefe') || key.includes('insan_haklari') || key.includes('rehberlik')) return 'balance'
  if (key.includes('ingilizce')) return 'language'
  if (key.includes('gorsel') || key.includes('sanat')) return 'art'
  if (key.includes('muzik')) return 'music'
  if (key.includes('bilisim') || key.includes('teknoloji')) return 'code'
  if (key.includes('sosyal')) return 'compass'
  if (key.includes('hayat') || key.includes('saglik') || key.includes('trafik')) return 'sprout'
  return 'default'
}

function Motif({ kind, accent }) {
  switch (kind) {
    case 'leaf':
      return (
        <g transform="translate(104 4)">
          <path d="M18 64 C18 24 54 12 88 14 C86 50 58 72 18 64 Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M18 64 Q52 40 84 18" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <line x1="40" y1="49" x2="36" y2="32" stroke={accent} strokeWidth="1.4" />
          <line x1="56" y1="38" x2="54" y2="22" stroke={accent} strokeWidth="1.4" />
          <line x1="56" y1="38" x2="72" y2="41" stroke={accent} strokeWidth="1.4" />
          <circle cx="106" cy="24" r="9" fill="#FFFFFF" stroke={accent} strokeWidth="1.6" />
          <circle cx="106" cy="24" r="3" fill={accent} fillOpacity="0.45" />
        </g>
      )

    case 'leaf_helix':
      return (
        <g transform="translate(88 4)">
          <path d="M14 58 C14 26 42 16 68 18 C66 46 46 64 14 58 Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M14 58 Q40 38 64 22" fill="none" stroke={accent} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M84 26 Q104 8 124 26 T164 26" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <path d="M84 52 Q104 70 124 52 T164 52" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
          <line x1="96" y1="22" x2="96" y2="56" stroke={LINE} strokeWidth="1.3" />
          <line x1="112" y1="18" x2="112" y2="60" stroke={accent} strokeWidth="1.4" />
          <line x1="138" y1="22" x2="138" y2="56" stroke={LINE} strokeWidth="1.3" />
        </g>
      )

    case 'flask':
      return (
        <g transform="translate(96 4)">
          <path d="M40 16 V30 L22 60 Q20 65 26 65 H70 Q76 65 74 60 L56 30 V16 Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          <line x1="36" y1="16" x2="60" y2="16" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M30 48 H66 L72 60 Q73 63 69 63 H27 Q23 63 24 60 Z" fill={accent} fillOpacity="0.26" />
          <circle cx="42" cy="56" r="2.2" fill="#FFFFFF" />
          <circle cx="54" cy="54" r="1.8" fill="#FFFFFF" />
          <circle cx="48" cy="24" r="2.2" fill={accent} />
          <circle cx="54" cy="9" r="3" fill={accent} fillOpacity="0.55" />
          {/* Molekül bağı */}
          <g transform="translate(106 38)">
            <line x1="0" y1="0" x2="22" y2="-12" stroke={MUTED} strokeWidth="1.6" />
            <line x1="0" y1="0" x2="22" y2="14" stroke={MUTED} strokeWidth="1.6" />
            <circle cx="0" cy="0" r="6" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.7" />
            <circle cx="22" cy="-12" r="4.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
            <circle cx="22" cy="14" r="4.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
          </g>
        </g>
      )

    case 'pendulum':
      return (
        <g transform="translate(76 6)">
          <line x1="16" y1="12" x2="80" y2="12" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="48" y1="12" x2="32" y2="52" stroke={LINE} strokeWidth="1.4" strokeDasharray="3 3" />
          <line x1="48" y1="12" x2="64" y2="50" stroke={INK} strokeWidth="1.8" />
          <circle cx="32" cy="56" r="7" fill="#FFFFFF" stroke={LINE} strokeWidth="1.6" />
          <circle cx="64" cy="54" r="8" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="2" />
          {/* Dalga eğrisi */}
          <path d="M98 38 Q116 14 134 38 T170 38" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="94" y1="38" x2="174" y2="38" stroke={LINE} strokeWidth="1.2" strokeDasharray="3 3" />
        </g>
      )

    case 'math':
      return (
        <g transform="translate(74 6)">
          {/* Koordinat ekseni ve parabol */}
          <line x1="12" y1="54" x2="96" y2="54" stroke={INK} strokeWidth="1.6" />
          <line x1="54" y1="10" x2="54" y2="66" stroke={INK} strokeWidth="1.6" />
          <path d="M22 14 Q54 78 86 14" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="54" cy="46" r="3" fill={accent} />
          {/* Dik üçgen ve açı yayı */}
          <polygon points="118,58 172,58 172,18" fill="#FFFFFF" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M136 58 A18 18 0 0 0 132 48" fill="none" stroke={accent} strokeWidth="1.8" />
          <rect x="163" y="49" width="9" height="9" fill="none" stroke={MUTED} strokeWidth="1.2" />
        </g>
      )

    case 'topo':
      return (
        <g transform="translate(78 6)">
          {/* Eşyükselti eğrileri */}
          <ellipse cx="62" cy="38" rx="48" ry="26" fill="#FFFFFF" stroke={accent} strokeWidth="1.5" opacity="0.6" />
          <ellipse cx="60" cy="38" rx="34" ry="18" fill={accent} fillOpacity="0.1" stroke={accent} strokeWidth="1.6" />
          <ellipse cx="58" cy="38" rx="18" ry="9" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
          {/* Küçük pusula gülü */}
          <g transform="translate(148 38)">
            <circle r="20" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
            <polygon points="0,-15 4,0 0,-3 -4,0" fill={accent} />
            <polygon points="0,15 4,0 0,3 -4,0" fill={MUTED} opacity="0.6" />
            <circle r="2.2" fill={INK} />
          </g>
        </g>
      )

    case 'history':
      return (
        <g transform="translate(88 6)">
          {/* Klasik alınlık + sütunlar */}
          <polygon points="14,26 56,10 98,26" fill="#FFFFFF" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="20" y="26" width="72" height="5" fill={accent} fillOpacity="0.25" stroke={INK} strokeWidth="1.4" />
          {[28, 52, 76].map((x) => (
            <rect key={x} x={x} y="31" width="8" height="27" fill="#FFFFFF" stroke={INK} strokeWidth="1.5" />
          ))}
          <rect x="14" y="58" width="84" height="6" rx="2" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
          {/* İnce zaman çizgisi */}
          <line x1="112" y1="42" x2="164" y2="42" stroke={accent} strokeWidth="1.8" />
          <circle cx="122" cy="42" r="3.5" fill={accent} />
          <circle cx="140" cy="42" r="3.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
          <circle cx="158" cy="42" r="3.5" fill={accent} />
        </g>
      )

    case 'book_pen':
      return (
        <g transform="translate(88 8)">
          {/* Açık kitap sayfaları */}
          <path d="M12 18 Q36 12 58 22 Q80 12 104 18 V56 Q80 50 58 60 Q36 50 12 56 Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          <line x1="58" y1="22" x2="58" y2="60" stroke={accent} strokeWidth="1.8" />
          <line x1="22" y1="30" x2="48" y2="30" stroke={LINE} strokeWidth="1.4" />
          <line x1="22" y1="39" x2="46" y2="39" stroke={LINE} strokeWidth="1.4" />
          <line x1="68" y1="30" x2="94" y2="30" stroke={LINE} strokeWidth="1.4" />
          <line x1="68" y1="39" x2="90" y2="39" stroke={LINE} strokeWidth="1.4" />
          {/* Dolma kalem ucu */}
          <g transform="translate(132 34) rotate(-25)">
            <polygon points="0,-20 9,4 0,14 -9,4" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.8" strokeLinejoin="round" />
            <line x1="0" y1="-20" x2="0" y2="-2" stroke={INK} strokeWidth="1.5" />
            <circle cx="0" cy="-2" r="2" fill={INK} />
          </g>
        </g>
      )

    case 'sport':
      return (
        <g transform="translate(88 6)">
          {/* Kronometre */}
          <line x1="48" y1="10" x2="62" y2="10" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="55" y1="10" x2="55" y2="17" stroke={INK} strokeWidth="2" />
          <circle cx="55" cy="40" r="23" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          <line x1="55" y1="40" x2="66" y2="27" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="55" cy="40" r="2.8" fill={INK} />
          {/* Hareket yayı / saha çizgisi */}
          <path d="M96 54 Q122 14 156 30" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M96 60 H160" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="156" cy="30" r="5" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="1.8" />
        </g>
      )

    case 'star8':
      return (
        <g transform="translate(140 42)">
          <rect x="-21" y="-21" width="42" height="42" rx="2" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
          <rect x="-21" y="-21" width="42" height="42" rx="2" transform="rotate(45)" fill={accent} fillOpacity="0.16" stroke={INK} strokeWidth="1.8" />
          <circle r="8" fill="#FFFFFF" stroke={accent} strokeWidth="1.8" />
          <line x1="-58" y1="0" x2="-36" y2="0" stroke={LINE} strokeWidth="1.4" />
          <line x1="36" y1="0" x2="58" y2="0" stroke={LINE} strokeWidth="1.4" />
        </g>
      )

    case 'balance':
      return (
        <g transform="translate(140 12)">
          <line x1="0" y1="10" x2="0" y2="56" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <line x1="-22" y1="56" x2="22" y2="56" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="-44" y1="22" x2="44" y2="14" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M-44 22 L-54 42 H-34 Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M44 14 L34 34 H54 Z" fill={accent} fillOpacity="0.2" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="0" cy="18" r="3.5" fill={accent} />
        </g>
      )

    case 'language':
      return (
        <g transform="translate(86 8)">
          {/* İnce küre */}
          <circle cx="38" cy="36" r="24" fill="#FFFFFF" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="38" cy="36" rx="11" ry="24" fill="none" stroke={accent} strokeWidth="1.5" />
          <line x1="14" y1="36" x2="62" y2="36" stroke={LINE} strokeWidth="1.4" />
          {/* Konuşma balonları */}
          <rect x="82" y="14" width="54" height="24" rx="10" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.8" />
          <rect x="98" y="34" width="52" height="24" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="1.7" />
          <line x1="108" y1="46" x2="138" y2="46" stroke={LINE} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )

    case 'art':
      return (
        <g transform="translate(92 8)">
          <circle cx="44" cy="34" r="22" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="1.8" />
          <circle cx="72" cy="38" r="20" fill="#FFFFFF" stroke={INK} strokeWidth="1.7" />
          <circle cx="58" cy="22" r="14" fill="#EFECE8" stroke={MUTED} strokeWidth="1.5" />
          <path d="M106 54 Q124 22 148 16" fill="none" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="148" cy="16" r="4" fill={INK} />
        </g>
      )

    case 'music':
      return (
        <g transform="translate(82 10)">
          {[14, 26, 38, 50].map((y) => (
            <line key={y} x1="10" y1={y} x2="152" y2={y} stroke={LINE} strokeWidth="1.2" />
          ))}
          <path d="M16 32 Q36 8 56 32 T96 32" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="122" cy="44" rx="8" ry="6" transform="rotate(-15 122 44)" fill={accent} stroke={INK} strokeWidth="1.4" />
          <line x1="129" y1="42" x2="129" y2="12" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M129 12 Q142 16 140 26" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </g>
      )

    case 'code':
      return (
        <g transform="translate(86 10)">
          <rect x="12" y="8" width="92" height="54" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="1.8" />
          <line x1="12" y1="22" x2="104" y2="22" stroke={LINE} strokeWidth="1.4" />
          <text x="58" y="45" textAnchor="middle" fontSize="18" fontWeight="700" fill={accent} fontFamily="ui-monospace, monospace">{'</>'}</text>
          {/* Devre düğümleri */}
          <line x1="112" y1="34" x2="144" y2="20" stroke={MUTED} strokeWidth="1.6" />
          <line x1="112" y1="34" x2="144" y2="48" stroke={accent} strokeWidth="1.6" />
          <circle cx="146" cy="20" r="5" fill="#FFFFFF" stroke={INK} strokeWidth="1.6" />
          <circle cx="146" cy="48" r="5" fill={accent} fillOpacity="0.3" stroke={accent} strokeWidth="1.8" />
        </g>
      )

    case 'compass':
      return (
        <g transform="translate(140 42)">
          <circle r="27" fill="#FFFFFF" stroke={INK} strokeWidth="1.9" />
          <circle r="21" fill="none" stroke={LINE} strokeWidth="1.2" strokeDasharray="3 3" />
          <polygon points="0,-18 6,0 0,-3 -6,0" fill={accent} />
          <polygon points="0,18 6,0 0,3 -6,0" fill={MUTED} opacity="0.55" />
          <circle r="2.6" fill={INK} />
        </g>
      )

    case 'sprout':
      return (
        <g transform="translate(140 44)">
          <line x1="-42" y1="20" x2="42" y2="20" stroke={LINE} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M0 20 V-6" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M0 6 C-24 6 -28 -14 -6 -16 C0 -10 0 -2 0 6 Z" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.8" />
          <path d="M0 -2 C24 -2 28 -22 6 -24 C0 -18 0 -10 0 -2 Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.8" />
        </g>
      )

    default:
      return (
        <g transform="translate(110 10)">
          <rect x="0" y="6" width="56" height="54" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="1.8" />
          <path d="M36 6 V32 L42 26 L48 32 V6" fill={accent} fillOpacity="0.32" stroke={accent} strokeWidth="1.6" />
          <line x1="12" y1="22" x2="28" y2="22" stroke={LINE} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="12" y1="34" x2="42" y2="34" stroke={LINE} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="12" y1="46" x2="36" y2="46" stroke={LINE} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )
  }
}

export default function SubjectArtwork({ dersId, dersName = '', coverImage = null, badges = null }) {
  const [imgFailed, setImgFailed] = useState(false)
  const theme = getSubjectTheme(dersId)
  const motif = resolveMotif(dersId, dersName)
  const src = !imgFailed && coverImage ? coverImage : null

  return (
    <div
      className="subject-artwork"
      style={{ background: theme.soft }}
    >
      {src ? (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="subject-artwork-media"
          onError={() => setImgFailed(true)}
          loading="lazy"
        />
      ) : (
        <svg
          className="subject-artwork-media"
          viewBox="0 0 280 84"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <Motif kind={motif} accent={theme.accent} />
        </svg>
      )}
      {badges && <div className="subject-artwork-badges">{badges}</div>}
    </div>
  )
}
