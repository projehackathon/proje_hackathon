import { cell } from '../svg/cell.js'
import { PITCH, audio, tone, verbal, visual } from './helpers.js'

const T = 'ilkokul'
const sq = (color) => cell('square', { color })
const ci = (color) => cell('circle', { color })
const arrow = (rot) => cell('arrow', { rot })

export const ilkokul = [
  // ---------------------------------------------------------------- GÖRSEL (2x2)
  visual('ilk-v1', T, 'kolay', 'Eksik parçayı bul.',
    { rows: 2, cols: 2, cells: [sq('blue'), sq('red'), ci('blue'), null] },
    [sq('red'), ci('blue'), cell('triangle', { color: 'red' }), ci('red')], 3,
    'Her satırda şekil aynı kalır; ikinci sütundaki şekil kırmızıdır. Alt satırdaki şekil daire olduğu için eksik parça kırmızı dairedir.'),
  visual('ilk-v2', T, 'kolay', 'Eksik parçada kaç daire olmalı?',
    { rows: 2, cols: 2, cells: [cell('circle', { count: 1 }), cell('circle', { count: 2 }), cell('circle', { count: 2 }), null] },
    [cell('circle', { count: 2 }), cell('circle', { count: 3 }), cell('circle', { count: 1 }), cell('circle', { count: 3, color: 'red' })], 1,
    'Sağa gidince de aşağı inince de 1 artar: üstte 1→2, solda 1→2. Bu yüzden eksik parçada 2+1 = 3 mavi daire olmalıdır. Renk hiç değişmiyor.'),
  visual('ilk-v3', T, 'orta', 'Okun yönü nasıl değişiyor? Eksik oku bul.',
    { rows: 2, cols: 2, cells: [arrow(0), arrow(90), arrow(270), null] },
    [arrow(0), arrow(180), arrow(90), arrow(270)], 0,
    'Sağdaki ok soldakinin çeyrek tur (90°) sağa dönmüş hâlidir. Sol alttaki ok sola bakıyor; çeyrek tur sağa dönerse yukarı bakar.'),
  visual('ilk-v4', T, 'orta', 'Şekilin dolgusu nasıl değişiyor? Eksik parçayı bul.',
    { rows: 2, cols: 2, cells: [cell('triangle', { fill: 'empty' }), cell('triangle', { fill: 'half' }), cell('diamond', { fill: 'empty' }), null] },
    [cell('diamond', { fill: 'full' }), cell('triangle', { fill: 'half' }), cell('diamond', { fill: 'half' }), cell('diamond', { fill: 'empty' })], 2,
    'Her satırda şekil aynı; soldaki boş, sağdaki yarım doludur. Alt satırda şekil eşkenar dörtgen olduğu için eksik parça yarım dolu eşkenar dörtgendir.'),

  // ---------------------------------------------------------------- İŞİTSEL
  audio('ilk-a1', T, 'kolay', 'Üç sesi dinle. Ses nasıl değişti?',
    { type: 'tones', tones: [tone(PITCH[1], 450), tone(PITCH[2], 450), tone(PITCH[3], 450)] },
    'Üç nota çalıyor: önce kalın, sonra daha ince, en sonda en ince ses. Sesler yükseliyor.',
    [{ contour: [3, 2, 1] }, { contour: [2, 2, 2] }, { contour: [1, 2, 3] }, { contour: [1, 3, 1] }], 2,
    'Sesler her seferinde daha ince (tiz) çıktı; çizgi yukarı doğru yükselir.'),
  audio('ilk-a2', T, 'kolay', 'Ritmi dinle. Hangi ritim çalındı? (Yüksek çubuk = ses, alçak çubuk = sessizlik)',
    { type: 'rhythm', pattern: [1, 1, 0, 1], stepMs: 300 },
    'Ritim: vur, vur, sessiz, vur.',
    [{ rhythm: [1, 0, 1, 1] }, { rhythm: [1, 1, 0, 1] }, { rhythm: [1, 1, 1, 0] }, { rhythm: [0, 1, 1, 1] }], 1,
    'Çalan ritim iki vuruş, bir sessizlik, bir vuruştur: 1-1-0-1.'),
  audio('ilk-a3', T, 'orta', 'Komutu dinle ve doğru sırayı seç.',
    { type: 'speech', text: 'Önce kırmızı daireyi, sonra mavi kareyi göster.' },
    'Komut: "Önce kırmızı daireyi, sonra mavi kareyi göster."',
    [{ cells: [ci('red'), sq('blue')] }, { cells: [sq('blue'), ci('red')] }, { cells: [sq('red'), ci('blue')] }, { cells: [ci('red'), sq('red')] }], 0,
    'Sıra önemli: önce kırmızı daire, sonra mavi kare.'),
  audio('ilk-a4', T, 'orta', 'Kaç kez ses duydun? Dikkatle say.',
    { type: 'tones', tones: [tone(392, 220, 200), tone(392, 220, 200), tone(392, 220, 200), tone(392, 220, 200)] },
    'Aynı ses 4 kez çalıyor.',
    ['5 kez', '3 kez', '6 kez', '4 kez'], 3,
    'Aynı kısa ses dört kez tekrarlandı.'),

  // ---------------------------------------------------------------- SÖZEL
  verbal('ilk-s1', T, 'kolay', 'Kuş uçar, balık ... ?', ['yüzer', 'koşar', 'öter', 'uyur'], 0,
    'Kuşun hareket biçimi uçmaktır; balığın hareket biçimi de yüzmektir (benzer ilişki).'),
  verbal('ilk-s2', T, 'kolay', 'Hangisi diğerlerinden farklıdır?', ['elma', 'armut', 'havuç', 'muz'], 2,
    'Elma, armut ve muz meyvedir; havuç sebzedir.'),
  verbal('ilk-s3', T, 'orta', 'Ali, Ayşe\'den büyük. Ayşe, Can\'dan büyük. En küçük kim?', ['Ali', 'Can', 'Ayşe', 'Hepsi aynı yaşta'], 1,
    'Ali > Ayşe > Can sıralaması çıkar; en küçük Can\'dır.'),
  verbal('ilk-s4', T, 'orta', 'Yağmur yağınca şemsiye açarız. Şemsiyeyi neden açarız?', ['ıslanmamak için', 'uyumak için', 'koşmak için', 'oyun oynamak için'], 0,
    'Cümledeki neden-sonuç ilişkisi: yağmurdan korunmak, yani ıslanmamak için.'),
]
