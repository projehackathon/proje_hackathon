# Kalite ve arayüz iyileştirmeleri

İlk sürümde tespit edilen sorunlar ve çözümleri. Tasarım kararları araştırmaya dayanır (aşağıda kaynaklar).

## 1. Konu adları → kısa başlıklar
**Sorun:** Konu adı olarak MEB kazanım cümleleri kullanılıyordu ("Nükleotid, gen, DNA ve kromozom kavramlarını açıklayarak bu kavramlar arasında ilişki kurar"). 5.210 konunun 1.645'i 60 karakterden uzundu.

**Çözüm:**
- Her konuya kısa bir `baslik` alanı eklendi ("DNA ve Genetik Kod"). Başlıklar `tools/konu_basliklari.py` ile ders başına tek LLM isteğinde üretildi: 127 ders, 5.210 başlık.
- Kazanım cümlesi (`ad`) değişmedi; arayüzde başlığın altında açıklama olarak gösteriliyor.
- Backend'de öneriler, gerekçeler ve öğretmen paneli `graph.display_name()` kullanıyor.

## 2. Soru kalitesi (`backend/app/content/generator.py`)
**Sorunlar:**
- Prompt 4 satırdı; sınıf düzeyine göre ayar yoktu.
- Açıklama yoktu.
- LLM'in tipik hataları yakalanmıyordu: Türkçe karaktersiz metin, başka soruya ait açıklama, birbiriyle çelişen soru metni ("özdeş ama kütleleri farklı").

**Çözüm:**
- **Sınıf profilleri:** 1–4 (3 şık, en fazla 15 kelime, somut örnekler) · 5–8 (LGS tarzı bağlam ve tablo yorumu, 4 şık) · 9–12 (YKS tarzı, çok adımlı, öncüllü).
- **Her soruda** `aciklama` (neden doğru, en yaygın yanlış neden yanlış) ve `bilissel` düzeyi var. Arayüz yanlış cevaptan sonra "Neden?" bölümünü gösteriyor (Duolingo'nun *Explain My Answer* özelliği gibi).
- **Kod tarafında kalite kuralları** (`soru_kalitesi`):
  - öz-değerlendirme / meta soru ("anladın mı")
  - "hepsi / hiçbiri" şıkları
  - aynı şıklar
  - doğru şıkkın belirgin uzun olması
  - sözel cevabın soru metninde geçmesi
  - tüm doğru cevapların aynı harf olması
  - Türkçe karakterlerin hiç kullanılmaması
  - süre sınırlarının dışına çıkılması
- **Bağımsız çözücü** (`verify`): İkinci bir LLM çağrısı, soruları **cevap anahtarını görmeden** çözer.
  - Bulduğu cevap anahtarla uyuşmazsa ya da bir çelişki bildirirse taslak gerekçesiyle reddedilir; en fazla 3 deneme yapılır.
  - Açıklama başka bir sorunun sayılarından söz ediyorsa yine reddedilir.
- **Yedek içerik dürüst:** Eskiden "Evet, anladım / Biraz anladım" şıklı sahte sorular dönüyordu. Artık yalnızca kazanımdan kurulan bir özet dönüyor (**sahte soru yok**); arayüz "sorular hazırlanıyor" diyor.
- **8. sınıf Fen** (demo dersi) yeni üretici ile yeniden üretildi (`tools/icerik_yenile.py`). Basınç ünitesinin demo konularına (k03, k06) açıklamaları elle yazıldı; zayıf çeldiriciler gerçek kavram yanılgılarıyla değiştirildi.

## 3. Ön-test: derse ve sınıfa özel (`backend/app/content/pretest.py`)
**Sorun:** Yalnızca 3 genel bant vardı ve sorular emoji bulmacalarıydı ("● ▲ ● ? sırada ne var"). 8. sınıf Fen'e giren öğrenciye Fen sorulmuyordu.

**Çözüm:** IXL tanı testindeki "öğretmeden önce yokla" yaklaşımı.
- `GET /pretest?sinif=8&ders_id=fen`: dersin baş, orta ve son ünitelerinin kazanımlarından **6 bilgi maddesi** (3 görsel, 3 sözel; 2 kolay, 2 orta, 2 zor) ve bandın **3 duyuşsal maddesi**.
- **Görsel maddelerde veri yapısal:** LLM tabloyu ayrı bir `veri` alanında verir, kod soru metnine ekler, arayüz gerçek bir HTML tablosu çizer. Önceki denemede model "Tablo: … verilmiştir" deyip veriyi yazmıyordu.
- Aynı bağımsız çözücü kullanılıyor. Puanlama kural tabanlı; LLM seviyeye karar vermiyor, yalnızca maddeyi yazıyor.
- Üretim bir kez yapılıp önbelleğe yazılıyor, böylece öğrencinin gördüğü ve puanlanan maddeler hep aynı. 8. sınıf Fen ön-testi internetsiz demo için repoda (`data/ontest/s08.fen.json`).

## 4. Arayüz: Kişi 3'ün "Kitabım" tasarımı + yeni özellikler
Kişi 3'ün koyu temalı Kitabım arayüzü (XP, seri, 4 yeni laboratuvar) esas alındı; ilk denememizdeki Tailwind arayüzü bırakıldı. Üstüne eklenenler: kısa konu başlığı (kazanım altta), yanlış cevapta "Neden?" açıklaması, tablo gösterimi, derse özel ön-test (202 bekleme). Aşağıdaki maddeler Tailwind sürümünü anlatır, artık geçerli değildir (tarihçe için bırakıldı).
- **Tanıtım sayfası:** ürün ne yapar, nasıl çalışır; sayılar canlı katalogdan.
- **Sınıf seçimi:** kademe kademe (ilkokul turuncu, ortaokul indigo, lise zümrüt); ders kartlarında derse özel ikon ve renk.
- **Öğrenme yolu:** her ünite bir bölüm, her konu bir durak; Khan Academy'deki gibi ustalık halkaları. Kısa başlık büyük, kazanım altta.
- **Ders oynatıcı:** adım ilerleme çubuğu, büyük şık düğmeleri, cevaptan sonra "Neden?" açıklaması, ipucu.
  - **Uyarlama görünür:** "Senin için ayarlandı: …", "Destek modu". Araştırmaya göre görünmez uyarlama kullanıcı güvenini düşürüyor.
  - Ham risk sayıları öğrenciye gösterilmiyor (yalnızca `?dev=1`).
- **Öğretmen paneli:** özet kartları, önce açıklanabilir uyarılar, sonra tüm sınıf.
- **Yaşa uygun:** ilkokulda daha büyük yazı ve sıcak renk.
- Kişi 3'ün ders mantığı aynen korundu: içerik bekleme ve yeniden deneme, olay gönderme, öneri paketi. Laboratuvarlar `.lab-scope` içinde eski sınıflarla çalışmaya devam ediyor.

## Kaynaklar
- Duolingo UX incelemesi: https://www.925studios.co/blog/duolingo-design-breakdown
- Oyunlaştırma, Octalysis (Brilliant, Khan, Duolingo): https://yukaichou.com/gamification-examples/10-best-gamification-education-apps/
- Uyarlanabilir öğrenme platformları karşılaştırması (Khan ustalık, Duolingo zorluk ayarı): https://mindstamp.com/blog/adaptive-learning-examples
- Khan Academy / Coursera / Codecademy UX çalışması, "görünmez yapay zekâ" sorunu: https://www.frontiersin.org/journals/computer-science/articles/10.3389/fcomp.2025.1672081/full
- IXL tanı testi yaklaşımı: https://flintk12.com/compare/personalized-learning-platforms-for-k12
- Uyarlanabilir yerleştirme tasarımı (puanlama kural tabanlı, LLM yalnızca metin yazar): https://github.com/AyalewGM/ai-tutor/issues/6
- UI yığını için referans şablon (kod kopyalanmadı): https://github.com/Rafay-Rehman/lms-learning-management-template
