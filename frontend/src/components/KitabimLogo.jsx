// Kitabım marka logosu: açık kitap + erlenmeyer balonu + atom yörüngeleri.
export default function KitabimLogo({ size = 36, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={className}
      style={{ display: 'block', flexShrink: 0 }}
    >
      {/* Dış kitap kapağı (petrol yeşili) */}
      <path
        d="M16 49 L16 89 Q38 85 60 95 Q82 85 104 89 L104 49"
        fill="none"
        stroke="#166F6B"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="95" r="4.5" fill="#166F6B" />

      {/* Orta sayfa katmanı (kiremit) */}
      <path
        d="M23 41 L23 82 Q42 78 60 92 Q78 78 97 82 L97 41"
        fill="none"
        stroke="#B44B27"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M23 41 Q34 40 42 44" fill="none" stroke="#B44B27" strokeWidth="4" strokeLinecap="round" />
      <path d="M97 41 Q86 40 78 44" fill="none" stroke="#B44B27" strokeWidth="4" strokeLinecap="round" />

      {/* İç sayfa katmanı (hardal/toprak) */}
      <path
        d="M30 35 L30 75 Q46 73 60 89 Q74 73 90 75 L90 35"
        fill="none"
        stroke="#CD8531"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M30 35 Q39 35 45 38" fill="none" stroke="#CD8531" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M90 35 Q81 35 75 38" fill="none" stroke="#CD8531" strokeWidth="3.2" strokeLinecap="round" />

      {/* Atom yörüngeleri */}
      <g transform="translate(60 47)">
        <ellipse rx="31" ry="12" transform="rotate(-30)" fill="none" stroke="#166F6B" strokeWidth="2.6" />
        <ellipse rx="31" ry="12" transform="rotate(30)" fill="none" stroke="#166F6B" strokeWidth="2.6" />
        <circle cx="-24" cy="-12" r="3" fill="#166F6B" />
        <circle cx="24" cy="-12" r="3" fill="#166F6B" />
      </g>

      {/* Erlenmeyer balonu */}
      <path
        d="M54 31 L54 47 L39 72 Q36 78 42 80 L78 80 Q84 78 81 72 L66 47 L66 31 Z"
        fill="#FFFFFF"
        stroke="#166F6B"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <line x1="50" y1="31" x2="70" y2="31" stroke="#166F6B" strokeWidth="4" strokeLinecap="round" />

      {/* Sıvı ve kabarcıklar */}
      <path d="M46 64 Q53 60 60 64 Q67 68 74 63 L78 73 Q79 76 75 76 L45 76 Q41 76 42 73 Z" fill="#CD8531" />
      <circle cx="53" cy="71" r="2.2" fill="#FFFFFF" />
      <circle cx="63" cy="70" r="1.7" fill="#FFFFFF" />
      <circle cx="68" cy="73" r="1.4" fill="#FFFFFF" />
      <circle cx="58" cy="57" r="2" fill="#CD8531" />

      {/* Üst kıvılcımlar */}
      <circle cx="54" cy="19" r="4" fill="#CD8531" />
      <circle cx="63" cy="24" r="2.1" fill="#B44B27" />
      <path d="M70 8 L72 13 L77 15 L72 17 L70 22 L68 17 L63 15 L68 13 Z" fill="#CD8531" />
    </svg>
  )
}
