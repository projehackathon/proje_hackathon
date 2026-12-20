// Lise (9–12): 12 eşdeğer üçlü soru. Her grup aynı mantığı üç biçimde sunar (görsel / işitsel / sözel);
// öğrenci her gruptan yalnızca birini görür. Kurallar daha soyut: kareler, Fibonacci, değişen işlemler, çok özellikli örüntüler.
import { cell } from '../svg/cell.js'
import { triplet } from './helpers.js'

const T = 'lise'
const pip = (n) => cell('pips', { n, color: 'blue' })
const sh = (shape, o = {}) => cell(shape, { color: 'blue', ...o })
const arrow = (rot, o = {}) => cell('arrow', { rot, color: 'green', ...o })
const row = (cells) => ({ rows: 1, cols: cells.length, cells })

export const lise = [
  // ------------------------------------------------------------------ KOLAY
  ...triplet('lise-e1', T, 'kolay',
    { prompt: 'Nokta sayıları bir kurala göre artıyor. Sıradaki kutuyu bul.', matrix: row([pip(1), pip(4), pip(9), null]),
      options: [pip(12), pip(14), pip(16), pip(15)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir dizide sayılar şöyle: bir, dört, dokuz. Sıradaki sayı kaç?', options: ['12', '14', '16', '15'] },
    { prompt: 'Dizi: 1, 4, 9, … Sıradaki sayı kaçtır?', options: ['12', '14', '16', '15'] },
    2, 'Sayılar ardışık tam sayıların kareleridir: 1², 2², 3², 4² = 16.'),

  ...triplet('lise-e2', T, 'kolay',
    { prompt: 'Nokta sayıları her adımda aynı kuralla azalıyor. Sıradaki kutuyu bul.', matrix: row([pip(16), pip(8), pip(4), null]),
      options: [pip(1), pip(2), pip(3), pip(0)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir dizide sayılar şöyle: on altı, sekiz, dört. Sıradaki sayı kaç?', options: ['1', '2', '3', '0'] },
    { prompt: 'Dizi: 16, 8, 4, … Sıradaki sayı kaçtır?', options: ['1', '2', '3', '0'] },
    1, 'Her sayı bir öncekinin yarısıdır: 16, 8, 4, 2.'),

  ...triplet('lise-e3', T, 'kolay',
    { prompt: 'Şekil ve dolgu birlikte bir düzenle değişiyor. Sıradakini bul.',
      matrix: row([sh('circle', { fill: 'empty' }), sh('circle'), sh('square', { fill: 'empty' }), sh('square'), sh('triangle', { fill: 'empty' }), null]),
      options: [sh('triangle', { fill: 'empty' }), sh('square'), sh('triangle'), sh('circle')] },
    { prompt: 'Dinle ve sıradakini seç.', text: 'Boş daire, dolu daire, boş kare, dolu kare, boş üçgen. Sıradaki şekil nedir?',
      options: ['Boş üçgen', 'Dolu kare', 'Dolu üçgen', 'Dolu daire'] },
    { prompt: 'Boş daire, dolu daire, boş kare, dolu kare, boş üçgen, … Sıradaki şekil nedir?',
      options: ['Boş üçgen', 'Dolu kare', 'Dolu üçgen', 'Dolu daire'] },
    2, 'Her şekil önce boş, sonra dolu gelir; boş üçgenden sonra dolu üçgen gelir.'),

  // ------------------------------------------------------------------ ORTA
  ...triplet('lise-e4', T, 'orta',
    { prompt: 'Her kutudaki nokta sayısı bir kurala göre oluşuyor. Sıradaki kutuyu bul.', matrix: row([pip(1), pip(1), pip(2), pip(3), pip(5), null]),
      options: [pip(7), pip(8), pip(9), pip(10)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir dizide sayılar şöyle: bir, bir, iki, üç, beş. Sıradaki sayı kaç?', options: ['7', '8', '9', '10'] },
    { prompt: 'Dizi: 1, 1, 2, 3, 5, … Sıradaki sayı kaçtır?', options: ['7', '8', '9', '10'] },
    1, 'Her sayı kendinden önceki iki sayının toplamıdır (Fibonacci): 3 + 5 = 8.'),

  ...triplet('lise-e5', T, 'orta',
    { prompt: 'Ok her adımda aynı açıyla dönüyor. Sıradaki oku bul.', matrix: row([arrow(0), arrow(45), arrow(90), arrow(135), null]),
      options: [arrow(180), arrow(225), arrow(90), arrow(135)] },
    { prompt: 'Dinle ve okun yönünü seç.',
      text: 'Bir ok önce yukarıyı, sonra sağ üst çaprazı, sonra sağı, sonra sağ alt çaprazı gösteriyor. Şimdi nereyi gösterir?',
      options: ['Aşağı', 'Sol alt çapraz', 'Sağ', 'Sağ alt çapraz'] },
    { prompt: 'Bir ok önce yukarıyı, sonra sağ üst çaprazı, sonra sağı, sonra sağ alt çaprazı gösteriyor. Şimdi nereyi gösterir?',
      options: ['Aşağı', 'Sol alt çapraz', 'Sağ', 'Sağ alt çapraz'] },
    0, 'Ok her adımda saat yönünde 45° (sekizde bir tur) döner: 0°, 45°, 90°, 135°, 180° = aşağı.'),

  ...triplet('lise-e6', T, 'orta',
    { prompt: 'Şekil ve sayı birlikte bir döngü oluşturuyor. Sıradaki kutuyu bul.',
      matrix: row([sh('circle', { count: 1 }), sh('square', { count: 2 }), sh('triangle', { count: 3 }), sh('circle', { count: 1 }), sh('square', { count: 2 }), null]),
      options: [sh('square', { count: 3 }), sh('triangle', { count: 2 }), sh('triangle', { count: 1 }), sh('triangle', { count: 3 })] },
    { prompt: 'Dinle ve sıradakini seç.', text: 'Bir daire, iki kare, üç üçgen, bir daire, iki kare. Sıradaki kutuda ne var?',
      options: ['3 kare', '2 üçgen', '1 üçgen', '3 üçgen'] },
    { prompt: '1 daire, 2 kare, 3 üçgen, 1 daire, 2 kare, … Sıradaki kutuda ne vardır?', options: ['3 kare', '2 üçgen', '1 üçgen', '3 üçgen'] },
    3, '"1 daire, 2 kare, 3 üçgen" üçlüsü tekrar eder; 2 kareden sonra 3 üçgen gelir.'),

  ...triplet('lise-e7', T, 'orta',
    { prompt: 'Nokta sayıları iki işlemin sırayla uygulanmasıyla değişiyor. Sıradaki kutuyu bul.', matrix: row([pip(2), pip(4), pip(3), pip(6), pip(5), null]),
      options: [pip(9), pip(10), pip(11), pip(12)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir dizide sayılar şöyle: iki, dört, üç, altı, beş. Sıradaki sayı kaç?', options: ['9', '10', '11', '12'] },
    { prompt: 'Dizi: 2, 4, 3, 6, 5, … Sıradaki sayı kaçtır?', options: ['9', '10', '11', '12'] },
    1, 'Sırayla "iki ile çarp" ve "bir çıkar" uygulanır: 2→4→3→6→5→10.'),

  ...triplet('lise-e8', T, 'orta',
    { prompt: 'Satırlarda dolgu, sütunlarda daire sayısı değişiyor. Eksik parçayı bul.',
      matrix: { rows: 3, cols: 3, cells: ['empty', 'half', 'full'].flatMap((f, r) => [1, 2, 3].map((n, c) => (r === 2 && c === 2 ? null : sh('circle', { fill: f, count: n })))) },
      options: [sh('circle', { fill: 'full', count: 2 }), sh('circle', { fill: 'half', count: 3 }), sh('circle', { fill: 'full', count: 3 }), sh('circle', { fill: 'empty', count: 3 })] },
    { prompt: 'Dinle ve eksik parçayı seç.',
      text: 'Üç satır ve üç sütunlu bir tablo düşün. Birinci satırdaki daireler boş, ikincidekiler yarım dolu, üçüncüdekiler dolu. Birinci sütunda bir, ikincide iki, üçüncüde üç daire var. Sağ alt köşede ne olur?',
      options: ['2 dolu daire', '3 yarım dolu daire', '3 dolu daire', '3 boş daire'] },
    { prompt: 'Bir tabloda satırlar boş, yarım dolu ve dolu dairelerden; sütunlar 1, 2 ve 3 daireden oluşur. Sağ alt köşede (3. satır, 3. sütun) ne olur?',
      options: ['2 dolu daire', '3 yarım dolu daire', '3 dolu daire', '3 boş daire'] },
    2, 'Üçüncü satır dolu, üçüncü sütun 3 daire: sağ alt köşe 3 dolu daire.'),

  // ------------------------------------------------------------------ ZOR
  ...triplet('lise-e9', T, 'zor',
    { prompt: 'Nokta sayıları arasındaki fark her adımda değişiyor. Sıradaki kutuyu bul.', matrix: row([pip(1), pip(2), pip(4), pip(7), pip(11), null]),
      options: [pip(14), pip(15), pip(16), pip(13)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir dizide sayılar şöyle: bir, iki, dört, yedi, on bir. Sıradaki sayı kaç?', options: ['14', '15', '16', '13'] },
    { prompt: 'Dizi: 1, 2, 4, 7, 11, … Sıradaki sayı kaçtır?', options: ['14', '15', '16', '13'] },
    2, 'Farklar 1, 2, 3, 4 diye artar; sıradaki fark 5: 11 + 5 = 16.'),

  ...triplet('lise-e10', T, 'zor',
    { prompt: 'Her satır ve her sütunda üç şekil de bir kez bulunur. Eksik parçayı bul.',
      matrix: { rows: 3, cols: 3, cells: [sh('diamond'), sh('circle'), sh('triangle'), sh('triangle'), sh('diamond'), sh('circle'), sh('circle'), sh('triangle'), null] },
      options: [sh('circle'), sh('triangle'), sh('square'), sh('diamond')] },
    { prompt: 'Dinle ve boşluğa gelecek şekli seç.',
      text: 'Üç satırlık bir tablo düşün. Birinci satır: eşkenar dörtgen, daire, üçgen. İkinci satır: üçgen, eşkenar dörtgen, daire. Üçüncü satır: daire, üçgen ve bir boşluk. Her satırda ve sütunda her şekil bir kez var. Boşluğa ne gelir?',
      options: ['Daire', 'Üçgen', 'Kare', 'Eşkenar dörtgen'] },
    { prompt: 'Bir tabloda 1. satır: eşkenar dörtgen, daire, üçgen; 2. satır: üçgen, eşkenar dörtgen, daire; 3. satır: daire, üçgen, ?. Her satırda ve sütunda her şekil bir kez bulunur. Boşluğa ne gelir?',
      options: ['Daire', 'Üçgen', 'Kare', 'Eşkenar dörtgen'] },
    3, 'Son satırda daire ve üçgen var, eksik olan eşkenar dörtgendir. Son sütunda üçgen ve daire olduğu için doğrulanır.'),

  ...triplet('lise-e11', T, 'zor',
    { prompt: 'Okların yönü, rengi ve sayısı birlikte değişiyor. Sıradaki kutuyu bul.',
      matrix: row([arrow(0, { color: 'blue', count: 1 }), arrow(90, { color: 'red', count: 2 }), arrow(180, { color: 'blue', count: 1 }), null]),
      options: [arrow(270, { color: 'red', count: 1 }), arrow(270, { color: 'red', count: 2 }), arrow(270, { color: 'blue', count: 2 }), arrow(90, { color: 'red', count: 2 })] },
    { prompt: 'Dinle ve sıradaki kutuyu seç.',
      text: 'Oklar her adımda saat yönünde çeyrek tur dönüyor. Renk mavi ve kırmızı, sayı bir ve iki diye sırayla değişiyor. Önce bir mavi ok yukarıyı, sonra iki kırmızı ok sağı, sonra bir mavi ok aşağıyı gösteriyor. Sıradaki kutuda ne var?',
      options: ['1 kırmızı ok, sola', '2 kırmızı ok, sola', '2 mavi ok, sola', '2 kırmızı ok, sağa'] },
    { prompt: 'Oklar her adımda saat yönünde çeyrek tur döner; renk mavi-kırmızı, sayı 1-2 diye sırayla değişir. 1 mavi ok yukarı, 2 kırmızı ok sağa, 1 mavi ok aşağı, … Sıradaki kutuda ne vardır?',
      options: ['1 kırmızı ok, sola', '2 kırmızı ok, sola', '2 mavi ok, sola', '2 kırmızı ok, sağa'] },
    1, 'Yön: yukarı → sağ → aşağı → sol. Renk ve sayı birlikte değişir (1 mavi / 2 kırmızı). Sıradaki: 2 kırmızı ok, sola.'),

  ...triplet('lise-e12', T, 'zor',
    { prompt: 'Nokta sayıları özel bir sayı grubundan sırayla seçilmiş. Sıradaki kutuyu bul.', matrix: row([pip(2), pip(3), pip(5), pip(7), pip(11), null]),
      options: [pip(12), pip(13), pip(14), pip(15)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir dizide sayılar şöyle: iki, üç, beş, yedi, on bir. Sıradaki sayı kaç?', options: ['12', '13', '14', '15'] },
    { prompt: 'Dizi: 2, 3, 5, 7, 11, … Sıradaki sayı kaçtır?', options: ['12', '13', '14', '15'] },
    1, 'Bunlar sırayla asal sayılardır (yalnızca 1\'e ve kendisine bölünür); 11\'den sonraki asal 13.'),
].flat()
