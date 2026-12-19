// Arayüz yardımcıları (bileşen olmayanlar). components.jsx yalnızca bileşen dışa aktarır (fast refresh).
import {
  Atom, BookOpen, BookText, Brain, Calculator, Car, Church, Cpu, Dna, Dumbbell,
  FlaskConical, Globe, HandHeart, Landmark, Languages, Laptop, Leaf, Map as MapIcon, Monitor,
  Mountain, Music, Palette, PenLine, Scale, Scroll, Shapes, Sigma, Sprout,
} from 'lucide-react'

export const cx = (...a) => a.filter(Boolean).join(' ')

/** Ders kimliğine göre ikon ve renk. Bilinmeyen ders: kitap ikonu. */
const SUBJECT = [
  [/^(turkce|turk_dili|edebiyat)/, BookOpen, 'from-rose-500 to-orange-400'],
  [/^matematik|geometri/, Calculator, 'from-indigo-500 to-blue-500'],
  [/^fen/, FlaskConical, 'from-emerald-500 to-teal-400'],
  [/^fizik/, Atom, 'from-sky-500 to-indigo-500'],
  [/^kimya/, FlaskConical, 'from-fuchsia-500 to-purple-500'],
  [/^biyoloji/, Dna, 'from-green-500 to-lime-400'],
  [/^hayat/, Sprout, 'from-lime-500 to-emerald-400'],
  [/^sosyal|vatandas|insan_hak/, Globe, 'from-amber-500 to-orange-400'],
  [/^tarih|inkilap/, Landmark, 'from-amber-600 to-yellow-500'],
  [/^cografya/, MapIcon, 'from-teal-500 to-cyan-500'],
  [/^(ingilizce|almanca|yabanci)/, Languages, 'from-blue-500 to-cyan-400'],
  [/^din/, Church, 'from-stone-500 to-amber-500'],
  [/^felsefe|mantik|psikoloji|sosyoloji/, Brain, 'from-violet-500 to-purple-500'],
  [/^muzik/, Music, 'from-pink-500 to-rose-400'],
  [/^gorsel|resim/, Palette, 'from-orange-500 to-pink-500'],
  [/^beden|spor|oyun/, Dumbbell, 'from-red-500 to-orange-500'],
  [/^bilisim|teknoloji|yazilim/, Laptop, 'from-slate-600 to-indigo-500'],
  [/^trafik/, Car, 'from-yellow-500 to-red-500'],
  [/^cevre|tarim/, Leaf, 'from-green-600 to-emerald-500'],
  [/^osmanli|eski/, Scroll, 'from-amber-700 to-stone-500'],
  [/^saglik/, HandHeart, 'from-rose-500 to-pink-400'],
  [/^astronomi|uzay/, Mountain, 'from-indigo-700 to-sky-500'],
  [/^robot|kodlama/, Cpu, 'from-cyan-600 to-blue-600'],
  [/^okuma|yazma/, PenLine, 'from-rose-500 to-amber-400'],
  [/^sanat/, Shapes, 'from-fuchsia-500 to-orange-400'],
  [/^hukuk|adalet/, Scale, 'from-slate-600 to-stone-500'],
  [/^ilim|kuran|siyer/, BookText, 'from-emerald-700 to-teal-500'],
  [/^ekonomi|finans/, Sigma, 'from-emerald-600 to-cyan-500'],
  [/^medya|iletisim/, Monitor, 'from-sky-600 to-violet-500'],
]
export function subjectStyle(dersId = '') {
  const hit = SUBJECT.find(([re]) => re.test(dersId))
  return { Icon: hit?.[1] ?? BookOpen, gradient: hit?.[2] ?? 'from-slate-500 to-slate-400' }
}

/** Konu başlığı: kısa 'baslik' varsa o, yoksa kazanım cümlesi. */
export const konuAdi = (k) => k?.baslik || k?.ad || ''
