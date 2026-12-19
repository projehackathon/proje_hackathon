// Ders doğasına uygun mat, doğal renk paleti ("Beyaz & Taş" kabuk üstünde ders kartı ve ders içi içerik vurguları).
const FALLBACK = {
  accent: '#44403C',
  soft: '#F5F5F4',
  border: '#D6D3D1',
}

export const SUBJECT_THEMES = {
  // Doğa ve Yaşam Bilimleri — Mat orman / adaçayı yeşili & terracotta beden vurgusu
  fen: { accent: '#1F6B48', soft: '#EEF5F0', border: '#BBD7C7' },
  biyoloji: { accent: '#2F6F4E', soft: '#EEF5F0', border: '#BED8C8' },
  beden: { accent: '#B44B27', soft: '#FBF0EA', border: '#E8C6B5' },
  beden_oyun: { accent: '#B44B27', soft: '#FBF0EA', border: '#E8C6B5' },
  saglik_trafik: { accent: '#1F6B5C', soft: '#EBF4F2', border: '#B9D6D0' },
  trafik: { accent: '#1F6B5C', soft: '#EBF4F2', border: '#B9D6D0' },

  // Fizik, Teknoloji & Kimya — Mat mineral mavi / arduvaz petrol
  fizik: { accent: '#25567B', soft: '#EDF2F6', border: '#C2D2E0' },
  bilisim: { accent: '#25567B', soft: '#EDF2F6', border: '#C2D2E0' },
  teknoloji: { accent: '#2D5A7B', soft: '#EDF3F7', border: '#C4D4E1' },
  kimya: { accent: '#1F5F5B', soft: '#EBF3F1', border: '#BCD6D2' },

  // Matematik — Mat koyu arduvaz / çelik mavisi
  matematik: { accent: '#364F6B', soft: '#EEF1F5', border: '#C7CFD9' },

  // Dil & Edebiyat — Mat kiremit / pişmiş toprak kırmızısı
  turkce: { accent: '#A63A2B', soft: '#F9EEEC', border: '#E4C4BF' },
  edebiyat: { accent: '#9B382C', soft: '#F9EEEC', border: '#E2C3BF' },
  ingilizce: { accent: '#2E5B7C', soft: '#EDF2F6', border: '#C4D3DF' },

  // Tarih & Sosyal & Coğrafya — Mat toprak kahvesi / zeytin / hardal-toprak
  tarih: { accent: '#7C4F2B', soft: '#F5EFE9', border: '#DFCEBE' },
  inkilap: { accent: '#854D27', soft: '#F6EFE8', border: '#E1CDBB' },
  cografya: { accent: '#4C6B35', soft: '#EFF4EB', border: '#C8D8BC' },
  sosyal: { accent: '#8A5A2B', soft: '#F6F0E8', border: '#E2D0BC' },
  hayat_bilgisi: { accent: '#4D6E3E', soft: '#EFF4EC', border: '#C9D9C1' },
  insan_haklari: { accent: '#6B5642', soft: '#F4F0EC', border: '#DDD3C8' },

  // Düşünce, Değerler & Sanat — Mat kumtaşı / gül kurusu-kil
  felsefe: { accent: '#6B5848', soft: '#F3EFEA', border: '#DCD2C7' },
  din: { accent: '#6B6644', soft: '#F4F4EA', border: '#DBD9C0' },
  rehberlik: { accent: '#6A5B4B', soft: '#F3F0EC', border: '#DCD4CA' },
  gorsel_sanatlar: { accent: '#9A4840', soft: '#F8EEED', border: '#E3C6C3' },
  muzik: { accent: '#8E494D', soft: '#F8EEEE', border: '#E1C6C8' },
}

export function getSubjectTheme(dersId) {
  return SUBJECT_THEMES[dersId] ?? FALLBACK
}

export const LAB_CATEGORY_COLORS = {
  Biyoloji: { accent: '#2F6F4E', bg: '#EEF5F0', border: '#C7DACD' },
  Kimya: { accent: '#1F5F5B', bg: '#ECF5F5', border: '#C1D8D8' },
  'Fizik / Fen': { accent: '#25567B', bg: '#EEF3F8', border: '#C4D2E0' },
  Matematik: { accent: '#364F6B', bg: '#EEF1F7', border: '#C7D0DF' },
  'Astronomi / Coğrafya': { accent: '#8A5A2B', bg: '#F6EFEA', border: '#E2D0C2' },
  'Bilişim / Mantık': { accent: '#1F5F5B', bg: '#ECF5F5', border: '#C1D8D8' },
  'Sanat & Tasarım': { accent: '#B44B27', bg: '#FBF0EA', border: '#E8C6B5' },
}

export function getLabCategoryTheme(category) {
  return LAB_CATEGORY_COLORS[category] ?? { accent: '#44403C', bg: '#F5F5F4', border: '#D6D3D1' }
}

export function subjectVars(dersId) {
  const t = getSubjectTheme(dersId)
  return {
    '--subject-accent': t.accent,
    '--subject-soft': t.soft,
    '--subject-border': t.border,
  }
}
