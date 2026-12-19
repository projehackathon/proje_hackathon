// Laboratuvar kayıt defteri (6 interaktif 60 FPS Canvas simülasyonu) + ders eşleme yardımcısı.
// Backend'in CONTENT_RECOMMENDED.lab_id değeri tanınmıyorsa getLab() null döner (çökmez).
import LabBiyoloji from './LabBiyoloji.jsx'
import LabElektrik from './LabElektrik.jsx'
import LabKimya from './LabKimya.jsx'
import LabKum from './LabKum.jsx'
import LabMatematik from './LabMatematik.jsx'
import LabDevre from './LabDevre.jsx'
import LabKimyaSerbest from './LabKimyaSerbest.jsx'
import LabMakara from './LabMakara.jsx'
import LabSerbestDusme from './LabSerbestDusme.jsx'
import LabSurtunme from './LabSurtunme.jsx'
import LabTank from './LabTank.jsx'

export const LABS = {
  lab_tank: LabTank,
  lab_kum: LabKum,
  lab_kimya: LabKimya,
  lab_elektrik: LabElektrik,
  lab_matematik: LabMatematik,
  lab_biyoloji: LabBiyoloji,
  lab_surtunme: LabSurtunme,
  lab_devre: LabDevre,
  lab_kimya_serbest: LabKimyaSerbest,
  lab_makara: LabMakara,
  lab_serbest_dusme: LabSerbestDusme,
}

export const LAB_CATALOG = [
  {
    id: 'lab_kimya',
    minGrade: 8,
    maxGrade: 12,
    title: 'Alkali Metaller & Su Reaksiyonu',
    category: 'Kimya',
    grades: '8–12. Sınıf · Kimya / Fen',
    color: '#f472b6',
    subjects: ['kimya', 'fen'],
    summary: 'Lityumdan Sezyuma 1A metallerini suya bırak; H₂ gazı, alev şiddeti ve fenolftalein pH değişimini canlı izle.',
  },
  {
    id: 'lab_tank',
    minGrade: 8,
    maxGrade: 10,
    title: 'Delikli Su Tankı (Sıvı Basıncı)',
    category: 'Fizik / Fen',
    grades: '8–10. Sınıf · Fen / Fizik',
    color: '#38bdf8',
    subjects: ['fen', 'fizik'],
    summary: 'Derinlik, sıvı yoğunluğu ve kap şeklinin fışkırma mesafesine etkisini canlı akışkan simülasyonuyla keşfet.',
  },
  {
    id: 'lab_kum',
    minGrade: 8,
    maxGrade: 10,
    title: 'Kumda Batma (Katı Basıncı)',
    category: 'Fizik / Fen',
    grades: '8–10. Sınıf · Fen / Fizik',
    color: '#fb923c',
    subjects: ['fen', 'fizik'],
    summary: 'Kuvvet ve yüzey alanı değiştiğinde katı basıncının (P = F/A) batma derinliğini nasıl değiştirdiğini gözlemle.',
  },
  {
    id: 'lab_elektrik',
    minGrade: 7,
    maxGrade: 11,
    title: 'Elektrik Devresi & Ohm Kanunu',
    category: 'Fizik / Fen',
    grades: '7–11. Sınıf · Fizik / Fen',
    color: '#facc15',
    subjects: ['fizik', 'fen', 'teknoloji', 'bilisim'],
    summary: 'Gerilim, direnç ve seri/paralel bağlama ile elektron akış hızını ve ampul parlaklığını gerçek zamanlı ölç.',
  },
  {
    id: 'lab_matematik',
    minGrade: 8,
    maxGrade: 12,
    title: 'Fonksiyon & Grafik Stüdyosu',
    category: 'Matematik',
    grades: '8–12. Sınıf · Matematik',
    color: '#a78bfa',
    subjects: ['matematik'],
    summary: 'Parabol, sinüs ve doğrusal denklemlerin katsayılarını oynat; tepe noktası ve anlık teğet eğimini gör.',
  },
  {
    id: 'lab_biyoloji',
    minGrade: 5,
    maxGrade: 12,
    title: 'Hücre & Sanal Mikroskop',
    category: 'Biyoloji',
    grades: '5–12. Sınıf · Biyoloji / Fen',
    color: '#34d399',
    subjects: ['biyoloji', 'fen', 'hayat_bilgisi'],
    summary: '40×–1000× büyütme ve ince odakla bitki ve hayvan hücrelerinin canlı organellerini yakından incele.',
  },
  {
    id: 'lab_surtunme',
    mode: 'free',
    minGrade: 8,
    maxGrade: 12,
    title: 'Sürtünme Kuvveti (Serbest Mod)',
    category: 'Fizik / Fen',
    grades: '8–12. Sınıf · Fizik / Fen',
    color: '#f59e0b',
    subjects: ['fizik', 'fen'],
    summary: 'Eğik düzlemde ve yatayda yüzeyi, kütleyi, açıyı değiştir; statik ve kinetik sürtünmeyi canlı grafikte keşfet.',
  },
  {
    id: 'lab_devre',
    mode: 'free',
    minGrade: 7,
    maxGrade: 12,
    title: 'Devre & Ampermetre (Serbest Mod)',
    category: 'Fizik / Fen',
    grades: '7–12. Sınıf · Fizik / Fen',
    color: '#22d3ee',
    subjects: ['fizik', 'fen', 'teknoloji'],
    summary: 'Pil ve dirençlerle seri/paralel devre kur; ampermetre ve voltmetreyi bağla, yanlış bağlantının sonucunu gör.',
  },
  {
    id: 'lab_kimya_serbest', mode: 'free', minGrade: 8, maxGrade: 12, title: 'Alkali Metaller & Su (Serbest Mod)', category: 'Kimya',
    grades: '8–12. Sınıf · Kimya / Fen', color: '#f472b6', subjects: ['kimya', 'fen'],
    summary: 'Li, Na, K, Rb, Cs metallerini suya bırak; yüzme/batma, H₂ hacmi, sıcaklık, alev testi ve fenolftalein.',
  },
  {
    id: 'lab_makara', mode: 'free', minGrade: 7, maxGrade: 12, title: 'Makaralar: Palanga & Atwood (Serbest Mod)', category: 'Fizik / Fen',
    grades: '7–12. Sınıf · Fizik / Fen', color: '#a78bfa', subjects: ['fizik', 'fen'],
    summary: 'İp sayısı ve verimle kuvvet kazancını, Atwood makinesinde ivmeyi incele.',
  },
  {
    id: 'lab_serbest_dusme', mode: 'free', minGrade: 7, maxGrade: 12, title: 'Serbest Düşme (Serbest Mod)', category: 'Fizik / Fen',
    grades: '7–12. Sınıf · Fizik / Fen', color: '#f59e0b', subjects: ['fizik', 'fen'],
    summary: 'Dünya, Ay, Mars ve Jüpiter\'de düşme; hava direnci ve v–t grafiği.',
  },
]

/** Bilinen bir lab_id ise bileşeni, değilse null döner. */
export const getLab = (labId) => (labId && Object.hasOwn(LABS, labId) ? LABS[labId] : null)

/** Seçili derse uygun sanal laboratuvarların meta listesini döner. */
export const labsForSubject = (dersId) => LAB_CATALOG.filter((l) => l.subjects.includes(dersId))
