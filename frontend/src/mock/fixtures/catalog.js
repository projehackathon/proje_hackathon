// Mock katalog: contracts/api.md'deki örnek şekle uyar. 2 ve 3. sınıf bilerek boş ("yakında" testi).
const d = (ders_id, ders_adi, durum, unite_sayisi, konu_sayisi) => ({ ders_id, ders_adi, durum, unite_sayisi, konu_sayisi })

export const CATALOG = {
  siniflar: [
    { sinif: 1, kademe: 'ilkokul', dersler: [d('turkce', 'Türkçe', 'taslak_llm', 8, 40), d('matematik', 'Matematik', 'taslak_llm', 4, 24), d('hayat_bilgisi', 'Hayat Bilgisi', 'taslak_llm', 6, 30)] },
    { sinif: 2, kademe: 'ilkokul', dersler: [] },
    { sinif: 3, kademe: 'ilkokul', dersler: [] },
    { sinif: 4, kademe: 'ilkokul', dersler: [d('turkce', 'Türkçe', 'taslak_llm', 8, 40), d('fen', 'Fen Bilimleri', 'taslak_llm', 6, 28)] },
    { sinif: 5, kademe: 'ortaokul', dersler: [d('matematik', 'Matematik', 'taslak_llm', 6, 36), d('fen', 'Fen Bilimleri', 'taslak_llm', 7, 35)] },
    { sinif: 6, kademe: 'ortaokul', dersler: [d('sosyal', 'Sosyal Bilgiler', 'taslak_llm', 7, 30)] },
    { sinif: 7, kademe: 'ortaokul', dersler: [d('fen', 'Fen Bilimleri', 'resmi', 7, 38)] },
    { sinif: 8, kademe: 'ortaokul', dersler: [d('fen', 'Fen Bilimleri', 'ornek', 1, 12), d('matematik', 'Matematik', 'taslak_llm', 10, 44), d('ingilizce', 'İngilizce', 'taslak_llm', 10, 30)] },
    { sinif: 9, kademe: 'lise', dersler: [d('fizik', 'Fizik', 'taslak_llm', 5, 25), d('kimya', 'Kimya', 'taslak_llm', 4, 20), d('biyoloji', 'Biyoloji', 'taslak_llm', 3, 18)] },
    { sinif: 10, kademe: 'lise', dersler: [d('tarih', 'Tarih', 'taslak_llm', 6, 30)] },
    { sinif: 11, kademe: 'lise', dersler: [d('cografya', 'Coğrafya', 'taslak_llm', 5, 26)] },
    { sinif: 12, kademe: 'lise', dersler: [d('matematik', 'Matematik', 'taslak_llm', 6, 40)] },
  ],
}
