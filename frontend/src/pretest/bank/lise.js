import { cell } from '../svg/cell.js'
import { audio, tone, verbal, visual } from './helpers.js'

const T = 'lise'
const SHAPES = ['circle', 'square', 'triangle']
const FILLS = ['empty', 'half', 'full']
const grid = (fn) => Array.from({ length: 9 }, (_, i) => fn(Math.floor(i / 3), i % 3))
const withLast = (fn) => grid(fn).map((c, i) => (i === 8 ? null : c))

// Çok kurallı 3x3: şekil = satır, adet = sütun, dolgu = (satır+sütun) mod 3
const m1 = (r, c) => cell(SHAPES[r], { count: c + 1, fill: FILLS[(r + c) % 3], color: 'blue' })
// Ok: açı = sütun*45 + satır*90, dolgu = satır
const m2 = (r, c) => cell('arrow', { rot: (c * 45 + r * 90) % 360, fill: FILLS[r], color: 'green' })
// Ok: adet = satır+1, açı = sütun*90, dolgu = sütun
const m4 = (r, c) => cell('arrow', { count: r + 1, rot: c * 90, fill: FILLS[c], color: 'red' })

// Küp kuleleri: ızgara = üstten bakış, sayı = kule yüksekliği (satır = derinlik, sütun = soldan sağa)
const H = [[1, 2, 0], [3, 1, 2], [0, 1, 1]]
const colMax = [0, 1, 2].map((c) => Math.max(...H.map((row) => row[c])))
const rowMax = H.map((row) => Math.max(...row))
const colSum = [0, 1, 2].map((c) => H.reduce((a, row) => a + row[c], 0))
const colMin = [0, 1, 2].map((c) => Math.min(...H.map((row) => row[c])))
const bars = (heights) => cell('bars', { heights })

export const lise = [
  // ---------------------------------------------------------------- GÖRSEL
  visual('lise-v1', T, 'orta', 'Şekil, adet ve dolgu birlikte değişiyor. Eksik parçayı bul.',
    { rows: 3, cols: 3, cells: withLast(m1) },
    [cell('triangle', { count: 3, fill: 'full' }), cell('triangle', { count: 2, fill: 'half' }), m1(2, 2), cell('square', { count: 3, fill: 'half' })], 2,
    'Üç kural: (1) şekil satırı belirler (daire, kare, üçgen); (2) adet sütunu belirler (1, 2, 3); (3) dolgu (satır+sütun) mod 3 ile döner: boş, yarım, dolu. Son hücre: üçgen, 3 adet, (2+2) mod 3 = 1 → yarım dolu.'),
  visual('lise-v2', T, 'zor', 'Ok hem dönüyor hem dolgusu değişiyor. Eksik oku bul.',
    { rows: 3, cols: 3, cells: withLast(m2) },
    [cell('arrow', { rot: 225, fill: 'full', color: 'green' }), cell('arrow', { rot: 315, fill: 'full', color: 'green' }), cell('arrow', { rot: 270, fill: 'half', color: 'green' }), m2(2, 2)], 3,
    'Sütundan sütuna ok 45° döner; her satır 90° ileride başlar. Dolgu satırı belirler (boş, yarım, dolu). Son hücre: 2×45° + 2×90° = 270° ve satır 3 olduğu için dolu.'),
  visual('lise-v3', T, 'zor', 'Soldaki ızgara küp kulelerinin ÜSTTEN görünüşüdür; sayılar kule yüksekliğidir (üst satır arka, alt satır ön). Ön taraftan (alt kenardan) bakınca soldan sağa görünen kule yükseklikleri hangisidir?',
    { rows: 1, cols: 1, cells: [cell('heights', { heights: H })], max: 200 },
    [bars(colSum), bars(colMax), bars(rowMax), bars(colMin)], 1,
    'Önden bakınca her sütunda ardı ardına dizilmiş kulelerin en yükseği görünür. Sütun en büyükleri: 1-3-0 → 3, 2-1-1 → 2, 0-2-1 → 2; görünüş 3, 2, 2 olur.'),
  visual('lise-v4', T, 'orta', 'Adet, açı ve dolgu üç ayrı kurala uyuyor. Eksik parçayı bul.',
    { rows: 3, cols: 3, cells: withLast(m4) },
    [m4(2, 2), cell('arrow', { count: 3, rot: 180, fill: 'half', color: 'red' }), cell('arrow', { count: 2, rot: 180, fill: 'full', color: 'red' }), cell('arrow', { count: 3, rot: 90, fill: 'full', color: 'red' })], 0,
    'Satır adeti belirler (1, 2, 3 ok); sütun hem açıyı (0°, 90°, 180°) hem dolguyu (boş, yarım, dolu) belirler. Son hücre: 3 ok, 180°, dolu.'),

  // ---------------------------------------------------------------- İŞİTSEL
  audio('lise-a1', T, 'zor', 'Dinle ve sorunun cevabını seç.',
    { type: 'speech', text: 'Bir kütüphanede üç kişi sırayla kitap aldı. Selin, Ali\'den önce geldi. Mert en son geldi. Ali kaçıncı sırada geldi?' },
    '"Bir kütüphanede üç kişi sırayla kitap aldı. Selin, Ali\'den önce geldi. Mert en son geldi. Ali kaçıncı sırada geldi?"',
    ['1. sırada', '3. sırada', '2. sırada', 'Bilinemez'], 2,
    'Mert 3. sırada; Selin Ali\'den önce geldiğine göre sıra Selin (1.), Ali (2.), Mert (3.).'),
  audio('lise-a2', T, 'zor', 'Ses örüntüsünü dinle. Sıradaki ses ne olmalı?',
    { type: 'tones', tones: [tone(440, 150), tone(440, 150), tone(440, 450), tone(440, 150), tone(440, 150), tone(440, 450), tone(440, 150), tone(440, 150)] },
    'Örüntü: kısa, kısa, uzun, kısa, kısa, uzun, kısa, kısa. Sıradaki ses?',
    ['Kısa bir ses', 'Uzun bir ses', 'Önce kısa sonra uzun ses', 'Sessizlik'], 1,
    'Örüntü "kısa-kısa-uzun" üçlüsüdür ve tekrar eder. Son iki ses kısa olduğuna göre sıradaki uzun olmalıdır.'),
  audio('lise-a3', T, 'orta', 'Sayıları dinle. Küçükten büyüğe sıraladığında ORTADAKİ sayı kaçtır?',
    { type: 'speech', text: 'Sekiz. Üç. Altı. Bir. Beş.' },
    'Duyulan sayılar: 8, 3, 6, 1, 5.',
    ['6', '5', '3', '8'], 1,
    'Küçükten büyüğe: 1, 3, 5, 6, 8. Ortadaki (3.) sayı 5\'tir.'),
  audio('lise-a4', T, 'zor', 'Dinle ve sorunun cevabını seç.',
    { type: 'speech', text: 'Dört arkadaş yarıştı. Deniz, Efe\'yi geçti ama Gül\'ü geçemedi. Hira en sonda bitirdi. Efe kaçıncı oldu?' },
    '"Dört arkadaş yarıştı. Deniz, Efe\'yi geçti ama Gül\'ü geçemedi. Hira en sonda bitirdi. Efe kaçıncı oldu?"',
    ['3.', '2.', '4.', '1.'], 0,
    'Gül, Deniz\'den; Deniz, Efe\'den önde; Hira son. Sıra: Gül, Deniz, Efe, Hira. Efe 3. olmuştur.'),

  // ---------------------------------------------------------------- SÖZEL
  verbal('lise-s1', T, 'orta', 'Termometre : sıcaklık = barometre : ?', ['rüzgâr', 'nem', 'basınç', 'yağış'], 2,
    'Termometre sıcaklığı ölçer; barometre de atmosfer basıncını ölçer (ölçüm aracı : ölçülen büyüklük).'),
  verbal('lise-s2', T, 'orta', 'Tüm kediler memelidir. Hiçbir memeli sürüngen değildir. Bu iki öncüle göre kesin olarak hangisi söylenebilir?', ['Bazı kediler sürüngendir', 'Tüm sürüngenler kedidir', 'Bazı memeliler kedi değildir', 'Hiçbir kedi sürüngen değildir'], 3,
    'Kediler memeli kümesinin içinde, memeliler ise sürüngenlerle kesişmez; dolayısıyla kediler de sürüngenlerle kesişmez. Diğer seçenekler öncüllerden çıkarılamaz ya da çelişir.'),
  verbal('lise-s3', T, 'zor', '"Bütün başarılı öğrenciler düzenli çalışır." önermesine mantıksal olarak EŞDEĞER olan hangisidir?', ['Düzenli çalışan herkes başarılıdır.', 'Düzenli çalışmayan hiçbir öğrenci başarılı değildir.', 'Başarılı olmayan öğrenciler düzenli çalışmaz.', 'Bazı düzenli çalışanlar başarılıdır.'], 1,
    '"A ise B" önermesinin eşdeğeri karşıt-evriğidir: "B değilse A değildir". Yani düzenli çalışmayan başarılı olamaz. Diğerleri ters (karşıt) ya da başka önermelerdir.'),
  verbal('lise-s4', T, 'zor', '"Bu ürünü ünlü sporcular kullanıyor, bu yüzden en iyi üründür." Bu argümandaki temel mantık hatası nedir?', ['Otoriteye başvuru: kanıt yerine ünlülerin kullanması gösterilmiş', 'Dairesel akıl yürütme', 'Yanlış ikilem', 'Hatalı genelleme'], 0,
    'Ürünün kalitesi için ölçülebilir bir kanıt yerine ünlü kişilerin kullandığı gösteriliyor; bu otoriteye (ünlüye) başvuru hatasıdır.'),
]
