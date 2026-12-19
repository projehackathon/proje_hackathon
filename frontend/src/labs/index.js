// Laboratuvar kayıt defteri (26 React.lazy 60 FPS Canvas simülasyonu) + ders, ünite ve konu/özet eşleme yardımcıları.
import { lazy } from 'react'

export const LABS = {
  lab_kimya: lazy(() => import('./LabKimya.jsx')),
  lab_asitbaz: lazy(() => import('./LabAsitBaz.jsx')),
  lab_hal: lazy(() => import('./LabHalDegisimi.jsx')),
  lab_atom: lazy(() => import('./LabAtom.jsx')),
  lab_tank: lazy(() => import('./LabTank.jsx')),
  lab_kum: lazy(() => import('./LabKum.jsx')),
  lab_kaldirma: lazy(() => import('./LabKaldirma.jsx')),
  lab_makineler: lazy(() => import('./LabBasitMakineler.jsx')),
  lab_enerji: lazy(() => import('./LabEnerji.jsx')),
  lab_elektrik: lazy(() => import('./LabElektrik.jsx')),
  lab_manyetizma: lazy(() => import('./LabManyetizma.jsx')),
  lab_optik: lazy(() => import('./LabOptik.jsx')),
  lab_dalgalar: lazy(() => import('./LabDalgalar.jsx')),
  lab_mevsimler: lazy(() => import('./LabMevsimler.jsx')),
  lab_tutulma: lazy(() => import('./LabTutulma.jsx')),
  lab_deprem: lazy(() => import('./LabDeprem.jsx')),
  lab_biyoloji: lazy(() => import('./LabBiyoloji.jsx')),
  lab_osmoz: lazy(() => import('./LabOsmoz.jsx')),
  lab_fotosentez: lazy(() => import('./LabFotosentez.jsx')),
  lab_dna: lazy(() => import('./LabDNA.jsx')),
  lab_kesirler: lazy(() => import('./LabKesirler.jsx')),
  lab_matematik: lazy(() => import('./LabMatematik.jsx')),
  lab_trigonometri: lazy(() => import('./LabTrigonometri.jsx')),
  lab_olasilik: lazy(() => import('./LabOlasilik.jsx')),
  lab_mantik: lazy(() => import('./LabMantik.jsx')),
  lab_renk: lazy(() => import('./LabRenk.jsx')),
  lab_surtunme: lazy(() => import('./LabSurtunme.jsx')),
  lab_devre: lazy(() => import('./LabDevre.jsx')),
  lab_kimya_serbest: lazy(() => import('./LabKimyaSerbest.jsx')),
  lab_makara: lazy(() => import('./LabMakara.jsx')),
  lab_serbest_dusme: lazy(() => import('./LabSerbestDusme.jsx')),
}

const BASE_CATALOG = [
  // Kimya (4)
  {
    id: 'lab_kimya',
    title: 'Alkali Metaller & Su Reaksiyonu',
    shortTitle: 'Alkali Metaller',
    category: 'Kimya',
    kademeler: ['ortaokul', 'lise'],
    grades: '8–12. Sınıf · Kimya / Fen',
    color: '#f472b6',
    subjects: ['kimya', 'fen'],
    keywords: ['alkali', 'periyodik', 'metal', 'tepkime', 'redoks', 'endüstri', 'reaksiyon', 'aktiflik'],
    summary: 'Lityumdan Sezyuma 1A metallerini suya bırak; H₂ gazı, alev şiddeti ve fenolftalein pH değişimini canlı izle.',
  },
  {
    id: 'lab_asitbaz',
    title: 'Asit–Baz Titrasyon & pH Skalası',
    shortTitle: 'Asit–Baz',
    category: 'Kimya',
    kademeler: ['ortaokul', 'lise'],
    grades: '8–12. Sınıf · Kimya / Fen',
    color: '#e879f9',
    subjects: ['kimya', 'fen'],
    keywords: ['asit', 'baz', 'ph', 'titrasyon', 'nötralleşme', 'çözünme', 'çözelti', 'kimyasal değişim'],
    summary: 'HCl ve NaOH ekleyerek H⁺/OH⁻ iyon dengesini, 0–14 renk skalasını ve pH = 7 nötralleşme noktasını yakala.',
  },
  {
    id: 'lab_hal',
    title: 'Isı, Sıcaklık & Hâl Değişimi',
    shortTitle: 'Hâl Değişimi',
    category: 'Kimya',
    kademeler: ['ilkokul', 'ortaokul', 'lise'],
    grades: '4–10. Sınıf · Fen / Kimya / Fizik',
    color: '#fb7185',
    subjects: ['fen', 'kimya', 'fizik'],
    keywords: ['ısı', 'sıcaklık', 'hâl değişim', 'erime', 'donma', 'kaynama', 'genleşme', 'öz ısı', 'buhar', 'tanecikli'],
    summary: 'Buzdan buhara molekül hareketini ve sıcaklık–ısı grafiğindeki 0 °C ile 100 °C sabit sıcaklık platolarını keşfet.',
  },
  {
    id: 'lab_atom',
    title: 'Atom Modelleri, Orbital & Kimyasal Bağ',
    shortTitle: 'Atom & Bağ',
    category: 'Kimya',
    kademeler: ['ortaokul', 'lise'],
    grades: '7–12. Sınıf · Fen / Kimya',
    color: '#f43f5e',
    subjects: ['fen', 'kimya'],
    keywords: ['atom', 'proton', 'nötron', 'elektron', 'iyon', 'iyonik', 'kovalent', 'metalik bağ', 'orbital', 'molekül', 'bağ'],
    summary: 'İlk 18 elementi ve iyon yükünü kur; NaCl (iyonik) ve H₂O (kovalent) elektron etkileşimlerini canlı incele.',
  },

  // Fizik / Fen (9)
  {
    id: 'lab_tank',
    title: 'Delikli Su Tankı (Sıvı Basıncı)',
    shortTitle: 'Sıvı Basıncı',
    category: 'Fizik / Fen',
    kademeler: ['ortaokul', 'lise'],
    grades: '8–10. Sınıf · Fen / Fizik',
    color: '#38bdf8',
    subjects: ['fen', 'fizik'],
    keywords: ['sıvı basıncı', 'basınç', 'akışkan', 'derinlik', 'pascal', 'durgun sıvı'],
    summary: 'Derinlik, sıvı yoğunluğu ve kap şeklinin fışkırma mesafesine etkisini canlı akışkan simülasyonuyla keşfet.',
  },
  {
    id: 'lab_kum',
    title: 'Kumda Batma (Katı Basıncı)',
    shortTitle: 'Katı Basıncı',
    category: 'Fizik / Fen',
    kademeler: ['ortaokul', 'lise'],
    grades: '8–10. Sınıf · Fen / Fizik',
    color: '#fb923c',
    subjects: ['fen', 'fizik'],
    keywords: ['katı basıncı', 'basınç', 'yüzey alanı', 'ağırlık', 'batma'],
    summary: 'Kuvvet ve yüzey alanı değiştiğinde katı basıncının (P = F/A) batma derinliğini nasıl değiştirdiğini gözlemle.',
  },
  {
    id: 'lab_kaldirma',
    title: 'Yoğunluk & Arşimet Kaldırma Kuvveti',
    shortTitle: 'Kaldırma Kuvveti',
    category: 'Fizik / Fen',
    kademeler: ['ortaokul', 'lise'],
    grades: '6–10. Sınıf · Fen / Fizik',
    color: '#2dd4bf',
    subjects: ['fen', 'fizik'],
    keywords: ['yoğunluk', 'kaldırma', 'arşimet', 'yüzme', 'özkütle', 'ayırt edici', 'akışkan'],
    summary: 'Tahta, buz ve demiri farklı sıvılara bırak; batan hacim oranını, yükselen sıvı seviyesini ve G / F_k vektörlerini ölç.',
  },
  {
    id: 'lab_makineler',
    title: 'Basit Makineler (Kaldıraç)',
    shortTitle: 'Kaldıraç',
    category: 'Fizik / Fen',
    kademeler: ['ortaokul', 'lise'],
    grades: '7–12. Sınıf · Fen / Fizik',
    color: '#f59e0b',
    subjects: ['fen', 'fizik', 'teknoloji'],
    keywords: ['basit makine', 'kaldıraç', 'makara', 'tork', 'denge', 'kuvvet kazanc', 'kütle merkez', 'bileşke kuvvet'],
    summary: 'Yük kolu ve kuvvet kolunu ayarlayarak tork dengesini kur, kuvvet kazancını ve iş değişmezliğini ölç.',
  },
  {
    id: 'lab_enerji',
    title: 'Yay, Sarkaç & Mekanik Enerji Korunumu',
    shortTitle: 'Enerji & Yay',
    category: 'Fizik / Fen',
    kademeler: ['ortaokul', 'lise'],
    grades: '5–12. Sınıf · Fen / Fizik',
    color: '#34d399',
    subjects: ['fen', 'fizik'],
    keywords: ['kinetik', 'potansiyel', 'enerji dönüşüm', 'enerjinin korunduğ', 'yay sabiti', 'esneklik', 'dinamometre', 'sarkaç', 'mekanik', 'sürtünme', 'iş'],
    summary: 'Sarkaç ve yaylı kütlede kütle, yay sabiti ve sürtünmeyi değiştir; E_pot, E_kin ve E_ısı dönüşümünü canlı izle.',
  },
  {
    id: 'lab_elektrik',
    title: 'Elektrik Devresi & Ohm Kanunu',
    shortTitle: 'Elektrik Devresi',
    category: 'Fizik / Fen',
    kademeler: ['ilkokul', 'ortaokul', 'lise'],
    grades: '4–11. Sınıf · Fizik / Fen',
    color: '#facc15',
    subjects: ['fizik', 'fen', 'teknoloji', 'bilisim'],
    keywords: ['elektrik', 'devre', 'ampul', 'direnç', 'ohm', 'akım', 'potansiyel fark', 'elektriklenme', 'iletken', 'yük'],
    summary: 'Gerilim, direnç ve seri/paralel bağlama ile elektron akış hızını ve ampul parlaklığını gerçek zamanlı ölç.',
  },
  {
    id: 'lab_manyetizma',
    title: 'Mıknatıs, Manyetik Alan & Pusula',
    shortTitle: 'Mıknatıs',
    category: 'Fizik / Fen',
    kademeler: ['ilkokul', 'ortaokul', 'lise'],
    grades: '4–11. Sınıf · Fen / Fizik',
    color: '#ef4444',
    subjects: ['fen', 'fizik'],
    keywords: ['mıknatıs', 'kutup', 'manyetik', 'manyetizma', 'pusula', 'elektriksel alan', 'faraday'],
    summary: 'N–S çekme ve N–N itme etkileşimlerinde pusula iğnelerinin yönelimini ve manyetik alan çizgilerini canlı gözlemle.',
  },
  {
    id: 'lab_optik',
    title: 'Optik: Kırılma & Cam Prizma',
    shortTitle: 'Optik & Prizma',
    category: 'Fizik / Fen',
    kademeler: ['ilkokul', 'ortaokul', 'lise'],
    grades: '4–11. Sınıf · Fen / Fizik',
    color: '#c084fc',
    subjects: ['fen', 'fizik'],
    keywords: ['ışık', 'ışığı', 'kırılma', 'mercek', 'optik', 'ayna', 'yansıma', 'prizma', 'görme olay', 'aydınlanma'],
    summary: 'Snell Yasası ile farklı ortamlarda ışığın kırılmasını ölç, prizma modunda beyaz ışığı renk tayfına ayır.',
  },
  {
    id: 'lab_dalgalar',
    title: 'Ses & Dalga Stüdyosu',
    shortTitle: 'Dalga & Ses',
    category: 'Fizik / Fen',
    kademeler: ['ilkokul', 'ortaokul', 'lise'],
    grades: '5–12. Sınıf · Fizik / Fen / Müzik',
    color: '#22d3ee',
    subjects: ['fizik', 'fen', 'muzik'],
    keywords: ['dalga', 'ses', 'frekans', 'kırınım', 'girişim', 'periyodik hareket', 'ritim', 'müzik'],
    summary: 'Frekans, genlik ve yayılma hızını değiştirerek dalga boyu (λ = v/f) ile tanecik salınımını canlı izle.',
  },

  // Astronomi / Coğrafya (3)
  {
    id: 'lab_mevsimler',
    title: 'Mevsimler & Eksen Eğikliği',
    shortTitle: 'Mevsimler',
    category: 'Astronomi / Coğrafya',
    kademeler: ['ilkokul', 'ortaokul', 'lise'],
    grades: '4–12. Sınıf · Fen / Coğrafya',
    color: '#fbbf24',
    subjects: ['fen', 'cografya', 'sosyal'],
    keywords: ['mevsim', 'iklim', 'eksen', 'hava olay', 'dünya’nın hareket', 'dünya’nın şekli', 'klimatoloji'],
    summary: '21 Mart, 21 Haziran, 23 Eylül ve 21 Aralık konumlarıyla eksen eğikliğinin mevsimlere etkisini gözlemle.',
  },
  {
    id: 'lab_tutulma',
    title: 'Güneş Sistemi, Ay Evreleri & Tutulmalar',
    shortTitle: 'Tutulmalar & Ay',
    category: 'Astronomi / Coğrafya',
    kademeler: ['ortaokul', 'lise'],
    grades: '5–10. Sınıf · Fen / Coğrafya',
    color: '#fde047',
    subjects: ['fen', 'cografya'],
    keywords: ['tutulma', 'ay’ın evreleri', 'ay’ın özellikleri', 'güneş sistem', 'gezegen', 'tam gölge', 'uzay', 'gökyüzü'],
    summary: 'Ay’ın yörünge açısını ve 5° eğimini oynat; gölge konilerini ve Dünya’dan görünen tutulma evrelerini izle.',
  },
  {
    id: 'lab_deprem',
    title: 'Deprem, Sismik Dalgalar & Zemin Etkisi',
    shortTitle: 'Deprem & Fay',
    category: 'Astronomi / Coğrafya',
    kademeler: ['ilkokul', 'ortaokul', 'lise'],
    grades: '3–12. Sınıf · Coğrafya / Sosyal / Fen',
    color: '#f97316',
    subjects: ['cografya', 'sosyal', 'fen'],
    keywords: ['deprem', 'afet', 'tektonik', 'fay', 'kayaç', 'yer bilimc', 'doğa ve insan', 'yerküre', 'zemin', 'sismik'],
    summary: 'Büyüklük, kayalık/alüvyon zemin ve sismik izolatör seçimlerinin P/S dalgaları ile bina salınımına etkisini gör.',
  },

  // Biyoloji (4)
  {
    id: 'lab_biyoloji',
    title: 'Hücre & Sanal Mikroskop',
    shortTitle: 'Mikroskop & Hücre',
    category: 'Biyoloji',
    kademeler: ['ilkokul', 'ortaokul', 'lise'],
    grades: '3–12. Sınıf · Biyoloji / Fen',
    color: '#34d399',
    subjects: ['biyoloji', 'fen', 'hayat_bilgisi'],
    keywords: ['mikroskop', 'hücre', 'organel', 'bitki ve hayvan hücre', 'doku', 'canlılar', 'sindirim', 'dolaşım', 'hücre bölünme'],
    summary: '40×–1000× büyütme ve ince odakla bitki ve hayvan hücrelerinin canlı organellerini yakından incele.',
  },
  {
    id: 'lab_osmoz',
    title: 'Hücre Zarından Geçiş: Osmoz & Difüzyon',
    shortTitle: 'Osmoz & Zar',
    category: 'Biyoloji',
    kademeler: ['ortaokul', 'lise'],
    grades: '7–12. Sınıf · Biyoloji / Fen',
    color: '#06b6d4',
    subjects: ['biyoloji', 'fen'],
    keywords: ['osmoz', 'difüzyon', 'hücre zarı', 'zarından', 'pasif geçiş', 'homeostazi', 'geri bildirim', 'turgor', 'plazmoliz'],
    summary: 'Hipotonik, izotonik ve hipertonik ortamda suyun yarı geçirgen zardan geçişini ve turgor/plazmoliz değişimini izle.',
  },
  {
    id: 'lab_fotosentez',
    title: 'Fotosentez Hızı & O₂ Kabarcık Deneyi',
    shortTitle: 'Fotosentez',
    category: 'Biyoloji',
    kademeler: ['ortaokul', 'lise'],
    grades: '7–12. Sınıf · Fen / Biyoloji',
    color: '#22c55e',
    subjects: ['fen', 'biyoloji'],
    keywords: ['fotosentez', 'besin zincir', 'üretici', 'ekosistem', 'biyoçeşitlilik', 'solunum', 'klorofil', 'bitkilerde besin', 'tohumun çimlenme'],
    summary: 'Işık şiddeti, dalga boyu (renk), CO₂ ve sıcaklığın su bitkisinden çıkan O₂ kabarcık hızına etkisini ölç.',
  },
  {
    id: 'lab_dna',
    title: 'DNA & Genetik Çaprazlama',
    shortTitle: 'DNA & Genetik',
    category: 'Biyoloji',
    kademeler: ['ortaokul', 'lise'],
    grades: '8–12. Sınıf · Fen / Biyoloji',
    color: '#a78bfa',
    subjects: ['fen', 'biyoloji'],
    keywords: ['dna', 'nükleotid', 'nükleik', 'kromozom', 'genetik', 'kalıtım', 'replikasyon', 'eşeyli', 'gen'],
    summary: 'Dönen DNA çift sarmalında baz eşlenmesini incele ve Punnett Karesi ile genetik çaprazlama oranlarını hesapla.',
  },

  // Matematik (4)
  {
    id: 'lab_kesirler',
    title: 'Kesirler, Ondalık & Denk Kesir Atölyesi',
    shortTitle: 'Kesirler',
    category: 'Matematik',
    kademeler: ['ilkokul', 'ortaokul'],
    grades: '2–7. Sınıf · Matematik',
    color: '#38bdf8',
    subjects: ['matematik'],
    keywords: ['kesir', 'yarım', 'çeyrek', 'bütün', 'birim kesir', 'denk kesir', 'ondalık', 'yüzde', 'rasyonel', 'oran'],
    summary: 'Pay, payda ve genişletme çarpanıyla pasta modelini, denk kesir çubuğunu, sayı doğrusunu ve % karşılığını gör.',
  },
  {
    id: 'lab_matematik',
    title: 'Fonksiyon & Grafik Stüdyosu',
    shortTitle: 'Fonksiyonlar',
    category: 'Matematik',
    kademeler: ['ortaokul', 'lise'],
    grades: '8–12. Sınıf · Matematik',
    color: '#818cf8',
    subjects: ['matematik'],
    keywords: ['fonksiyon', 'doğrusal', 'parabol', 'karesel', 'polinom', 'koordinat', 'türev', 'limit', 'değişim oran', 'analitik', 'mutlak değer', 'üstel', 'logaritma', 'dizi'],
    summary: 'Parabol, sinüs ve doğrusal denklemlerin katsayılarını oynat; tepe noktası ve anlık teğet eğimini gör.',
  },
  {
    id: 'lab_trigonometri',
    title: 'Birim Çember, Dik Üçgen & Trigonometri',
    shortTitle: 'Trigonometri',
    category: 'Matematik',
    kademeler: ['ortaokul', 'lise'],
    grades: '8–12. Sınıf · Matematik / Fizik',
    color: '#a855f7',
    subjects: ['matematik', 'fizik'],
    keywords: ['trigonometri', 'sinüs', 'kosinüs', 'tanjant', 'dik üçgen', 'pisagor', 'çember', 'kiriş', 'teğet', 'açı', 'üçgen'],
    summary: 'Açıyı 0°–360° arasında döndür; birim çemberde dik üçgeni ve canlı çizilen sin/cos dalgalarını incele.',
  },
  {
    id: 'lab_olasilik',
    title: 'Olasılık & Galton Tahtası',
    shortTitle: 'Olasılık',
    category: 'Matematik',
    kademeler: ['ilkokul', 'ortaokul', 'lise'],
    grades: '4–12. Sınıf · Matematik',
    color: '#60a5fa',
    subjects: ['matematik'],
    keywords: ['olasılık', 'veri', 'istatistik', 'sayma', 'koşullu olasılık', 'kategorik', 'olayların'],
    summary: 'Galton tahtasından yüzlerce top bırakarak deneysel olasılığın teorik binom dağılımına yakınsamasını gör.',
  },

  // Bilişim / Mantık (1)
  {
    id: 'lab_mantik',
    title: 'Mantık Kapıları & Algoritma Devresi',
    shortTitle: 'Mantık Kapıları',
    category: 'Bilişim / Mantık',
    kademeler: ['ortaokul', 'lise'],
    grades: '5–10. Sınıf · Bilişim / Mat / Felsefe',
    color: '#14b8a6',
    subjects: ['bilisim', 'matematik', 'felsefe', 'teknoloji'],
    keywords: ['algoritma', 'algoritmik', 'kodlama', 'programlama', 'mantık', 'argümantasyon', 'yazılım', 'blok tabanlı', 'yapay zekâ', 'sayma strateji'],
    summary: 'AND, OR, XOR, NAND ve NOT kapılarında 0/1 sinyallerini değiştir; LED çıkışını ve doğruluk tablosunu canlı izle.',
  },

  // Sanat & Tasarım (1)
  {
    id: 'lab_renk',
    title: 'Renk Teorisi: Işık (RGB) & Boya (CMY)',
    shortTitle: 'Renk Teorisi',
    category: 'Sanat & Tasarım',
    kademeler: ['ilkokul', 'ortaokul', 'lise'],
    grades: '1–12. Sınıf · Görsel Sanatlar / Fen',
    color: '#ec4899',
    subjects: ['gorsel_sanatlar', 'fen', 'teknoloji'],
    keywords: ['renk', 'ana renk', 'ara renk', 'sıcak ve soğuk', 'zıt renk', 'ton', 'natürmort', 'kompozisyon'],
    summary: 'RGB ışık spotları ile CMY boya pigmentleri arasında geçiş yap; toplamsal ve çıkarımsal renk karışımını keşfet.',
  },
]

const free = (o) => ({ mode: 'free', keywords: [], ...o })
const FREE_LABS = [
  free({ id: 'lab_surtunme', minGrade: 8, maxGrade: 12, kademeler: ['ortaokul', 'lise'], title: 'Sürtünme Kuvveti (Serbest Mod)', shortTitle: 'Sürtünme', category: 'Fizik / Fen', grades: '8–12. Sınıf · Fizik / Fen', color: '#f59e0b', subjects: ['fizik', 'fen'], keywords: ['sürtünme', 'eğik düzlem'], summary: 'Eğik düzlemde ve yatayda yüzeyi, kütleyi, açıyı değiştir; statik ve kinetik sürtünmeyi keşfet.' }),
  free({ id: 'lab_devre', minGrade: 7, maxGrade: 12, kademeler: ['ortaokul', 'lise'], title: 'Devre & Ampermetre (Serbest Mod)', shortTitle: 'Devre', category: 'Fizik / Fen', grades: '7–12. Sınıf · Fizik / Fen', color: '#22d3ee', subjects: ['fizik', 'fen', 'teknoloji'], keywords: ['ampermetre', 'voltmetre', 'seri', 'paralel'], summary: 'Pil ve dirençlerle seri/paralel devre kur; ampermetre ve voltmetreyi bağla.' }),
  free({ id: 'lab_kimya_serbest', minGrade: 8, maxGrade: 12, kademeler: ['ortaokul', 'lise'], title: 'Alkali Metaller & Su (Serbest Mod)', shortTitle: 'Alkali (Serbest)', category: 'Kimya', grades: '8–12. Sınıf · Kimya / Fen', color: '#f472b6', subjects: ['kimya', 'fen'], summary: 'Li, Na, K, Rb, Cs suya bırak; yüzme/batma, H₂ hacmi, alev testi, fenolftalein.' }),
  free({ id: 'lab_makara', minGrade: 7, maxGrade: 12, kademeler: ['ortaokul', 'lise'], title: 'Makaralar: Palanga & Atwood (Serbest Mod)', shortTitle: 'Makaralar', category: 'Fizik / Fen', grades: '7–12. Sınıf · Fizik / Fen', color: '#a78bfa', subjects: ['fizik', 'fen'], keywords: ['makara', 'palanga'], summary: 'İp sayısı ve verimle kuvvet kazancı; Atwood makinesinde ivme.' }),
  free({ id: 'lab_serbest_dusme', minGrade: 7, maxGrade: 12, kademeler: ['ortaokul', 'lise'], title: 'Serbest Düşme (Serbest Mod)', shortTitle: 'Serbest düşme', category: 'Fizik / Fen', grades: '7–12. Sınıf · Fizik / Fen', color: '#f59e0b', subjects: ['fizik', 'fen'], keywords: ['serbest düşme', 'yerçekimi'], summary: "Dünya, Ay, Mars ve Jüpiter'de düşme; hava direnci ve v–t grafiği." }),
]
const gradeRange = (l) => {
  if (l.minGrade) return l
  const m = /(\d+)\s*[–-]\s*(\d+)/.exec(l.grades || '')
  return { ...l, minGrade: m ? +m[1] : 1, maxGrade: m ? +m[2] : 12 }
}
export const LAB_CATALOG = [...BASE_CATALOG, ...FREE_LABS].map(gradeRange)

const normText = (s) => ` ${(s || '').toLocaleLowerCase('tr')}`

const hasWord = (norm, kw) => {
  let start = 0
  while (start < norm.length) {
    const idx = norm.indexOf(kw, start)
    if (idx < 0) return false
    const prev = norm[idx - 1]
    if (!/[a-zçğıöşü]/i.test(prev)) return true
    start = idx + 1
  }
  return false
}

export const kademeOfGrade = (sinif) => {
  const n = Number(sinif)
  if (n <= 4) return 'ilkokul'
  if (n <= 8) return 'ortaokul'
  return 'lise'
}

/** Bilinen bir lab_id ise lazy bileşeni, değilse null döner. */
export const getLab = (labId) => (labId && Object.hasOwn(LABS, labId) ? LABS[labId] : null)

/** Bilinen bir lab_id ise katalog meta nesnesini, değilse null döner. */
export const getLabMeta = (labId) => (labId ? LAB_CATALOG.find((l) => l.id === labId) ?? null : null)

/** Seçili derse uygun sanal laboratuvarları döner; sinif verilirse uygun kademeyi öne sıralar. */
export const labsForSubject = (dersId, sinif = null) => {
  const list = LAB_CATALOG.filter((l) => l.subjects.includes(dersId))
  if (!sinif) return list
  const kad = kademeOfGrade(sinif)
  return [...list].sort((a, b) => Number(b.kademeler.includes(kad)) - Number(a.kademeler.includes(kad)))
}

/** Ünite adına ve dersine göre en ilgili sanal laboratuvarları döner (en fazla 2). */
export const labsForUnit = (unitTitle, dersId) => {
  const norm = normText(unitTitle)
  return LAB_CATALOG.filter((l) => l.subjects.includes(dersId))
    .map((lab) => ({ lab, score: lab.keywords.filter((kw) => hasWord(norm, kw)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((x) => x.lab)
}

/**
 * Konu adı, ders özeti ve ünite başlığına göre en uygun sanal deneyi (meta) döner.
 * Doğrudan nodeLabId varsa öncelikli olarak onu döndürür.
 * Yanlış pozitifleri önlemek için konu adı veya ders özetinde en az bir eşleşme aranır (directScore >= 2).
 */
export const labForTopic = ({ topicTitle = '', unitTitle = '', summaryText = '', dersId = '', nodeLabId = null } = {}) => {
  if (nodeLabId && Object.hasOwn(LABS, nodeLabId)) {
    return getLabMeta(nodeLabId)
  }
  const nTopic = normText(topicTitle)
  const nSummary = normText(summaryText)
  const nUnit = normText(unitTitle)
  const candidates = dersId ? LAB_CATALOG.filter((l) => l.subjects.includes(dersId)) : LAB_CATALOG

  let best = null
  for (const lab of candidates) {
    let topicHits = 0
    let summaryHits = 0
    let unitHits = 0
    for (const kw of lab.keywords) {
      if (topicTitle && hasWord(nTopic, kw)) topicHits++
      if (summaryText && hasWord(nSummary, kw)) summaryHits++
      if (unitTitle && hasWord(nUnit, kw)) unitHits++
    }
    const directScore = topicHits * 4 + summaryHits * 2
    if (directScore < 2) continue
    const total = directScore + unitHits
    if (!best || total > best.total || (total === best.total && topicHits > best.topicHits)) {
      best = { lab, total, topicHits }
    }
  }
  return best?.lab ?? null
}
