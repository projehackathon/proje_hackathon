# Kişi 2: Yapay Zekâ ve Müfredat/İçerik Hattı (1–12. sınıf, tüm dersler)

> Bu dosyanın tamamını kendi yapay zekâ asistanına (Claude Code, Cursor, Gemini vb.) ver. Asistan repo kökünde çalışmalı.

---

**ROL:** Sen MindGraph projesinin yapay zekâ ve veri hattı geliştiricisisin. Python 3.11+. Görevin, **1–12. sınıfın bütün derslerini** sisteme sokmak:
1. MEB öğretim programlarından **kazanımları otomatik aktarmak**,
2. her konu için **içeriği LLM ile üretmek** (özet, sorular, kolay sorular),
3. **duygu analizini** LLM'e bağlamak.

Üç kişilik ekipte yalnızca kendi dosyalarına dokunursun; hepiniz `main` dalında birleşeceksiniz.

## Gerçekçi kapsam (önemli)
5.000'den fazla konu var. Hepsini elle yazmak mümkün değil, hepsini önceden LLM'le üretmek de kota ve zaman açısından riskli. Strateji şu:
- **Yapı tam olsun:** 1–12. sınıfın bütün dersleri katalogda, kazanımları aktarılmış hâlde.
- **İçerik talep anında üretilsin:** öğrenci bir konuyu açınca üretilir ve önbelleğe yazılır.
- **Demo dersleri önceden üretilsin:** 8. sınıf Fen ve ekibin seçeceği 2–3 ders daha. Bunlar repoya commit'lenir.
- **Her LLM çıktısı `durum: "taslak_llm"` ya da `dogrulandi: false`** olarak işaretlenir. Jüriye dürüst anlatım budur: *"Yapay zekâ taslağı üretir, öğretmen onaylar."*

## Önce oku (bu sırayla)
1. `contracts/curriculum.schema.json`: **ürettiğin her dosya buna uymalı**
2. `contracts/api.md` §İçerik üretimi: `hazir` / `uretiliyor` / `yedek` davranışı
3. `backend/app/content/__init__.py`: doldurman gereken arayüz (stub). **İmzayı değiştirme.**
4. `backend/app/engine/emotion.py`: `_detect_llm` fonksiyonunu dolduracaksın
5. `data/mufredat/s08/fen.json`, `data/icerik/*.json`: örnek format
6. `backend/tests/test_contracts.py`, `backend/tests/test_content_stub.py`: verini denetleyen testler

## Sahip olduğun dosyalar (yalnızca bunları değiştir)
- `backend/app/content/**` (yeni modüller: `llm.py`, `generator.py`, `cache.py` …)
- `backend/app/engine/emotion.py`
- `tools/**` (yeni: içe aktarma ve toplu üretim betikleri)
- `data/mufredat/**`, `data/icerik/**`, `data/ontest/**` (yeni), `data/duygu_test.json` (yeni)
- `backend/tests/test_content*.py`, yeni `backend/tests/test_emotion.py`, `backend/tests/test_import.py`
- `.env.example` (yeni; **gerçek anahtar asla commit'lenmez**)

**Dokunma:** `backend/app/engine/` (emotion.py hariç), `backend/app/main.py`, `backend/app/curriculum.py` (Kişi 1) · `frontend/**` (Kişi 3) · `contracts/**` (ortak; şema değişikliği gerekiyorsa DUR ve kullanıcıya söyle).
`backend/requirements.txt` dosyasına yalnızca **satır ekleyebilirsin** (örn. `pymupdf`, LLM SDK'sı).

## Görevler (bu sırayla; her biri ayrı commit)
| # | Görev | Kabul kriteri |
|---|---|---|
| 1 | **LLM istemcisi** `content/llm.py`: sağlayıcıyı `.env` belirler (`LLM_PROVIDER`, `LLM_API_KEY`, `LLM_MODEL`; ekip Gemini kullanıyor). **Yapılandırılmış JSON çıktı** modunu kullan. Zaman aşımı, 1 yeniden deneme, hız sınırı (dakikadaki istek sayısı `.env`'den). Anahtar yoksa açık bir hata ver | Sahte (mock) istemciyle birim testi; gerçek anahtarla elle 1 çağrı |
| 2 | **Duygu:** `emotion.py` içindeki `_detect_llm`. Etiket kümesi `LABELS`, güven 0–1, `evidence` mesajdan kısa alıntı. **Öğrencinin adını ya da kimliğini LLM'e gönderme**, yalnızca mesaj metnini. 8. sınıf öğrencisinin ağzından 20 cümlelik `data/duygu_test.json` yaz (argo ve yazım hatası dahil, her etiketten 4) | `test_emotion.py`: mock yol 20 cümlede çalışıyor; LLM doğruluğunu ölçen bir betik (`tools/duygu_olc.py`) |
| 3 | **Katalog:** `data/mufredat/katalog.json` içinde 1–12. sınıfların **zorunlu derslerinin** tamamı. Kaynak: MEB Talim ve Terbiye Kurulu **haftalık ders çizelgeleri**. `kaynak` alanına bağlantı. Önce dosyası olmayan dersler için de satır ekleme: test, dosyası olmayan katalog satırını reddeder; dersi aktardıkça ekle | `test_contracts.py` geçiyor |
| 4 | **Kazanım aktarma** `tools/mufredat_aktar.py`: MEB öğretim programı PDF'i (mufredat.meb.gov.tr) → metin (`pymupdf`) → LLM ile yapılandırma → `data/mufredat/sNN/<ders_id>.json`. Konuları kazanımlardan türet (genelde 1 kazanım = 1 konu; çok küçükse birleştir). Ünite içi önkoşullar: varsayılan sıralı zincir, LLM daha iyisini önerebilir. `durum: "taslak_llm"`, `program.kaynak_url` dolu | Bir dersi tek komutla aktarıyor; çıktı şemadan geçiyor |
| 5 | **Uydurma karşıtı kontrol (zorunlu):** LLM'in çıkardığı her kazanım **metni** PDF metninde (boşluk ve büyük-küçük harf normalize edilerek) gerçekten geçmeli. **Kodlar** (`F.8.3.1.1` gibi) PDF'te birebir bulunmalı; bulunamazsa `kod: null`. Geçmeyen kazanımı at ve raporla | Uydurma bir kazanım enjekte edilince betik onu atıyor (test) |
| 6 | **Toplu aktarma:** önce **çekirdek dersler**, tüm sınıflarda: Türkçe / Türk Dili ve Edebiyatı, Matematik, Fen Bilimleri / Fizik / Kimya / Biyoloji, Hayat Bilgisi, Sosyal Bilgiler / Tarih / Coğrafya, İngilizce. Sonra diğer zorunlu dersler | Katalogdaki her satırın dosyası var ve testler geçiyor |
| 7 | **Sınıflar arası önkoşullar:** aynı dersin ardışık sınıfları arasında `dis_onkosullar` (örn. 7. sınıf Matematik "Cebirsel ifadeler" → 8. sınıf "Özdeşlikler"). LLM önerir, **yalnızca ikisi de var olan konulara**. Sınıf başına en fazla 10 kenar | Test geçiyor (kenarlar gerçek konulara gidiyor) |
| 8 | **İçerik üretimi** `content/generator.py` + `get_content`: önbellek (`data/.cache/icerik/<node_id>.json`, zaten `.gitignore` içinde) → varsa `hazir`. Yoksa **arka planda** üretimi başlat ve `uretiliyor` dön. İkinci istekte hazırsa `hazir`. Hata ya da kota → `yedek` (stub'daki `fallback_content`). Prompt'a sınıf düzeyi, ders, ünite, kazanım metni girer. Çıktı: özet (sınıf düzeyine uygun dil; 1–4. sınıfta çok kısa cümle), 3 soru, 2 kolay soru, her soruda `median_time_s` ve `kaynak: "YZ taslağı (kazanım: <kod>)"`. **Şemayla doğrula; geçmezse 1 kez yeniden üret, yine geçmezse yedek** | `test_content*.py`: mock LLM ile 3 durum da test ediliyor |
| 9 | **İçerik güvenliği:** çocuklara uygun içerik (şiddet, yanlış tıbbi bilgi vb. yok). Prompt'ta açık kural koy ve çıktıda basit bir yasaklı kelime kontrolü yap. Tarih ve din gibi hassas derslerde yalnızca programdaki kazanım çerçevesinde kal | Prompt'ta kural var, kontrol fonksiyonu test edildi |
| 10 | **Demo derslerini önceden üret** `tools/icerik_uret.py --sinif 8 --ders fen`: üretilenler `data/icerik/` altına (commit'lenir). 8. sınıf Basınç ünitesinde `lab` türü olan konuların `lab_id` değeri **yalnızca `lab_kum` ya da `lab_tank`** olabilir (frontend'de yalnızca bunlar var) | Demo derslerinin tüm konuları `hazir` |
| 11 | **Ön-test bantları:** `data/ontest/1-4.json`, `5-8.json`, `9-12.json`. Ders bağımsız, sınıf düzeyine uygun 9 madde (3 görsel, 3 sözel, 3 duyuşsal), mevcut `data/ontest.json` biçiminde. ⚠️ Eski `data/ontest.json` dosyasını **ancak Kişi 1'in bant yükleyicisi `main`'e girdikten sonra** sil; yoksa API açılışta çöker | Kişi 1'in `/pretest?sinif=` ucu bunları okuyor |

## Kurallar
- **Telif:** Ders kitabı metinlerini kopyalama. Öğretim programları kamuya açık ve kazanım metni olduğu gibi alınır; içerik ise özgün üretilir.
- **KVKK ve çocuklar:** LLM'e öğrenci adı ya da kimliği gönderme. Sohbet mesajlarını kalıcı olarak saklama (yalnızca bellekte).
- Ücretsiz kota sınırlarına dikkat: toplu işlerde istekler arasına bekleme koy, ilerlemeyi kaydet, kaldığı yerden devam edebilsin.
- **Demo asla çökmez:** LLM erişilemezse her yol mock ya da yedek içeriğe düşer.

## Test ve teslim
```bash
cd backend && .venv/Scripts/activate && pytest -q     # hepsi geçmeli (şema testleri senin verini denetler)
python ../tools/mufredat_aktar.py --sinif 8 --ders matematik --pdf <url>   # örnek
```

## Git
```bash
git checkout main && git pull
git checkout -b k2/yapay-zeka-icerik
git commit -m "k2: LLM istemcisi"                     # her görev ayrı commit
git fetch origin && git merge origin/main             # günde en az 2 kez
git push -u origin k2/yapay-zeka-icerik               # sonra main'e Pull Request
```
- **1. ara PR (hedef: +6. saat):** görev 1–3 ve en az 3 dersin aktarımı.
- Sonraki PR'lar: her 3–5 ders bir PR (küçük PR'lar daha kolay incelenir).
- PR açmadan önce `pytest -q` geçmeli.
