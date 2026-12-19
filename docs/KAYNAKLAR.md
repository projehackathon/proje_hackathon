# İndirilen makaleler: ne anlatıyor, projede nerede kullanılır?

PDF'ler repoda tutulmuyor; hepsi DergiPark'ta açık erişimli. Tasarımdaki kaynak kodları: 01 = S1, 02 = S2, …, 09 = S9.

| Dosya | Makale | Basitçe ne anlatıyor | Projede nerede kullanırız |
|---|---|---|---|
| 01 | **Daş, Bulut Özek, Özdemir (2024)**, *How Do Students Feel in Online Learning Platforms?*, Sakarya Üni. Eğitim Dergisi | Online derste öğrencinin yüzünden yapay zekâ (CNN) ile duygusu çıkarılmış (%90 doğruluk). Ama yapay zekânın bulduğu duygu ile öğrencinin kendi söylediği duygu yalnızca %39 örtüşüyor. | **Duygu katmanının gerekçesi.** "Tek bir kaynağa güvenmiyoruz; yazdığı mesaj, davranışı ve kendi beyanını birleştiriyoruz" demek için. |
| 02 | **Ahmetoğlu & Daş (2020)**, *Türkçe Otel Yorumlarıyla Eğitilen Kelime Vektörü Modellerinin Duygu Analizi*, SDÜ FBE Dergisi | Türkçe metinden duygu analizi (Word2Vec ve RNN). | **Metinden duygu çıkarma** ("bırakacağım", "anlamıyorum"). Türkçe NLP duygu analizine doğrudan referans. |
| 03 | **Al-Saadawi & Daş (2024)**, *Multimodal Emotion Recognition using Bi-LG-GCN*, BAJECE | Metin, ses ve görüntüyü bir **çizge sinir ağı (GCN)** ile birleştirip duygu tanıma (%80 doğruluk). | **Hem duygu hem çizge.** "Farklı sinyalleri çizge yapısında birleştirmek" fikrinin akademik dayanağı. |
| 04 | **Çengiz, Elbeg, Özdem, Daş (2025)**, *Akademik Verilerin Neo4j Çizge Veritabanı ile Modellenmesi*, Fırat Müh. Bil. Dergisi | YÖK verisiyle üniversite ve akademisyen ilişkilerinin çizge veritabanında (Neo4j) modellenmesi. | **Konu haritası (müfredat çizgesi).** Konuları düğüm, ön koşulları kenar olarak tutmak için. |
| 05 | **Daş, Türkoğlu, Poyraz (2008)**, *Web Kullanım Madenciliği: Fırat Üniversitesi Örneği*, NWSA | Kullanıcıların web sitesindeki tıklama ve erişim kayıtlarından davranış çıkarılması. | **Davranış loglama katmanı** (hangi sayfada ne kadar kaldı, nerede bıraktı). |
| 06 | **Daş, Türkoğlu, Poyraz (2006)**, *Genetik Algoritma ile İnternet Erişim Kayıtlarından Bilgi Çıkarılması*, SAÜ FBE Dergisi | Log verisinden genetik algoritmayla bilgi çıkarma. | Davranış katmanı için ek referans. |
| 07 | **Daş & Türkoğlu (2009)**, *Extraction of Interesting Patterns through Association Rule Mining*, İÜ Elektrik-Elektronik Dergisi | Loglardan birliktelik kurallarıyla örüntü bulma ("A'yı yapan B'yi de yapıyor"). | **Kopma örüntüleri**, örneğin "videoyu yarıda kapatıp 3 soruyu hızlı geçen öğrenci → yüksek risk". |
| 08 | **Sülü & Daş (2022)**, *QR Algoritması Kullanarak Spektral Çizge Bölümleme*, Fırat FBE Dergisi | Bir çizgeyi benzer gruplara ayırma. | (İsteğe bağlı) Öğrencileri ya da konuları benzer kümelere ayırma. |
| 09 | **Yavuzalp & Gürol (2017)**, *E-öğrenme Ortamında Öğrenme Stillerinin Web Kullanım Madenciliği ile Analizi*, AİBÜ Eğitim Fak. Dergisi | **Fırat Eğitim Fakültesi'nden 230 öğrenci.** E-öğrenme sistemindeki davranışlardan (hangi etkinlikte ne kadar kaldı) yapay sinir ağıyla öğrenme stili tahmini. | **En doğrudan eğitim kanıtı.** "Öğrencinin platform davranışından onu tanıyabiliriz; bu Fırat'ta denendi" demek için. |

## Bulunamayanlar / düzeltmeler
- **Özal Yıldırım, "GCN ile Kişiselleştirilmiş İçerik Önerileri" (2024):** Yayımlanmış bir makale değil. Hocanın danışmanlık yaptığı bir **TÜBİTAK 2209-A lisans öğrenci projesi** ve konusu **sosyal medya** öneri sistemi, eğitim değil. İndirilecek bir PDF yok. Kaynak: https://yzvm.firat.edu.tr/tr/news-detail/23075
  - Sunumda "makale" diye değil, "hocamızın danışmanlığında yürütülen proje" diye anın. Çizge katmanı için akademik dayanak olarak 03 ve 04 daha sağlam.
- **Bihter Daş'ın makalesi metinden değil, yüz görüntüsünden** duygu tespiti yapıyor. Metinden duygu için 02 numaralı makaleyi (Resul Daş) gösterin.
- **Daş & Türkoğlu (2010)**, *Web tabanlı öğretim materyallerinin web kullanım madenciliği ile analizi* (Fırat Müh. Bil. Dergisi 22(1)): Konu olarak çok uygun, ama DergiPark'ta PDF'i yok. Yalnızca resmi olmayan bir kopya sitede (silo.tips) bulunuyor, o yüzden indirmedim.
