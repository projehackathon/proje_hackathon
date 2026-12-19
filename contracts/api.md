# MindGraph API sözleşmesi v1.0.0

Üç kişi bu dosyaya göre **paralel** çalışır. Değişiklik gerekiyorsa önce gruba yazın, sonra bu dosyayı ayrı ve küçük bir PR ile güncelleyin.

- Backend: `http://127.0.0.1:8000`. Frontend `/api/*` isteklerini oraya yönlendirir (`vite.config.js`).
- Veri şekilleri: `contracts/curriculum.schema.json`. Olaylar: `contracts/events.schema.json`.
- Kimlikler: konu `s08.fen.u03.k01`, ünite `s08.fen.u03`, ders `fen`, sınıf `1–12`.
- Hata gövdesi her zaman `{"detail": "..."}` şeklindedir.

## Uçlar

| Metot ve yol | Sahibi | Döner |
|---|---|---|
| `GET /health` | Kişi 1 | `{"ok": true}` |
| `GET /catalog` | Kişi 1 (veri: Kişi 2) | `katalog.json` içeriği: `{"siniflar": [{"sinif", "kademe", "dersler": [{"ders_id", "ders_adi", "durum", "unite_sayisi", "konu_sayisi"}]}]}` |
| `GET /curriculum/{sinif}/{ders_id}` | Kişi 1 | `ders` nesnesinin tamamı (üniteler, konular, önkoşullar) |
| `GET /content/{node_id}` | Kişi 1 (servis: Kişi 2) | `icerik` nesnesi ve `"node"` alanı. İçerik yoksa üretilir (aşağıya bakın) |
| `GET /pretest?sinif=8` | Kişi 1 (veri: Kişi 2) | Sınıf bandına göre 9 madde: 1–4, 5–8 ya da 9–12. Doğru cevaplar gönderilmez |
| `POST /events` | Kişi 1 | `{"derived": [olay, ...]}`. Kurallar: `events.schema.json` |
| `GET /teacher/overview?sinif=8&ders_id=fen` | Kişi 1 | `{"students": [{"student_id", "risk", "level", "emotion", "sinif", "ders_id", "current_node", "current_node_name", "explanation"}]}`, riske göre sıralı. Filtreler isteğe bağlı |
| `GET /students/{id}` · `POST /students/{id}/reset` | Kişi 1 | Öğrenci durumu / sıfırlama |
| `POST /demo/seed` | Kişi 1 | Öğretmen paneli için 4–5 hazır öğrenci |

## İçerik üretimi (`GET /content/{node_id}`)

| Durum | HTTP | Gövde |
|---|---|---|
| İçerik var (elle yazılmış ya da önbellekte) | 200 | `{"durum": "hazir", "node": {...}, "ozet": ..., "sorular": [...], "kolay_sorular": [...], "uretim": "elle"\|"llm", "dogrulandi": bool}` |
| Yok, şimdi üretiliyor | 202 | `{"durum": "uretiliyor", "tekrar_dene_ms": 1500}`. Frontend 1,5 saniye sonra aynı isteği tekrarlar |
| Üretim başarısız ya da LLM yok | 200 | `{"durum": "yedek", "ozet": ..., "sorular": [], "kolay_sorular": []}`: kazanım metninden kurulmuş özet; **sahte soru YOK**. Arayüz "sorular hazırlanıyor" gösterir |
| Bilinmeyen düğüm | 404 | `{"detail": "Bilinmeyen düğüm"}` |

Frontend `uretim == "llm"` ve `dogrulandi == false` olduğunda içeriğin üstünde küçük bir etiket gösterir: **"Yapay zekâ taslağı, öğretmen onayı bekliyor"**.

## Yeni olay: `SESSION_STARTED`
Öğrenci sınıf ve ders seçtiğinde arayüz bu olayı gönderir:
```json
{"event_type": "SESSION_STARTED", "student_id": "Ayşe", "payload": {"sinif": 8, "ders_id": "fen", "node_id": null}}
```
- `node_id` null ise backend dersin ilk ünitesinin ilk konusunu seçer.
- Dönüş: `{"derived": [{"event_type": "CONTENT_RECOMMENDED", ...}]}`.

## Örnek yanıtlar (frontend'in mock modu bunları kullanır)

`GET /catalog` (kısaltılmış):
```json
{"siniflar": [
  {"sinif": 1, "kademe": "ilkokul", "dersler": [{"ders_id": "turkce", "ders_adi": "Türkçe", "durum": "taslak_llm", "unite_sayisi": 8, "konu_sayisi": 40}]},
  {"sinif": 8, "kademe": "ortaokul", "dersler": [{"ders_id": "fen", "ders_adi": "Fen Bilimleri", "durum": "ornek", "unite_sayisi": 1, "konu_sayisi": 12}]}
]}
```

`POST /events` → `CONTENT_RECOMMENDED` payload'ı:
```json
{"node_id": "s08.fen.u03.k03", "node_name": "Katı basıncı kavramı", "content_type": "ozet",
 "package": ["ozet", "kolay_soru", "kolay_soru"], "score": 0.72, "backstep": true, "lab_id": null,
 "reason": "Risk 0.62 / duygu 'kaygı': önce önkoşul 'Katı basıncı kavramı' ile özgüven toparlanıyor."}
```
