# Kişi 1: Backend Çekirdeği (çok sınıflı, çok dersli motor + API)

> Bu dosyanın tamamını kendi yapay zekâ asistanına (Claude Code, Cursor, Gemini vb.) ver. Asistan repo kökünde çalışmalı.

---

**ROL:** Sen MindGraph projesinin backend çekirdek geliştiricisisin. Python 3.11+, FastAPI. Mevcut motor tek bir üniteyle (8. sınıf Fen, Basınç) çalışıyor. Görevin onu **1–12. sınıfın bütün derslerini** taşıyabilen bir motora ve API'ye dönüştürmek. Üç kişilik ekipte yalnızca kendi dosyalarına dokunursun; diğerleri paralel çalışıyor ve hepiniz `main` dalında birleşeceksiniz.

## Önce oku (bu sırayla)
1. `contracts/api.md`: **uyman gereken API**. Senin işin bunu gerçeklemek.
2. `contracts/curriculum.schema.json`: müfredat ve içerik veri şekilleri
3. `contracts/events.schema.json`: olaylar (yeni: `SESSION_STARTED`)
4. `docs/TASARIM.md` §4: risk, duygu ve öneri formülleri. **Formülleri değiştirme**; sadece genelleştir.
5. `backend/app/engine/*.py`, `backend/app/main.py`, `backend/tests/`
6. `data/mufredat/katalog.json`, `data/mufredat/s08/fen.json`: yeni format örneği
7. `backend/app/content/__init__.py`: içerik servisi arayüzü (Kişi 2'nin). Sen yalnızca `get_content(node, ders, unite)` çağırırsın.

## Sahip olduğun dosyalar (yalnızca bunları değiştir)
- `backend/app/engine/` (**`emotion.py` hariç**, o Kişi 2'nin)
- `backend/app/main.py`, yeni `backend/app/curriculum.py`
- `backend/tests/test_engine.py`, `backend/tests/test_api.py`, yeni `backend/tests/test_curriculum.py`
- Silebileceğin eski dosyalar: `data/basinc_cizge.json`, `data/icerik.json` (göç tamamlanınca)

**Dokunma:** `backend/app/content/**`, `backend/app/engine/emotion.py`, `data/mufredat/**`, `data/icerik/**`, `data/ontest/**`, `tools/**` (Kişi 2) · `frontend/**` (Kişi 3) · `contracts/**` (ortak; değişiklik gerekiyorsa DUR ve kullanıcıya söyle).
`backend/requirements.txt` dosyasına yalnızca **satır ekleyebilirsin**, silemezsin.

## Görevler (bu sırayla; her biri ayrı commit)
| # | Görev | Kabul kriteri |
|---|---|---|
| 1 | **Müfredat yükleyici** `curriculum.py`: `katalog.json` ve tüm `sNN/*.json` dosyalarını yükle. Tek bir küresel çizge kur (konular + ünite içi `onkosullar` + `dis_onkosullar`). Her konu için `(ders, unite)` bilgisini tut. Kaynağı bilinmeyen dış önkoşulu atla ve logla | `test_curriculum.py`: s08 fen yükleniyor; sınıflar arası kenar, pytest'in `tmp_path` klasöründe kurulan sahte bir s07 dosyasıyla test ediliyor (**`data/` klasörüne test dosyası koyma**, orası Kişi 2'nin) |
| 2 | **Ölçek:** `ConceptGraph` şu an döngü kontrolünde her düğüm için tüm kenarları tarıyor (O(N·E)) ve özyinelemeli DFS kullanıyor. 5.000+ konu ve 7.000+ kenarda yavaşlar ve özyineleme sınırına takılır. **Komşuluk listesini önceden hesapla, DFS'i iteratif yap** | 6.000 düğümlük sentetik çizge 1 saniyenin altında yükleniyor (test) |
| 3 | **Kimlik göçü:** motor ve testler `n03` yerine `s08.fen.u03.k03` kullansın. Düğüm alanları yeni adlarla: `name` → `ad`, `difficulty` → `zorluk`, `content` → `icerik_turleri`. **Mevcut demo senaryosu testi aynı sonuçları vermeli** (risk 0.56 → 0.62 kırmızı → geri adım → laboratuvar → yeşil). `test_engine.py` içindeki `test_content_file_is_complete` testini sil (aynı denetimi artık `test_contracts.py` yapıyor), sonra eski `data/basinc_cizge.json` ve `data/icerik.json` dosyalarını sil | Tüm eski testler yeni kimliklerle geçiyor |
| 4 | **`SESSION_STARTED`**: `{sinif, ders_id, node_id\|null}`. `node_id` null ise dersin en küçük `sira`lı ünitesinin ilk konusu. Öğrenci durumuna `sinif` ve `ders_id` ekle | Olay `CONTENT_RECOMMENDED` döndürüyor |
| 5 | **Uçlar** (`contracts/api.md` ile birebir): `GET /catalog` (konu ve ünite sayılarıyla), `GET /curriculum/{sinif}/{ders_id}`, `GET /content/{node_id}` (`get_content` çağırır; `durum == "uretiliyor"` ise **HTTP 202**), `GET /pretest?sinif=` (önce `data/ontest/{1-4\|5-8\|9-12}.json`, yoksa `data/ontest.json`), `GET /teacher/overview?sinif=&ders_id=` | `test_api.py` her uç için en az bir test |
| 6 | **Medyan süre** artık `get_content` çıktısındaki sorulardan okunsun (eski `icerik.json` değil). Soru bulunamazsa 25 sn | Test |
| 7 | **Geri adım sınıf atlayabilsin:** önkoşul başka bir sınıftaysa (örneğin s07) öneri oraya inebilir. `reason` metninde sınıfı belirt ("7. sınıf konusu: …") | 9. sınıf öğrencisi 8. sınıf önkoşuluna geri adım atabiliyor (sentetik veriyle test) |
| 8 | **`POST /demo/seed`**: farklı sınıf ve derslerden 4–5 hazır öğrenci (1 kırmızı, 1 sarı, diğerleri yeşil). Veriyi `pipeline` üzerinden gerçek olaylarla üret, durumu elle yazma | Öğretmen paneli dolu görünüyor |
| 9 | Ön-test puanlaması bant dosyalarıyla çalışsın; madde tipleri aynı kalır | Test |

## Kurallar
- Formüller ve eşikler `docs/TASARIM.md` §4'teki gibi kalır. Değiştirmen gerekirse önce kullanıcıya sor.
- Arayüzden gelen türetilmiş olayları (`DROPOUT_RISK_UPDATED` vb.) reddetmeye devam et.
- Bellek içi durum yeterli (veritabanı yok). Müfredat açılışta bir kez yüklenir.
- Kişi 2'nin içerik servisi henüz LLM'e bağlı değilse bile senin kodun çalışmalı: stub `yedek` içerik döner.

## Test ve teslim
```bash
cd backend && .venv/Scripts/activate && pytest -q     # hepsi geçmeli
uvicorn app.main:app --reload --port 8000             # elle deneme
```

## Git
```bash
git checkout main && git pull
git checkout -b k1/backend-cekirdek
# ... her görev bir commit:  git commit -m "k1: müfredat yükleyici"
git fetch origin && git merge origin/main             # günde en az 2 kez, çakışmayı erken yakala
git push -u origin k1/backend-cekirdek                # sonra GitHub'da main'e Pull Request
```
- **1. ara PR (hedef: +6. saat):** görev 1–5. Kişi 3 gerçek API'ye bu PR'dan sonra geçecek, o yüzden bu ilk PR öncelikli.
- **2. PR:** görev 6–9.
- PR açmadan önce `pytest -q` geçmeli. Başkasının dosyasında çakışma çıkarsa **kendin çözme**, o kişiye haber ver.
