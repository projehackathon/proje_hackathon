// Ortaokul (5–8): 12 eşdeğer üçlü soru. Her grup aynı mantığı üç biçimde sunar (görsel / işitsel / sözel);
// öğrenci her gruptan yalnızca birini görür (bkz. index.js → questionsForTier). Böylece kanal farkı içerikten değil
// sunum biçiminden gelir. Görsel sürümde sayılar rakamla değil nokta sayısıyla gösterilir.
import { cell } from '../svg/cell.js'
import { triplet } from './helpers.js'

const T = 'ortaokul'
const pip = (n) => cell('pips', { n, color: 'blue' })
const sh = (shape, o = {}) => cell(shape, { color: 'blue', ...o })
const arrow = (rot, color = 'green') => cell('arrow', { rot, color })
const row = (cells) => ({ rows: 1, cols: cells.length, cells })

export const ortaokul = [
  // ------------------------------------------------------------------ KOLAY
  ...triplet('orta-e1', T, 'kolay',
    { prompt: 'Nokta sayıları bir kurala göre artıyor. Sıradaki kutuyu bul.', matrix: row([pip(1), pip(3), pip(5), null]),
      options: [pip(6), pip(7), pip(8), pip(9)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir dizide sayılar şöyle: bir, üç, beş. Sıradaki sayı kaç?',
      options: ['6', '7', '8', '9'] },
    { prompt: 'Dizi: 1, 3, 5, … Sıradaki sayı kaçtır?', options: ['6', '7', '8', '9'] },
    1, 'Her adımda 2 eklenir: 1, 3, 5, 7.'),

  ...triplet('orta-e2', T, 'kolay',
    { prompt: 'Şekiller bir düzenle tekrar ediyor. Sıradaki şekli bul.', matrix: row([sh('circle'), sh('square'), sh('circle'), sh('square'), null]),
      options: [sh('square'), sh('triangle'), sh('circle'), sh('diamond')] },
    { prompt: 'Dinle ve sıradaki şekli seç.', text: 'Şekiller sırayla geliyor: daire, kare, daire, kare. Sıradaki şekil hangisi?',
      options: ['Kare', 'Üçgen', 'Daire', 'Eşkenar dörtgen'] },
    { prompt: 'Şekiller sırayla: daire, kare, daire, kare, … Sıradaki şekil hangisidir?', options: ['Kare', 'Üçgen', 'Daire', 'Eşkenar dörtgen'] },
    2, 'Daire ve kare sırayla tekrar eder; kareden sonra daire gelir.'),

  ...triplet('orta-e3', T, 'kolay',
    { prompt: 'Ok her adımda aynı yöne dönüyor. Sıradaki oku bul.', matrix: row([arrow(0), arrow(90), arrow(180), null]),
      options: [arrow(0), arrow(270), arrow(90), arrow(180)] },
    { prompt: 'Dinle ve okun yönünü seç.', text: 'Bir ok önce yukarıyı, sonra sağı, sonra aşağıyı gösteriyor. Ok hep aynı yöne dönüyor. Şimdi nereyi gösterir?',
      options: ['Yukarı', 'Sol', 'Sağ', 'Aşağı'] },
    { prompt: 'Bir ok önce yukarıyı, sonra sağı, sonra aşağıyı gösteriyor ve hep aynı yöne dönüyor. Şimdi nereyi gösterir?',
      options: ['Yukarı', 'Sol', 'Sağ', 'Aşağı'] },
    1, 'Ok her adımda saat yönünde çeyrek tur döner: yukarı → sağ → aşağı → sol.'),

  ...triplet('orta-e4', T, 'kolay',
    { prompt: 'Dairelerin dolgusu bir düzenle değişiyor. Sıradakini bul.',
      matrix: row([sh('circle', { fill: 'empty' }), sh('circle', { fill: 'half' }), sh('circle', { fill: 'full' }), sh('circle', { fill: 'empty' }), sh('circle', { fill: 'half' }), null]),
      options: [sh('circle', { fill: 'empty' }), sh('circle', { fill: 'full' }), sh('circle', { fill: 'half' }), sh('circle', { fill: 'full', count: 2 })] },
    { prompt: 'Dinle ve sıradakini seç.', text: 'Daireler sırayla şöyle: boş, yarım dolu, dolu, boş, yarım dolu. Sıradaki daire nasıl olur?',
      options: ['Boş', 'Dolu', 'Yarım dolu', 'İki dolu daire'] },
    { prompt: 'Daireler sırayla: boş, yarım dolu, dolu, boş, yarım dolu, … Sıradaki daire nasıldır?',
      options: ['Boş', 'Dolu', 'Yarım dolu', 'İki dolu daire'] },
    1, 'Boş → yarım dolu → dolu üçlüsü tekrar eder; yarım doludan sonra dolu gelir.'),

  // ------------------------------------------------------------------ ORTA
  ...triplet('orta-e5', T, 'orta',
    { prompt: 'Nokta sayıları bir kurala göre değişiyor. Sıradaki kutuyu bul.', matrix: row([pip(1), pip(2), pip(4), null]),
      options: [pip(6), pip(7), pip(8), pip(10)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir dizide sayılar şöyle: bir, iki, dört. Her sayı bir öncekinden bir kurala göre elde ediliyor. Sıradaki sayı kaç?',
      options: ['6', '7', '8', '10'] },
    { prompt: 'Dizi: 1, 2, 4, … Her sayı bir öncekinden aynı kuralla elde ediliyor. Sıradaki sayı kaçtır?', options: ['6', '7', '8', '10'] },
    2, 'Her sayı bir öncekinin iki katıdır: 1, 2, 4, 8.'),

  ...triplet('orta-e6', T, 'orta',
    { prompt: 'Üç şekil sırayla tekrar ediyor. Sıradaki şekli bul.', matrix: row([sh('circle'), sh('square'), sh('triangle'), sh('circle'), sh('square'), null]),
      options: [sh('triangle'), sh('circle'), sh('square'), sh('diamond')] },
    { prompt: 'Dinle ve sıradaki şekli seç.', text: 'Şekiller sırayla: daire, kare, üçgen, daire, kare. Sıradaki şekil hangisi?',
      options: ['Üçgen', 'Daire', 'Kare', 'Eşkenar dörtgen'] },
    { prompt: 'Şekiller sırayla: daire, kare, üçgen, daire, kare, … Sıradaki şekil hangisidir?', options: ['Üçgen', 'Daire', 'Kare', 'Eşkenar dörtgen'] },
    0, 'Daire → kare → üçgen üçlüsü tekrar eder; kareden sonra üçgen gelir.'),

  ...triplet('orta-e7', T, 'orta',
    { prompt: 'Ok her adımda aynı yöne dönüyor. Sıradaki oku bul.', matrix: row([arrow(0), arrow(270), arrow(180), null]),
      options: [arrow(0), arrow(180), arrow(90), arrow(270)] },
    { prompt: 'Dinle ve okun yönünü seç.', text: 'Bir ok önce yukarıyı, sonra solu, sonra aşağıyı gösteriyor. Ok hep aynı yöne dönüyor. Şimdi nereyi gösterir?',
      options: ['Yukarı', 'Aşağı', 'Sağ', 'Sol'] },
    { prompt: 'Bir ok önce yukarıyı, sonra solu, sonra aşağıyı gösteriyor ve hep aynı yöne dönüyor. Şimdi nereyi gösterir?',
      options: ['Yukarı', 'Aşağı', 'Sağ', 'Sol'] },
    2, 'Ok her adımda saat yönünün tersine çeyrek tur döner: yukarı → sol → aşağı → sağ.'),

  ...triplet('orta-e8', T, 'orta',
    { prompt: 'Hem daire sayısı hem dolgu değişiyor. Üçüncü kutuyu bul.',
      matrix: row([sh('circle', { fill: 'empty', count: 1 }), sh('circle', { fill: 'half', count: 2 }), null]),
      options: [sh('circle', { fill: 'full', count: 3 }), sh('circle', { fill: 'half', count: 3 }), sh('circle', { fill: 'full', count: 2 }), sh('circle', { fill: 'empty', count: 3 })] },
    { prompt: 'Dinle ve üçüncü kutuyu seç.', text: 'Birinci kutuda bir boş daire, ikinci kutuda iki yarım dolu daire var. Aynı kural sürüyor. Üçüncü kutuda ne olur?',
      options: ['3 dolu daire', '3 yarım dolu daire', '2 dolu daire', '3 boş daire'] },
    { prompt: 'Birinci kutuda 1 boş daire, ikinci kutuda 2 yarım dolu daire var. Aynı kural sürerse üçüncü kutuda ne olur?',
      options: ['3 dolu daire', '3 yarım dolu daire', '2 dolu daire', '3 boş daire'] },
    0, 'Daire sayısı birer artar (1, 2, 3); dolgu boş → yarım → dolu olur. Üçüncü kutu: 3 dolu daire.'),

  ...triplet('orta-e9', T, 'orta',
    { prompt: 'Nokta sayıları bir kurala göre artıyor. Sıradaki kutuyu bul.', matrix: row([pip(2), pip(5), pip(8), null]),
      options: [pip(10), pip(11), pip(12), pip(13)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir dizide sayılar şöyle: iki, beş, sekiz. Sıradaki sayı kaç?',
      options: ['10', '11', '12', '13'] },
    { prompt: 'Dizi: 2, 5, 8, … Sıradaki sayı kaçtır?', options: ['10', '11', '12', '13'] },
    1, 'Her adımda 3 eklenir: 2, 5, 8, 11.'),

  // ------------------------------------------------------------------ ZOR
  ...triplet('orta-e10', T, 'zor',
    { prompt: 'Her satır ve her sütunda üç şekil de bir kez bulunur. Eksik parçayı bul.',
      matrix: { rows: 3, cols: 3, cells: [sh('circle'), sh('square'), sh('triangle'), sh('square'), sh('triangle'), sh('circle'), sh('triangle'), sh('circle'), null] },
      options: [sh('circle'), sh('triangle'), sh('diamond'), sh('square')] },
    { prompt: 'Dinle ve boşluğa gelecek şekli seç.',
      text: 'Üç satırlık bir tablo düşün. Birinci satır: daire, kare, üçgen. İkinci satır: kare, üçgen, daire. Üçüncü satır: üçgen, daire ve bir boşluk. Her satırda ve her sütunda her şekil bir kez var. Boşluğa ne gelir?',
      options: ['Daire', 'Üçgen', 'Eşkenar dörtgen', 'Kare'] },
    { prompt: 'Bir tabloda 1. satır: daire, kare, üçgen; 2. satır: kare, üçgen, daire; 3. satır: üçgen, daire, ?. Her satırda ve sütunda her şekil bir kez bulunur. Boşluğa ne gelir?',
      options: ['Daire', 'Üçgen', 'Eşkenar dörtgen', 'Kare'] },
    3, 'Son satırda üçgen ve daire var; eksik olan karedir. Son sütunda da üçgen ve daire olduğu için kare doğrulanır.'),

  ...triplet('orta-e11', T, 'zor',
    { prompt: 'Nokta sayıları arasındaki fark her adımda değişiyor. Sıradaki kutuyu bul.', matrix: row([pip(1), pip(2), pip(4), pip(7), null]),
      options: [pip(9), pip(10), pip(12), pip(11)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir dizide sayılar şöyle: bir, iki, dört, yedi. Aradaki fark her adımda değişiyor. Sıradaki sayı kaç?',
      options: ['9', '10', '12', '11'] },
    { prompt: 'Dizi: 1, 2, 4, 7, … Aradaki fark her adımda değişiyor. Sıradaki sayı kaçtır?', options: ['9', '10', '12', '11'] },
    3, 'Farklar 1, 2, 3 diye artıyor; sıradaki fark 4: 7 + 4 = 11.'),

  ...triplet('orta-e12', T, 'zor',
    { prompt: 'Okun hem yönü hem rengi bir kurala göre değişiyor. Sıradaki oku bul.',
      matrix: row([arrow(0, 'blue'), arrow(90, 'red'), arrow(180, 'blue'), null]),
      options: [arrow(270, 'blue'), arrow(270, 'red'), arrow(90, 'red'), arrow(0, 'red')] },
    { prompt: 'Dinle ve sıradaki oku seç.',
      text: 'Bir ok her adımda saat yönünde çeyrek tur dönüyor, rengi de mavi ve kırmızı diye sırayla değişiyor. Önce mavi ok yukarıyı, sonra kırmızı ok sağı, sonra mavi ok aşağıyı gösteriyor. Sıradaki ok nasıldır?',
      options: ['Mavi, solu gösterir', 'Kırmızı, solu gösterir', 'Kırmızı, sağı gösterir', 'Kırmızı, yukarıyı gösterir'] },
    { prompt: 'Bir ok her adımda saat yönünde çeyrek tur dönüyor; rengi mavi ve kırmızı diye sırayla değişiyor. Mavi-yukarı, kırmızı-sağ, mavi-aşağı, … Sıradaki ok nasıldır?',
      options: ['Mavi, solu gösterir', 'Kırmızı, solu gösterir', 'Kırmızı, sağı gösterir', 'Kırmızı, yukarıyı gösterir'] },
    1, 'Yön: yukarı → sağ → aşağı → sol. Renk: mavi → kırmızı → mavi → kırmızı. Sıradaki: kırmızı ve sola bakan ok.'),
].flat()
