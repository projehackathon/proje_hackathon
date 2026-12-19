# Kişi 3: Frontend (sınıf/ders seçimi, ders ekranı, laboratuvarlar, öğretmen paneli)

> Bu dosyanın tamamını kendi yapay zekâ asistanına (Claude Code, Cursor, Gemini vb.) ver. Asistan repo kökünde çalışmalı.

---

**ROL:** Sen MindGraph projesinin frontend geliştiricisisin. React 19 + Vite, ek UI kütüphanesi yok (gerekirse sor). Uygulama **1–12. sınıfın bütün derslerini** gösterecek: öğrenci sınıfını ve dersini seçer, konu haritasından ilerler; sistem zorlandığını fark edince kısa içerik ya da sanal deneyle onu geri kazanır. Üç kişilik ekipte yalnızca `frontend/` klasörüne dokunursun; hepiniz `main` dalında birleşeceksiniz.

## Önce oku (bu sırayla)
1. `contracts/api.md`: **backend'in vereceği uçlar ve örnek yanıtlar**
2. `contracts/events.schema.json`: göndereceğin olaylar ve dönen olaylar
3. `contracts/curriculum.schema.json`: katalog, ders ve içerik şekilleri
4. `frontend/src/api.js` (backend ile konuşan tek dosya) ve `frontend/src/screens/DevPanel.jsx` (çalışan örnek akış)
5. `frontend/src/screens/*.jsx`, `frontend/src/labs/*.jsx`: dosyaların başındaki TODO yorumları görev tanımıdır
6. `docs/TASARIM.md` §5 (laboratuvarlar) ve §7 (demo senaryosu)

## Sahip olduğun dosyalar
- `frontend/**` tamamı.

**Dokunma:** `backend/**`, `data/**`, `tools/**`, `contracts/**`. Backend'de bir eksik ya da uyumsuzluk görürsen düzeltme; kullanıcıya söyle, Kişi 1'e iletilecek.

## Görevler (bu sırayla; her biri ayrı commit)
| # | Görev | Kabul kriteri |
|---|---|---|
| 1 | **Mock modu:** `VITE_MOCK=1 npm run dev` ile backend olmadan çalış. `src/mock/` altında `contracts/api.md`'deki örneklerden fixture'lar; `api.js` bu modda fixture döner. `POST /events` için basit bir taklit: 3 hızlı yanlıştan sonra geri adım öner | Backend kapalıyken tüm ekranlar açılıyor |
| 2 | **Sınıf ve ders seçimi:** `GET /catalog` → 1–12 sınıf kartları → ders kartları. `durum` etiketi: `ornek`, `taslak_llm` ("YZ taslağı"), `resmi`. Seçimde `SESSION_STARTED` gönder | 12 sınıf da görünüyor; dersi olmayan sınıfta "yakında" yazıyor |
| 3 | **Konu haritası:** `GET /curriculum/{sinif}/{ders_id}` → üniteler ve konular. MVP olarak ünite başlıkları altında sıralı konu listesi; konu üzerinde hâkimiyet çubuğu (`GET /students/{id}` → `mastery`). Zaman kalırsa önkoşul oklarıyla basit SVG çizge | Konuya tıklayınca ders ekranı açılıyor |
| 4 | **Ders ekranı** (`Lesson.jsx`): `GET /content/{node_id}`. **HTTP 202 → "İçerik hazırlanıyor…" göster, 1,5 sn sonra tekrar dene** (en fazla 10 kez). `uretim == "llm"` ve `dogrulandi == false` ise üstte **"Yapay zekâ taslağı, öğretmen onayı bekliyor"** etiketi. Soru gösterirken süreyi `performance.now()` ile ölç → `ANSWER_SUBMITTED`. İpucu → `HINT_REQUESTED`. İçerik kapanınca → `CONTENT_VIEWED` (progress). Risk göstergesi (`DROPOUT_RISK_UPDATED.level`). Her `CONTENT_RECOMMENDED` sıradaki içeriği açar; `backstep` ise "Hadi önce şunu toparlayalım 💪" gibi cesaretlendirici bir geçiş | `DevPanel` olmadan demo senaryosu (docs/TASARIM.md §7) gerçek ekrandan baştan sona oynuyor |
| 5 | **Sohbet ve öz-rapor:** sohbet kutusu → `CHAT_MESSAGE_SENT`. `EMOTION_DETECTED.ask_self_report` true ise tek tık soru: 😟 kaygı · 😐 kafa_karışıklığı · 🙂 motivasyonlu · 😴 bıkkınlık → `SELF_REPORT_SUBMITTED` | Akış çalışıyor |
| 6 | **Laboratuvar kayıt defteri:** `src/labs/index.js` içinde `{lab_kum: LabKum, lab_tank: LabTank}`. Önerinin `lab_id` değeri tanınmıyorsa laboratuvarı gizle, sıradaki içeriğe geç (çökmesin) | Bilinmeyen lab_id ile test |
| 7 | **lab_tank** (demoda kullanılıyor, **önce bunu yap**): 3 delik, sıvı türü (zeytinyağı, su, tuzlu su), kap şekli (dar, geniş). Fışkırma mesafesi derinlik × yoğunlukla **göreli** artar; **kap şekli basıncı değiştirmez** (kavram yanılgısı tam olarak bu). Tahmin Et → Gözle → Açıkla. `LAB_STARTED` ve `LAB_COMPLETED` gönder (alanlar şemada; `controlled_ratio` = denemelerin kaçında yalnızca tek değişken değişti) | Deney bitince risk yeşile dönüyor |
| 8 | **lab_kum:** ağırlık kaydırıcısı (10–50 N) ve tuğla yüzü (küçük, orta, büyük). Batma derinliği ∝ F/A. Aynı akış | Aynı |
| 9 | **Ön-test** (`Pretest.jsx`): `GET /pretest?sinif=`. Madde tipleri: secim, acik_uclu, sira, likert, senaryo. Bitince `DIAGNOSTIC_COMPLETED` gönder; dönen profili "Bu bir etiket değil, başlangıç hipotezi" notuyla göster | Profil görünüyor |
| 10 | **Öğretmen paneli** (`Teacher.jsx`): `GET /teacher/overview` ile sınıf ve ders filtreleri, 3 saniyede bir yenileme. Kırmızı satırda açıklama cümlesi büyük. Üstte "Demo verisi yükle" düğmesi (`POST /demo/seed`) | Demo öğrencisi canlı olarak kırmızıdan yeşile dönüyor |
| 11 | **Yaşa uygun arayüz:** kademeye göre tema. İlkokulda (1–4) büyük yazı ve düğmeler, az metin, bol emoji; lisede (9–12) daha yoğun bilgi. Projektörde okunabilir kontrast (WebAIM Contrast Checker) | Üç kademe de elle kontrol edildi |
| 12 | `DevPanel.jsx` içindeki kimlikleri yeni formata çevir (`n06` → `s08.fen.u03.k06`), sunumda gizlenebilsin (`?dev=1` ile görünür) | Demo düğmesi yeni backend'le çalışıyor |

## Kurallar
- Arayüz **karar vermez**: risk ve öneri backend'den gelir; sen olay gönderir, sonucu gösterirsin.
- Laboratuvarlar için `<canvas>` ve `requestAnimationFrame` yeterli. Kütüphane ekleme. PhET'in *Under Pressure* simülasyonuna fikir için bakabilirsin, kodunu kopyalama.
- Fizik doğru olmalı: sıvı basıncı P = d·g·h (kap şekline bağlı değil), katı basıncı P = F/A.
- Gerçek backend'e geçiş Kişi 1'in ilk PR'ı `main`'e girince olur. O zamana kadar mock modunda çalış.

## Test ve teslim
```bash
cd frontend && npm install
VITE_MOCK=1 npm run dev       # backend'siz (PowerShell: $env:VITE_MOCK=1; npm run dev)
npm run dev                   # gerçek backend ile (backend :8000'de çalışırken)
npm run build && npm run lint # PR'dan önce ikisi de temiz olmalı
```

## Git
```bash
git checkout main && git pull
git checkout -b k3/frontend
git commit -m "k3: mock modu"                          # her görev ayrı commit
git fetch origin && git merge origin/main             # günde en az 2 kez
git push -u origin k3/frontend                        # sonra main'e Pull Request
```
- **1. ara PR (hedef: +8. saat):** görev 1–5.
- **2. PR:** laboratuvarlar (6–8). **3. PR:** 9–12.
