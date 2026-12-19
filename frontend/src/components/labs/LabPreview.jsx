// Merkezi, statik sanal laboratuvar önizleme bileşeni.
// 1) thumbnail / hazır görsel varsa onu gösterir, hata olursa özel vektörel SVG diyagrama düşer.
// 2) Sıfır requestAnimationFrame / Canvas döngüsü — 60 FPS simülasyonları yalnızca deney açıldığında çalışır.
import { useState } from 'react'
import { getLabCategoryTheme } from '../../theme/subjects.js'

const INK = '#1C1917'
const MUTED = '#57534E'
const LINE = '#A8A29E'

function Diagram({ labId, accent }) {
  switch (labId) {
    case 'lab_kimya':
    case 'lab_kimya_serbest':
      return (
        <g>
          {/* Beher ve su seviyesi */}
          <path d="M108 62 V154 Q108 164 118 164 H202 Q212 164 212 154 V62" fill="#FFFFFF" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M111 108 Q134 102 160 108 Q186 114 209 108 V153 Q209 161 201 161 H119 Q111 161 111 153 Z" fill={accent} fillOpacity="0.18" />
          <path d="M111 108 Q134 102 160 108 Q186 114 209 108" fill="none" stroke={accent} strokeWidth="2" />
          {/* Metal parçası */}
          <rect x="148" y="99" width="24" height="14" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
          {/* H2 kabarcıkları */}
          <circle cx="138" cy="128" r="4" fill="#FFFFFF" stroke={accent} strokeWidth="1.6" />
          <circle cx="176" cy="136" r="5" fill="#FFFFFF" stroke={accent} strokeWidth="1.6" />
          <circle cx="155" cy="144" r="3.2" fill="#FFFFFF" stroke={accent} strokeWidth="1.5" />
          {/* Alev / kıvılcım */}
          <path d="M160 44 C172 60 176 74 160 88 C144 74 148 60 160 44 Z" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="2" />
          <circle cx="160" cy="70" r="5" fill="#FFFFFF" />
          <text x="160" y="182" textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}>2M + 2H₂O → H₂↑</text>
          {labId === 'lab_kimya_serbest' && (
            <g>
              <circle cx="242" cy="84" r="10" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
              <text x="242" y="88" textAnchor="middle" fontSize="9" fontWeight="700" fill={INK}>Na</text>
              <circle cx="242" cy="112" r="10" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
              <text x="242" y="116" textAnchor="middle" fontSize="9" fontWeight="700" fill={INK}>K</text>
            </g>
          )}
        </g>
      )

    case 'lab_asitbaz':
      return (
        <g>
          {/* Büret */}
          <rect x="148" y="22" width="16" height="72" rx="3" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <path d="M156 94 L156 106" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="140" y1="78" x2="172" y2="78" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <circle cx="156" cy="114" r="3.5" fill={accent} />
          {/* Erlenmeyer */}
          <path d="M144 122 L120 160 Q117 166 125 166 H187 Q195 166 192 160 L168 122 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M132 144 H180 L189 161 Q190 164 185 164 H127 Q122 164 123 161 Z" fill={accent} fillOpacity="0.28" />
          {/* pH skalası */}
          <rect x="52" y="176" width="216" height="10" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="1.5" />
          <rect x="54" y="178" width="52" height="6" rx="3" fill="#B44B27" fillOpacity="0.7" />
          <rect x="108" y="178" width="52" height="6" fill="#D97706" fillOpacity="0.6" />
          <rect x="162" y="178" width="50" height="6" fill="#2F6F4E" fillOpacity="0.7" />
          <rect x="214" y="178" width="52" height="6" rx="3" fill="#25567B" fillOpacity="0.7" />
          <text x="160" y="158" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>pH 7</text>
        </g>
      )

    case 'lab_hal':
      return (
        <g>
          {/* Termometre */}
          <rect x="66" y="42" width="18" height="106" rx="9" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          <circle cx="75" cy="152" r="15" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          <rect x="71" y="76" width="8" height="72" rx="4" fill={accent} />
          <circle cx="75" cy="152" r="9.5" fill={accent} />
          {/* Isı-Sıcaklık plato grafiği */}
          <line x1="114" y1="158" x2="274" y2="158" stroke={INK} strokeWidth="2.2" />
          <line x1="114" y1="42" x2="114" y2="158" stroke={INK} strokeWidth="2.2" />
          <polyline points="116,144 146,120 184,120 220,76 254,76 272,48" fill="none" stroke={accent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="114" y1="120" x2="146" y2="120" stroke={LINE} strokeDasharray="3 3" />
          <line x1="114" y1="76" x2="220" y2="76" stroke={LINE} strokeDasharray="3 3" />
          <text x="165" y="114" textAnchor="middle" fontSize="10" fontWeight="600" fill={MUTED}>0 °C</text>
          <text x="237" y="70" textAnchor="middle" fontSize="10" fontWeight="600" fill={MUTED}>100 °C</text>
        </g>
      )

    case 'lab_atom':
      return (
        <g transform="translate(160 100)">
          <ellipse rx="78" ry="28" transform="rotate(-28)" fill="none" stroke={accent} strokeWidth="2.2" />
          <ellipse rx="78" ry="28" transform="rotate(28)" fill="none" stroke={INK} strokeWidth="2" opacity="0.65" />
          <ellipse rx="78" ry="28" transform="rotate(90)" fill="none" stroke={accent} strokeWidth="1.8" opacity="0.45" />
          <circle r="18" fill={accent} fillOpacity="0.2" stroke={INK} strokeWidth="2.2" />
          <circle cx="-5" cy="-4" r="5" fill={accent} />
          <circle cx="6" cy="3" r="5" fill={INK} />
          <circle cx="-4" cy="7" r="4.5" fill="#FFFFFF" stroke={INK} strokeWidth="1.5" />
          <circle cx="68" cy="-16" r="5.5" fill="#FFFFFF" stroke={accent} strokeWidth="2.4" />
          <circle cx="-68" cy="18" r="5.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
          <circle cx="0" cy="-78" r="5" fill="#FFFFFF" stroke={accent} strokeWidth="2.2" />
        </g>
      )

    case 'lab_tank':
      return (
        <g>
          <rect x="64" y="42" width="84" height="122" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
          <rect x="67" y="64" width="78" height="97" rx="3" fill={accent} fillOpacity="0.2" />
          <line x1="67" y1="64" x2="145" y2="64" stroke={accent} strokeWidth="2" />
          {/* Fışkıran parabolik su çizgileri */}
          <path d="M148 92 Q184 94 202 164" fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M148 122 Q208 124 236 164" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <path d="M148 148 Q232 148 264 164" fill="none" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="44" y1="164" x2="280" y2="164" stroke={INK} strokeWidth="2.5" />
          <text x="106" y="182" textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}>P = d · g · h</text>
        </g>
      )

    case 'lab_kum':
      return (
        <g>
          <path d="M40 132 H280 V168 H40 Z" fill="#EFECE8" stroke={INK} strokeWidth="2" />
          {/* Geniş yüzeyli blok */}
          <rect x="68" y="92" width="76" height="44" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <path d="M64 132 H148" stroke={accent} strokeWidth="3" />
          <line x1="106" y1="60" x2="106" y2="86" stroke={accent} strokeWidth="2.5" />
          <polygon points="106,90 100,80 112,80" fill={accent} />
          {/* Dar yüzeyli blok (daha çok batar) */}
          <rect x="196" y="74" width="44" height="76" rx="4" fill={accent} fillOpacity="0.18" stroke={INK} strokeWidth="2.4" />
          <line x1="218" y1="42" x2="218" y2="68" stroke={accent} strokeWidth="2.5" />
          <polygon points="218,72 212,62 224,62" fill={accent} />
          <text x="106" y="154" textAnchor="middle" fontSize="10" fontWeight="600" fill={MUTED}>Az batma</text>
          <text x="218" y="162" textAnchor="middle" fontSize="10" fontWeight="600" fill={INK}>Çok batma</text>
        </g>
      )

    case 'lab_kaldirma':
      return (
        <g>
          <rect x="76" y="54" width="168" height="114" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
          <rect x="79" y="92" width="162" height="73" rx="5" fill={accent} fillOpacity="0.2" />
          <line x1="79" y1="92" x2="241" y2="92" stroke={accent} strokeWidth="2.2" />
          {/* Yüzen cisim */}
          <rect x="130" y="72" width="60" height="44" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          {/* Yukarı Fk */}
          <line x1="160" y1="92" x2="160" y2="42" stroke={accent} strokeWidth="2.8" />
          <polygon points="160,36 154,47 166,47" fill={accent} />
          <text x="174" y="47" fontSize="11" fontWeight="700" fill={accent}>Fk</text>
          {/* Aşağı G */}
          <line x1="160" y1="98" x2="160" y2="142" stroke={INK} strokeWidth="2.8" />
          <polygon points="160,148 154,137 166,137" fill={INK} />
          <text x="174" y="144" fontSize="11" fontWeight="700" fill={INK}>G</text>
        </g>
      )

    case 'lab_makineler':
      return (
        <g>
          {/* Dayanak üçgeni */}
          <polygon points="160,114 138,154 182,154" fill={accent} fillOpacity="0.22" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          {/* Kaldıraç çubuğu */}
          <line x1="56" y1="96" x2="264" y2="128" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          {/* Yük */}
          <rect x="66" y="64" width="36" height="32" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <text x="84" y="85" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>P</text>
          {/* Kuvvet oku */}
          <line x1="250" y1="92" x2="250" y2="122" stroke={accent} strokeWidth="3" />
          <polygon points="250,126 244,115 256,115" fill={accent} />
          <text x="250" y="82" textAnchor="middle" fontSize="12" fontWeight="700" fill={accent}>F</text>
          <line x1="40" y1="154" x2="280" y2="154" stroke={LINE} strokeWidth="2" />
        </g>
      )

    case 'lab_enerji':
      return (
        <g>
          <line x1="90" y1="36" x2="230" y2="36" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          {/* Salınım yayı */}
          <path d="M98 118 A82 82 0 0 0 222 118" fill="none" stroke={LINE} strokeDasharray="5 5" strokeWidth="1.8" />
          {/* Sol sarkaç (hayalet) */}
          <line x1="160" y1="36" x2="108" y2="112" stroke={LINE} strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="108" cy="116" r="14" fill="#FFFFFF" stroke={LINE} strokeWidth="2" />
          {/* Orta sarkaç */}
          <line x1="160" y1="36" x2="160" y2="132" stroke={INK} strokeWidth="2.4" />
          <circle cx="160" cy="138" r="16" fill={accent} fillOpacity="0.22" stroke={INK} strokeWidth="2.6" />
          {/* Sağ sarkaç */}
          <line x1="160" y1="36" x2="212" y2="112" stroke={accent} strokeWidth="2.2" />
          <circle cx="212" cy="116" r="14" fill={accent} stroke={INK} strokeWidth="2" />
          {/* Enerji barları */}
          <rect x="64" y="168" width="90" height="8" rx="4" fill={accent} fillOpacity="0.8" />
          <rect x="166" y="168" width="90" height="8" rx="4" fill={INK} fillOpacity="0.25" />
          <text x="109" y="188" textAnchor="middle" fontSize="10" fontWeight="600" fill={MUTED}>Ep</text>
          <text x="211" y="188" textAnchor="middle" fontSize="10" fontWeight="600" fill={MUTED}>Ek</text>
        </g>
      )

    case 'lab_elektrik':
    case 'lab_devre':
      return (
        <g>
          {/* Devre çerçevesi */}
          <rect x="74" y="54" width="172" height="96" rx="10" fill="none" stroke={INK} strokeWidth="2.8" />
          {/* Pil */}
          <rect x="60" y="88" width="28" height="28" rx="4" fill="#FFFFFF" stroke={accent} strokeWidth="2.4" />
          <text x="74" y="106" textAnchor="middle" fontSize="11" fontWeight="700" fill={accent}>V</text>
          {/* Direnç / Ampul */}
          <circle cx="160" cy="54" r="18" fill={accent} fillOpacity="0.22" stroke={INK} strokeWidth="2.4" />
          <path d="M152 54 L156 47 L160 61 L164 47 L168 54" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Ampermetre */}
          <circle cx="160" cy="150" r="18" fill="#FFFFFF" stroke={accent} strokeWidth="2.6" />
          <text x="160" y="155" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>A</text>
          {/* Voltmetre (serbest devre) */}
          {labId === 'lab_devre' && (
            <g>
              <path d="M210 54 V92 H246" fill="none" stroke={MUTED} strokeWidth="2" strokeDasharray="4 3" />
              <circle cx="246" cy="102" r="16" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
              <text x="246" y="107" textAnchor="middle" fontSize="12" fontWeight="700" fill={INK}>V</text>
            </g>
          )}
          <text x="160" y="186" textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}>V = I · R</text>
        </g>
      )

    case 'lab_manyetizma':
      return (
        <g>
          {/* Manyetik alan çizgileri */}
          <ellipse cx="160" cy="100" rx="108" ry="62" fill="none" stroke={accent} strokeWidth="1.6" strokeDasharray="5 5" />
          <ellipse cx="160" cy="100" rx="82" ry="42" fill="none" stroke={accent} strokeWidth="1.8" opacity="0.7" />
          {/* Çubuk mıknatıs */}
          <rect x="86" y="84" width="74" height="32" rx="4" fill={accent} stroke={INK} strokeWidth="2.4" />
          <rect x="160" y="84" width="74" height="32" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <text x="123" y="105" textAnchor="middle" fontSize="15" fontWeight="700" fill="#FFFFFF">N</text>
          <text x="197" y="105" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>S</text>
          {/* Pusula */}
          <circle cx="160" cy="40" r="13" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          <polygon points="150,40 160,36 160,44" fill={accent} />
          <polygon points="170,40 160,36 160,44" fill={INK} />
        </g>
      )

    case 'lab_optik':
      return (
        <g>
          {/* Prizma */}
          <polygon points="156,42 104,154 208,154" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          {/* Gelen beyaz ışın */}
          <line x1="36" y1="108" x2="128" y2="108" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          {/* İç kırılma */}
          <line x1="128" y1="108" x2="184" y2="118" stroke={accent} strokeWidth="2.4" />
          {/* Ayrılan tayf ışınları */}
          <line x1="184" y1="118" x2="282" y2="86" stroke="#B44B27" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="184" y1="118" x2="286" y2="108" stroke="#D97706" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="184" y1="118" x2="284" y2="132" stroke="#2F6F4E" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="184" y1="118" x2="278" y2="154" stroke="#25567B" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )

    case 'lab_dalgalar':
      return (
        <g>
          <line x1="34" y1="100" x2="286" y2="100" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 4" />
          <path d="M36 100 Q66 36 96 100 T156 100 T216 100 T276 100" fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M36 100 Q66 64 96 100 T156 100 T216 100 T276 100" fill="none" stroke={INK} strokeWidth="1.8" opacity="0.45" />
          {/* Dalga boyu oku */}
          <line x1="66" y1="44" x2="186" y2="44" stroke={INK} strokeWidth="1.8" />
          <line x1="66" y1="38" x2="66" y2="50" stroke={INK} strokeWidth="1.8" />
          <line x1="186" y1="38" x2="186" y2="50" stroke={INK} strokeWidth="1.8" />
          <text x="126" y="36" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>λ = v / f</text>
        </g>
      )

    case 'lab_mevsimler':
      return (
        <g>
          <circle cx="86" cy="100" r="28" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="2.6" />
          {/* Işınlar */}
          <line x1="122" y1="84" x2="164" y2="84" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="122" y1="100" x2="164" y2="100" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="122" y1="116" x2="164" y2="116" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          {/* Eğik eksenli Dünya */}
          <g transform="translate(216 100) rotate(23.5)">
            <line x1="0" y1="-56" x2="0" y2="56" stroke={INK} strokeWidth="2.4" strokeDasharray="4 3" />
            <circle r="36" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
            <path d="M-36 0 H36" stroke={accent} strokeWidth="2" />
            <path d="M-12 -34 A36 36 0 0 0 -12 34" fill={accent} fillOpacity="0.18" />
          </g>
          <text x="216" y="176" textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}>23,5° eksen eğikliği</text>
        </g>
      )

    case 'lab_tutulma':
      return (
        <g>
          <circle cx="62" cy="100" r="26" fill={accent} fillOpacity="0.32" stroke={accent} strokeWidth="2.6" />
          <path d="M84 82 L252 60 M84 118 L252 140" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 4" />
          {/* Yörünge */}
          <ellipse cx="182" cy="100" rx="58" ry="40" fill="none" stroke={LINE} strokeWidth="1.8" strokeDasharray="4 3" />
          {/* Dünya */}
          <circle cx="182" cy="100" r="20" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
          <path d="M182 80 A20 20 0 0 1 182 120 Z" fill={INK} fillOpacity="0.2" />
          {/* Ay */}
          <circle cx="240" cy="100" r="10" fill={accent} fillOpacity="0.3" stroke={INK} strokeWidth="2.2" />
          <text x="182" y="168" textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}>Güneş · Dünya · Ay</text>
        </g>
      )

    case 'lab_deprem':
      return (
        <g>
          <rect x="44" y="128" width="232" height="44" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <line x1="112" y1="128" x2="148" y2="172" stroke={accent} strokeWidth="3" />
          {/* Sismik dalgalar */}
          <circle cx="130" cy="150" r="22" fill="none" stroke={accent} strokeWidth="2" opacity="0.8" />
          <circle cx="130" cy="150" r="38" fill="none" stroke={accent} strokeWidth="1.6" opacity="0.5" strokeDasharray="4 3" />
          {/* Sismogram */}
          <path d="M52 78 H92 L104 48 L116 106 L128 38 L142 114 L156 58 L168 96 L180 72 L192 84 L204 78 H268" fill="none" stroke={accent} strokeWidth="2.6" strokeLinejoin="round" />
          {/* Bina silueti */}
          <rect x="218" y="88" width="38" height="40" rx="2" fill="#EFECE8" stroke={INK} strokeWidth="2.2" />
          <rect x="226" y="96" width="8" height="8" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" />
          <rect x="240" y="96" width="8" height="8" fill="#FFFFFF" stroke={INK} strokeWidth="1.2" />
        </g>
      )

    case 'lab_osmoz':
      return (
        <g>
          <rect x="64" y="50" width="192" height="104" rx="12" fill="#FFFFFF" stroke={INK} strokeWidth="2.6" />
          {/* Yarı geçirgen zar */}
          <line x1="160" y1="54" x2="160" y2="150" stroke={accent} strokeWidth="4" strokeDasharray="7 5" />
          {/* Su molekülleri */}
          {[[92, 78], [116, 104], [98, 128], [134, 88], [128, 126]].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6.5" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="1.8" />
          ))}
          {/* Büyük çözünmüş moleküller */}
          {[[194, 82], [222, 114], [190, 126]].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="10.5" fill="#EFECE8" stroke={INK} strokeWidth="2" />
          ))}
          <path d="M138 102 H182" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="186,102 177,97 177,107" fill={INK} />
          <text x="160" y="176" textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}>Yarı geçirgen zar</text>
        </g>
      )

    case 'lab_fotosentez':
      return (
        <g>
          {/* Yaprak */}
          <path d="M100 138 C100 72 162 52 222 54 C222 116 178 156 100 138 Z" fill={accent} fillOpacity="0.2" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M100 138 Q156 96 218 58" fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="138" y1="108" x2="128" y2="82" stroke={accent} strokeWidth="1.8" />
          <line x1="166" y1="90" x2="162" y2="66" stroke={accent} strokeWidth="1.8" />
          <line x1="166" y1="90" x2="192" y2="96" stroke={accent} strokeWidth="1.8" />
          {/* Işık oku */}
          <circle cx="68" cy="54" r="14" fill="#FFFFFF" stroke={accent} strokeWidth="2.2" />
          <line x1="84" y1="64" x2="112" y2="80" stroke={accent} strokeWidth="2" strokeDasharray="3 3" />
          {/* O2 kabarcıkları */}
          <circle cx="242" cy="76" r="7" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
          <circle cx="258" cy="54" r="5" fill="#FFFFFF" stroke={accent} strokeWidth="1.8" />
          <text x="252" y="102" textAnchor="middle" fontSize="11" fontWeight="700" fill={accent}>O₂↑</text>
        </g>
      )

    case 'lab_dna':
      return (
        <g>
          <path d="M64 76 Q104 34 144 76 T224 76 T264 76" fill="none" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M64 124 Q104 166 144 124 T224 124 T264 124" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          {/* Baz çiftleri */}
          {[84, 104, 124, 164, 184, 204, 244].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1={idx % 2 === 0 ? 64 : 58}
              x2={x}
              y2={idx % 2 === 0 ? 136 : 142}
              stroke={idx % 2 === 0 ? accent : MUTED}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          ))}
          <text x="160" y="176" textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}>A–T · G–C</text>
        </g>
      )

    case 'lab_kesirler':
      return (
        <g>
          {/* Pasta kesri */}
          <circle cx="106" cy="96" r="46" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          <path d="M106 96 L106 50 A46 46 0 0 1 152 96 Z" fill={accent} fillOpacity="0.32" stroke={INK} strokeWidth="2" />
          <path d="M106 96 L152 96 A46 46 0 0 1 106 142 Z" fill={accent} fillOpacity="0.18" stroke={INK} strokeWidth="2" />
          <line x1="60" y1="96" x2="106" y2="96" stroke={INK} strokeWidth="2" />
          <line x1="106" y1="142" x2="106" y2="96" stroke={INK} strokeWidth="2" />
          {/* Denk kesir çubukları */}
          <rect x="180" y="68" width="96" height="22" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          <rect x="182" y="70" width="46" height="18" rx="2" fill={accent} fillOpacity="0.3" />
          <rect x="180" y="104" width="96" height="22" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          <rect x="182" y="106" width="46" height="18" rx="2" fill={accent} fillOpacity="0.3" />
          <line x1="204" y1="104" x2="204" y2="126" stroke={INK} strokeWidth="1.5" />
          <line x1="228" y1="104" x2="228" y2="126" stroke={INK} strokeWidth="1.5" />
          <line x1="252" y1="104" x2="252" y2="126" stroke={INK} strokeWidth="1.5" />
          <text x="160" y="172" textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}>1/2 = 2/4 = %50</text>
        </g>
      )

    case 'lab_matematik':
      return (
        <g>
          {/* Eksenler */}
          <line x1="56" y1="138" x2="268" y2="138" stroke={INK} strokeWidth="2.2" />
          <line x1="160" y1="36" x2="160" y2="168" stroke={INK} strokeWidth="2.2" />
          {/* Parabol */}
          <path d="M90 46 Q160 198 230 46" fill="none" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
          {/* Teğet doğrusu */}
          <line x1="166" y1="142" x2="246" y2="66" stroke={INK} strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="206" cy="104" r="5" fill={accent} stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="160" cy="122" r="4.5" fill={INK} />
          <text x="234" y="54" fontSize="11" fontWeight="700" fill={accent}>f(x)</text>
        </g>
      )

    case 'lab_trigonometri':
      return (
        <g>
          <circle cx="116" cy="100" r="54" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
          <line x1="52" y1="100" x2="180" y2="100" stroke={LINE} strokeWidth="1.5" />
          <line x1="116" y1="38" x2="116" y2="162" stroke={LINE} strokeWidth="1.5" />
          {/* Dik üçgen */}
          <polygon points="116,100 156,100 156,64" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="156" cy="64" r="4.5" fill={accent} />
          {/* Sinüs dalgası */}
          <path d="M190 100 Q212 52 234 100 T278 100" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
          <text x="140" y="114" textAnchor="middle" fontSize="9.5" fontWeight="600" fill={MUTED}>cos</text>
          <text x="166" y="84" fontSize="9.5" fontWeight="600" fill={accent}>sin</text>
        </g>
      )

    case 'lab_olasilik':
      return (
        <g>
          {/* Çiviler */}
          {[0, 1, 2, 3].map((row) =>
            Array.from({ length: row + 1 }, (_, col) => (
              <circle
                key={`${row}-${col}`}
                cx={160 + (col - row / 2) * 28}
                cy={44 + row * 22}
                r="4"
                fill={INK}
              />
            )),
          )}
          {/* Çan eğrisi çubukları */}
          {[14, 30, 52, 30, 14].map((h, i) => (
            <rect
              key={i}
              x={92 + i * 28}
              y={172 - h}
              width="20"
              height={h}
              rx="3"
              fill={accent}
              fillOpacity={0.22 + (h / 52) * 0.55}
              stroke={INK}
              strokeWidth="1.6"
            />
          ))}
        </g>
      )

    case 'lab_mantik':
      return (
        <g>
          <line x1="68" y1="80" x2="122" y2="80" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="68" y1="120" x2="122" y2="120" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          {/* AND kapısı */}
          <path d="M122 64 H158 A36 36 0 0 1 158 136 H122 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
          <line x1="194" y1="100" x2="236" y2="100" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="248" cy="100" r="12" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="2.4" />
          <circle cx="248" cy="100" r="5" fill={accent} />
          <text x="58" y="84" textAnchor="end" fontSize="11" fontWeight="700" fill={INK}>1</text>
          <text x="58" y="124" textAnchor="end" fontSize="11" fontWeight="700" fill={MUTED}>0</text>
          <text x="150" y="104" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>AND</text>
        </g>
      )

    case 'lab_renk':
      return (
        <g>
          <circle cx="136" cy="112" r="42" fill="#B44B27" fillOpacity="0.32" stroke="#B44B27" strokeWidth="2" />
          <circle cx="184" cy="112" r="42" fill="#25567B" fillOpacity="0.32" stroke="#25567B" strokeWidth="2" />
          <circle cx="160" cy="74" r="42" fill="#D97706" fillOpacity="0.28" stroke="#D97706" strokeWidth="2" />
          <text x="160" y="176" textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}>RGB · CMY</text>
        </g>
      )

    case 'lab_surtunme':
      return (
        <g>
          {/* Eğik düzlem */}
          <polygon points="56,158 258,158 258,64" fill="#EFECE8" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <g transform="translate(174 96) rotate(-25)">
            <rect x="-22" y="-22" width="44" height="32" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
            <text y="-2" textAnchor="middle" fontSize="10" fontWeight="700" fill={INK}>m</text>
          </g>
          {/* Sürtünme ve ağırlık vektörleri */}
          <line x1="158" y1="88" x2="206" y2="66" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
          <polygon points="210,64 199,63 203,72" fill={accent} />
          <line x1="174" y1="96" x2="174" y2="142" stroke="#B44B27" strokeWidth="2.6" />
          <polygon points="174,146 169,136 179,136" fill="#B44B27" />
          <text x="86" y="152" fontSize="11" fontWeight="600" fill={MUTED}>θ</text>
        </g>
      )

    case 'lab_makara':
      return (
        <g>
          <line x1="90" y1="36" x2="230" y2="36" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          {/* Sabit makara */}
          <circle cx="160" cy="64" r="20" fill="#FFFFFF" stroke={INK} strokeWidth="2.8" />
          <circle cx="160" cy="64" r="4" fill={accent} />
          {/* İpler */}
          <line x1="140" y1="64" x2="140" y2="128" stroke={accent} strokeWidth="2.6" />
          <line x1="180" y1="64" x2="180" y2="112" stroke={accent} strokeWidth="2.6" />
          {/* Yük */}
          <rect x="122" y="128" width="36" height="34" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <text x="140" y="149" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>W</text>
          {/* Çekme kuvveti */}
          <line x1="180" y1="112" x2="180" y2="148" stroke={accent} strokeWidth="2.8" />
          <polygon points="180,154 174,143 186,143" fill={accent} />
          <text x="196" y="146" fontSize="11" fontWeight="700" fill={accent}>F</text>
        </g>
      )

    case 'lab_serbest_dusme':
      return (
        <g>
          <line x1="76" y1="164" x2="244" y2="164" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          {/* Ölçü cetveli */}
          <line x1="112" y1="36" x2="112" y2="164" stroke={LINE} strokeWidth="1.8" strokeDasharray="3 3" />
          {/* Düşüş izi */}
          <circle cx="160" cy="48" r="10" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2" />
          <circle cx="160" cy="80" r="10" fill={accent} fillOpacity="0.45" stroke={accent} strokeWidth="2" />
          <circle cx="160" cy="128" r="12" fill={accent} stroke={INK} strokeWidth="2.2" />
          <line x1="196" y1="48" x2="196" y2="132" stroke={INK} strokeWidth="2.2" />
          <polygon points="196,138 190,127 202,127" fill={INK} />
          <text x="210" y="96" fontSize="12" fontWeight="700" fill={INK}>g</text>
          <text x="160" y="182" textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}>h = ½gt²</text>
        </g>
      )

    default:
      return (
        <g>
          <rect x="116" y="54" width="88" height="92" rx="16" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <circle cx="160" cy="100" r="24" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="2.4" />
        </g>
      )
  }
}

/**
 * Tekrar kullanılabilir deney önizleme alanı.
 * - thumbnail verilirse veya yüklenirse <img> kullanır; hata olursa özel SVG diyagrama düşer.
 * - variant: 'card' (16/10) | 'thumb' (kompakt yatay küçük önizleme)
 */
export default function LabPreview({ lab, variant = 'card', badges = null }) {
  const [imgFailed, setImgFailed] = useState(false)
  const theme = getLabCategoryTheme(lab.category)
  const src = !imgFailed && lab.thumbnail ? lab.thumbnail : null

  return (
    <div
      className={`lab-preview lab-preview-${variant}`}
      style={{
        background: theme.bg,
        borderColor: theme.border,
      }}
    >
      {src ? (
        <img
          src={src}
          alt={lab.title}
          className="lab-preview-media"
          onError={() => setImgFailed(true)}
          loading="lazy"
        />
      ) : (
        <svg
          className="lab-preview-media"
          viewBox="0 0 320 200"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`${lab.title} diyagramı`}
        >
          <Diagram labId={lab.id} accent={theme.accent} />
        </svg>
      )}
      {badges && <div className="lab-preview-badges">{badges}</div>}
    </div>
  )
}
