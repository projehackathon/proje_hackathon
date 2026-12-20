// İlkokul (1–4): 12 eşdeğer üçlü soru. Her grup aynı mantığı üç biçimde sunar (görsel / işitsel / sözel);
// öğrenci her gruptan yalnızca birini görür. Sayılar küçük (en çok 10), cümleler kısa.
import { cell } from '../svg/cell.js'
import { triplet } from './helpers.js'

const T = 'ilkokul'
const pip = (n) => cell('pips', { n, color: 'blue' })
const sh = (shape, o = {}) => cell(shape, { color: 'blue', ...o })
const arrow = (rot) => cell('arrow', { rot, color: 'green' })
const row = (cells) => ({ rows: 1, cols: cells.length, cells })

export const ilkokul = [
  // ------------------------------------------------------------------ KOLAY
  ...triplet('ilk-e1', T, 'kolay',
    { prompt: 'Noktalar birer birer artıyor. Sıradaki kutuyu bul.', matrix: row([pip(1), pip(2), pip(3), null]),
      options: [pip(3), pip(4), pip(5), pip(6)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir, iki, üç. Sonra hangi sayı gelir?', options: ['3', '4', '5', '6'] },
    { prompt: '1, 2, 3, … Sonra hangi sayı gelir?', options: ['3', '4', '5', '6'] },
    1, 'Sayılar birer artar: 1, 2, 3, 4.'),

  ...triplet('ilk-e2', T, 'kolay',
    { prompt: 'Şekiller sırayla geliyor. Sıradaki şekli bul.', matrix: row([sh('circle'), sh('square'), sh('circle'), null]),
      options: [sh('circle'), sh('square'), sh('triangle'), sh('diamond')] },
    { prompt: 'Dinle ve sıradaki şekli seç.', text: 'Daire, kare, daire. Sonra hangi şekil gelir?', options: ['Daire', 'Kare', 'Üçgen', 'Eşkenar dörtgen'] },
    { prompt: 'Daire, kare, daire, … Sonra hangi şekil gelir?', options: ['Daire', 'Kare', 'Üçgen', 'Eşkenar dörtgen'] },
    1, 'Daire ve kare sırayla gelir; daireden sonra kare gelir.'),

  ...triplet('ilk-e3', T, 'kolay',
    { prompt: 'Renkler sırayla değişiyor. Sıradakini bul.',
      matrix: row([sh('circle', { color: 'blue' }), sh('circle', { color: 'red' }), sh('circle', { color: 'blue' }), null]),
      options: [sh('square', { color: 'red' }), sh('circle', { color: 'blue' }), sh('circle', { color: 'red' }), sh('square', { color: 'blue' })] },
    { prompt: 'Dinle ve sıradakini seç.', text: 'Mavi daire, kırmızı daire, mavi daire. Sonra ne gelir?',
      options: ['Kırmızı kare', 'Mavi daire', 'Kırmızı daire', 'Mavi kare'] },
    { prompt: 'Mavi daire, kırmızı daire, mavi daire, … Sonra ne gelir?', options: ['Kırmızı kare', 'Mavi daire', 'Kırmızı daire', 'Mavi kare'] },
    2, 'Şekil hep daire; renk mavi ve kırmızı diye sırayla değişir. Maviden sonra kırmızı daire gelir.'),

  ...triplet('ilk-e4', T, 'kolay',
    { prompt: 'Noktalar birer birer azalıyor. Sıradaki kutuyu bul.', matrix: row([pip(5), pip(4), pip(3), null]),
      options: [pip(2), pip(1), pip(3), pip(4)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Beş, dört, üç. Sonra hangi sayı gelir?', options: ['2', '1', '3', '4'] },
    { prompt: '5, 4, 3, … Sonra hangi sayı gelir?', options: ['2', '1', '3', '4'] },
    0, 'Sayılar birer azalır: 5, 4, 3, 2.'),

  ...triplet('ilk-e5', T, 'kolay',
    { prompt: 'Kare sayısı birer artıyor. Sıradaki kutuyu bul.', matrix: row([sh('square', { count: 1 }), sh('square', { count: 2 }), null]),
      options: [sh('square', { count: 2 }), sh('circle', { count: 3 }), sh('square', { count: 1 }), sh('square', { count: 3 })] },
    { prompt: 'Dinle ve sıradakini seç.', text: 'Bir kare, iki kare. Sonra ne gelir?', options: ['2 kare', '3 daire', '1 kare', '3 kare'] },
    { prompt: '1 kare, 2 kare, … Sonra ne gelir?', options: ['2 kare', '3 daire', '1 kare', '3 kare'] },
    3, 'Şekil hep kare, sayısı birer artar: 1, 2, 3 kare.'),

  // ------------------------------------------------------------------ ORTA
  ...triplet('ilk-e6', T, 'orta',
    { prompt: 'Noktalar ikişer artıyor. Sıradaki kutuyu bul.', matrix: row([pip(2), pip(4), pip(6), null]),
      options: [pip(7), pip(8), pip(9), pip(10)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'İki, dört, altı. Sonra hangi sayı gelir?', options: ['7', '8', '9', '10'] },
    { prompt: '2, 4, 6, … Sonra hangi sayı gelir?', options: ['7', '8', '9', '10'] },
    1, 'Sayılar ikişer artar: 2, 4, 6, 8.'),

  ...triplet('ilk-e7', T, 'orta',
    { prompt: 'Ok hep aynı yöne dönüyor. Sıradaki oku bul.', matrix: row([arrow(0), arrow(90), arrow(180), null]),
      options: [arrow(0), arrow(90), arrow(270), arrow(180)] },
    { prompt: 'Dinle ve okun yönünü seç.', text: 'Ok önce yukarıyı, sonra sağı, sonra aşağıyı gösteriyor. Şimdi nereyi gösterir?',
      options: ['Yukarı', 'Sağ', 'Sol', 'Aşağı'] },
    { prompt: 'Ok önce yukarıyı, sonra sağı, sonra aşağıyı gösteriyor. Şimdi nereyi gösterir?', options: ['Yukarı', 'Sağ', 'Sol', 'Aşağı'] },
    2, 'Ok saat yönünde döner: yukarı, sağ, aşağı, sol.'),

  ...triplet('ilk-e8', T, 'orta',
    { prompt: 'Üç şekil sırayla geliyor. Sıradaki şekli bul.', matrix: row([sh('circle'), sh('square'), sh('triangle'), sh('circle'), null]),
      options: [sh('triangle'), sh('square'), sh('circle'), sh('diamond')] },
    { prompt: 'Dinle ve sıradaki şekli seç.', text: 'Daire, kare, üçgen, daire. Sonra hangi şekil gelir?', options: ['Üçgen', 'Kare', 'Daire', 'Eşkenar dörtgen'] },
    { prompt: 'Daire, kare, üçgen, daire, … Sonra hangi şekil gelir?', options: ['Üçgen', 'Kare', 'Daire', 'Eşkenar dörtgen'] },
    1, 'Daire, kare, üçgen sırası tekrar eder; daireden sonra kare gelir.'),

  ...triplet('ilk-e9', T, 'orta',
    { prompt: 'Dairelerin içi sırayla doluyor. Sıradakini bul.',
      matrix: row([sh('circle', { fill: 'empty' }), sh('circle', { fill: 'half' }), sh('circle', { fill: 'full' }), sh('circle', { fill: 'empty' }), null]),
      options: [sh('circle', { fill: 'full' }), sh('circle', { fill: 'empty' }), sh('circle', { fill: 'half' }), sh('circle', { fill: 'empty', count: 2 })] },
    { prompt: 'Dinle ve sıradakini seç.', text: 'Boş daire, yarım dolu daire, dolu daire, boş daire. Sonra ne gelir?',
      options: ['Dolu daire', 'Boş daire', 'Yarım dolu daire', 'İki boş daire'] },
    { prompt: 'Boş daire, yarım dolu daire, dolu daire, boş daire, … Sonra ne gelir?', options: ['Dolu daire', 'Boş daire', 'Yarım dolu daire', 'İki boş daire'] },
    2, 'Boş, yarım dolu, dolu sırası tekrar eder; boştan sonra yarım dolu gelir.'),

  ...triplet('ilk-e10', T, 'orta',
    { prompt: 'Noktalar üçer artıyor. Sıradaki kutuyu bul.', matrix: row([pip(1), pip(4), pip(7), null]),
      options: [pip(8), pip(9), pip(10), pip(11)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir, dört, yedi. Sonra hangi sayı gelir?', options: ['8', '9', '10', '11'] },
    { prompt: '1, 4, 7, … Sonra hangi sayı gelir?', options: ['8', '9', '10', '11'] },
    2, 'Sayılar üçer artar: 1, 4, 7, 10.'),

  // ------------------------------------------------------------------ ZOR
  ...triplet('ilk-e11', T, 'zor',
    { prompt: 'Hem şekil hem renk sırayla değişiyor. Sıradakini bul.',
      matrix: row([sh('circle', { color: 'blue' }), sh('square', { color: 'red' }), sh('circle', { color: 'blue' }), null]),
      options: [sh('square', { color: 'blue' }), sh('circle', { color: 'red' }), sh('square', { color: 'red' }), sh('circle', { color: 'blue' })] },
    { prompt: 'Dinle ve sıradakini seç.', text: 'Mavi daire, kırmızı kare, mavi daire. Sonra ne gelir?',
      options: ['Mavi kare', 'Kırmızı daire', 'Kırmızı kare', 'Mavi daire'] },
    { prompt: 'Mavi daire, kırmızı kare, mavi daire, … Sonra ne gelir?', options: ['Mavi kare', 'Kırmızı daire', 'Kırmızı kare', 'Mavi daire'] },
    2, 'Mavi daire ve kırmızı kare sırayla gelir; mavi daireden sonra kırmızı kare gelir.'),

  ...triplet('ilk-e12', T, 'zor',
    { prompt: 'Noktalar her seferinde iki katına çıkıyor. Sıradaki kutuyu bul.', matrix: row([pip(1), pip(2), pip(4), null]),
      options: [pip(6), pip(8), pip(5), pip(7)] },
    { prompt: 'Dinle ve sıradaki sayıyı seç.', text: 'Bir, iki, dört. Her sayı bir öncekinin iki katı. Sonra hangi sayı gelir?', options: ['6', '8', '5', '7'] },
    { prompt: '1, 2, 4, … Her sayı bir öncekinin iki katıdır. Sonra hangi sayı gelir?', options: ['6', '8', '5', '7'] },
    1, 'Her sayı bir öncekinin iki katı: 1, 2, 4, 8.'),
].flat()
