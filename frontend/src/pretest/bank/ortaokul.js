import { cell } from '../svg/cell.js'
import { audio, verbal, visual } from './helpers.js'

const T = 'ortaokul'
const sh = (shape) => cell(shape, { color: 'blue' })
const arrow = (rot) => cell('arrow', { rot, color: 'green' })
const dots = (marks) => cell('dots', { marks, color: 'amber' })
const xor = (a, b) => a.map((x, i) => (x !== b[i] ? 1 : 0))
const A = [[1, 1, 0, 0], [1, 0, 0, 1], [0, 1, 1, 0]]
const B = [[0, 1, 1, 0], [1, 1, 0, 0], [0, 0, 1, 1]]

export const ortaokul = [
  // ---------------------------------------------------------------- GÖRSEL (3x3 Raven tarzı)
  visual('orta-v1', T, 'orta', 'Her satır ve her sütunda üç şekil de bir kez bulunur. Eksik parçayı bul.',
    { rows: 3, cols: 3, cells: [sh('circle'), sh('square'), sh('triangle'), sh('square'), sh('triangle'), sh('circle'), sh('triangle'), sh('circle'), null] },
    [sh('square'), sh('circle'), sh('triangle'), sh('diamond')], 0,
    'Latin kare kuralı: her satırda ve sütunda daire, kare ve üçgen birer kez geçer. Son satırda üçgen ve daire var, eksik olan karedir.'),
  visual('orta-v2', T, 'orta', 'Oklar her adımda aynı miktar dönüyor. Eksik oku bul.',
    { rows: 3, cols: 3, cells: [arrow(0), arrow(90), arrow(180), arrow(90), arrow(180), arrow(270), arrow(180), arrow(270), null] },
    [arrow(90), arrow(0), arrow(180), arrow(270)], 1,
    'Sağa gidildikçe ok 90° (çeyrek tur) saat yönünde döner; her satır bir öncekinden 90° ileride başlar. Son satır 180°, 270° ile devam ettiği için eksik ok 360° = 0° (yukarı) olur.'),
  visual('orta-v3', T, 'zor', 'Üçüncü sütun, ilk iki sütundaki noktalardan nasıl oluşuyor? Eksik parçayı bul.',
    { rows: 3, cols: 3, cells: A.flatMap((a, r) => [dots(a), dots(B[r]), r < 2 ? dots(xor(a, B[r])) : null]) },
    [dots([0, 1, 1, 1]), dots([0, 0, 1, 0]), dots(B[2]), dots(xor(A[2], B[2]))], 3,
    'Üçüncü sütun, ilk ikisinin "farklı olduğu" yerleri doldurur (XOR): iki sütunda aynı olan nokta boş kalır, yalnızca birinde dolu olan nokta dolu olur. Son satırda sonuç: boş, dolu, boş, dolu.'),
  visual('orta-v4', T, 'kolay', 'Satırlarda dolgu, sütunlarda daire sayısı değişiyor. Eksik parçayı bul.',
    { rows: 3, cols: 3, cells: ['empty', 'half', 'full'].flatMap((f, r) => [1, 2, 3].map((n, c) => (r === 2 && c === 2 ? null : cell('circle', { fill: f, count: n })))) },
    [cell('circle', { fill: 'full', count: 2 }), cell('circle', { fill: 'half', count: 3 }), cell('circle', { fill: 'full', count: 3 }), cell('circle', { fill: 'empty', count: 3 })], 2,
    'Soldan sağa daire sayısı 1, 2, 3 artar; yukarıdan aşağı dolgu boş, yarım, dolu olur. Sağ alt köşe: 3 daire ve dolu.'),

  // ---------------------------------------------------------------- İŞİTSEL
  audio('orta-a1', T, 'orta', 'Sayıları dinle ve duyduğun sırayla seç.',
    { type: 'speech', text: 'Dört. Dokuz. İki. Yedi.' },
    'Duyulan sayılar: 4, 9, 2, 7.',
    ['4 9 7 2', '4 2 9 7', '4 9 2 7', '9 4 2 7'], 2,
    'Sayılar çalındığı sıra ile 4-9-2-7 idi.'),
  audio('orta-a2', T, 'zor', 'Sayıları dinle ve TERS sırayla seç (sondan başa).',
    { type: 'speech', text: 'Üç. Sekiz. Bir. Altı.' },
    'Duyulan sayılar: 3, 8, 1, 6.',
    ['6 8 1 3', '3 8 1 6', '1 6 8 3', '6 1 8 3'], 3,
    'Sayılar 3-8-1-6 şeklinde çalındı; tersten okunursa 6-1-8-3 olur.'),
  audio('orta-a3', T, 'orta', 'İki ritmi dinle. Ritimler arasında nasıl bir ilişki var?',
    { type: 'rhythm2', a: [1, 0, 1, 1, 0, 1], b: [1, 0, 1, 0, 1, 1], stepMs: 240 },
    'Birinci ritim: vur, sessiz, vur, vur, sessiz, vur. İkinci ritim: vur, sessiz, vur, sessiz, vur, vur.',
    ['İkisi aynı ritimde', 'İkincisi daha hızlı çalındı', 'Ritimler farklı', 'Birincisi daha yavaş çalındı'], 2,
    'Hız aynıdır ama dördüncü ve beşinci adımlar yer değiştirmiştir; ritim deseni farklıdır.'),
  audio('orta-a4', T, 'kolay', 'Dinle ve sorunun cevabını seç.',
    { type: 'speech', text: 'Bugün cuma. Toplantı, bugünden üç gün sonra yapılacak. Toplantı hangi gün?' },
    '"Bugün cuma. Toplantı, bugünden üç gün sonra yapılacak. Toplantı hangi gün?"',
    ['Pazartesi', 'Pazar', 'Salı', 'Cumartesi'], 0,
    'Cumadan sonra: cumartesi (1), pazar (2), pazartesi (3). Toplantı pazartesi günüdür.'),

  // ---------------------------------------------------------------- SÖZEL
  verbal('orta-s1', T, 'kolay', 'Kalem : yazmak = makas : ?', ['kâğıt', 'keskin', 'terzi', 'kesmek'], 3,
    'Kalem yazmak için kullanılan araçtır; makas da kesmek için kullanılır (araç : işlev).'),
  verbal('orta-s2', T, 'orta', 'Tarlalar kuruyup bitkiler solmuş, çiftçiler gökyüzüne umutla bakıyordu. Bu cümlede hangi sorun anlatılıyor?', ['Sel', 'Kuraklık', 'Deprem', 'Fırtına'], 1,
    'Kuruyan tarlalar ve yağmur beklentisi (gökyüzüne umutla bakma) kuraklığa işaret eder.'),
  verbal('orta-s3', T, 'orta', 'A, B\'den önce gelir. C, A\'dan önce gelir. D, B\'den sonra gelir. Doğru sıralama hangisidir?', ['A-C-B-D', 'B-A-C-D', 'C-A-B-D', 'C-B-A-D'], 2,
    'C → A (C, A\'dan önce), A → B (A, B\'den önce), B → D (D, B\'den sonra): C-A-B-D.'),
  verbal('orta-s4', T, 'zor', 'Üç kutudan yalnızca birinde altın var. Kutu 1: "Altın bu kutuda." Kutu 2: "Altın bu kutuda değil." Kutu 3: "Altın 1. kutuda değil." Yalnızca bir ifade doğrudur. Altın hangi kutuda?', ['1. kutu', '3. kutu', 'Belirlenemez', '2. kutu'], 3,
    'Altın 1. kutuda olsa iki ifade doğru olur (K1 ve K2); 3. kutuda olsa yine iki ifade doğru olur (K2 ve K3). Yalnızca altın 2. kutudaysa tek ifade (K3) doğrudur.'),
]
