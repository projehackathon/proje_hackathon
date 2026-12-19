# MindGraph: Birleşik Tasarım (v1.0)
**Öğrenciyi sistemden koparmayan, duygu ve davranış odaklı, çizge tabanlı öğrenme mentoru**
8. Sınıf Fen Bilimleri, *Basınç* ünitesi · Tema 1 + 2 + 3

> **Kaynak kodları:**
> - S1: Daş, Bulut Özek, Özdemir (2024)
> - S2: Ahmetoğlu & Daş (2020)
> - S3: Al-Saadawi & Daş (2024)
> - S4: Çengiz vd. (2025, Neo4j)
> - S5: Daş, Türkoğlu, Poyraz (2008)
> - S6: Daş, Türkoğlu, Poyraz (2006)
> - S7: Daş & Türkoğlu (2009)
> - S8: Sülü & Daş (2022)
> - S9: Yavuzalp & Gürol (2017)
>
> Kaynak listesi: `docs/KAYNAKLAR.md`. Konu çizgesi: `data/basinc_cizge.json`.
>
> **Pedagojik ilke:** Sistem öğrenciyi bir öğrenme stiline kilitlemez (Pashler vd., 2008). Varsayılan sunum her zaman **görsel ve sözel birlikte** (çift kodlama). Profil yalnızca hangisinin öne çıkacağını ve duyuşsal destek dozunu belirler. Performans ile profil çeliştiğinde **performans kazanır**.

---

## 1. Birleşik mimari ve veri akışı

```mermaid
flowchart LR
  UI[Öğrenci Arayüzü<br/>ders · soru · sohbet · lab] -->|ham olaylar| TEL[Telemetri<br/>log temizleme S5/S6]
  PT[K1 Ön-Test] -->|PROFILE_ASSIGNED| REC
  TEL --> BEH[K2 Davranış & Kopma Riski<br/>S5 S6 S7 S9]
  UI -->|sohbet mesajı| EMO[K3 Duygu<br/>LLM · S1 S2 S3]
  EMO -->|EMOTION_DETECTED| BEH
  EMO -->|EMOTION_DETECTED| REC
  BEH -->|DROPOUT_RISK_UPDATED| REC[K4 Konu Çizgesi & Öneri<br/>S4 S8]
  REC -->|CONTENT_RECOMMENDED| UI
  REC -->|içerik = lab| LAB[K5 Sanal Laboratuvar]
  LAB -->|LAB_COMPLETED| BEH
  LAB -->|LAB_COMPLETED| REC
  REC -->|METHOD_ADAPTED| UI
  BEH -->|TEACHER_ALERT_RAISED| TP[Öğretmen Paneli]
  EMO -->|SELF_REPORT_MISMATCH| TP
```

**Döngü:**
1. Ön-test başlangıç profilini verir.
2. Öğrenci içerikle etkileşir. Telemetri olayları temizleyip normalize eder (S5, S6).
3. K2 risk skorunu, K3 duygu etiketini günceller.
4. K4 çizge üzerinde bir sonraki içeriği seçer: video, özet, soru ya da laboratuvar.
5. Laboratuvardaki davranış K2 ve K4'e geri beslenir.
6. Öğretmen paneli yalnızca açıklanabilir uyarıları gösterir.

---

## 2. Ön-test (Basınç ünitesine uyarlanmış)
Toplam 9 madde, yaklaşık 6 dakika: kanal başına 3 mikro-görev.

| Kanal | Örnek madde | Puanlama |
|---|---|---|
| **Görsel** | Aynı ağırlıktaki üç tuğla süngere farklı yüzleri üstünde konmuş (şekil). *"Hangisi süngeri en çok çöker?"* | Doğru 1 / yanlış 0 |
| **Sözel** | *"Kayak yapan biri neden kara batmaz? 1–2 cümleyle açıkla."* | LLM rubriği: 0 = yanlış, 1 = kısmi (yalnızca "geniş"), 2 = tam (kuvvet aynı, yüzey büyük, basınç küçük). /2 ile normalize edilir |
| **Duyuşsal** | Likert 1–5: *"Basınç konusunu öğrenebileceğime inanıyorum"* (öz-yeterlik), *"Fen sorularında yanlış yapınca gerilirim"* (kaygı, ters puanlanır). Senaryo: *"Üç soruyu üst üste yanlış yaptın. Ne yaparsın?"* (a) ipucu isterim, (b) tekrar denerim, (c) atlarım, (d) bırakırım | Likert: (x−1)/4. Senaryo: a/b = 1, c = 0.5, d = 0 |

**Profil hesabı:**
- `s_v`, `s_s`: görsel ve sözel doğruluk oranları (0–1). `a`: duyuşsal skor (0–1, yüksek = iyi).
- `w_visual = 0.3 + 0.4 · s_v / (s_v + s_s)` ve `w_verbal = 1 − w_visual`. **Değer aralığı 0.3–0.7'dir**, dolayısıyla hiçbir kanal sıfırlanmaz ve çift kodlama korunur. `s_v + s_s = 0` ise ikisi de 0.5 alınır.
- `w_affective = 1 − a`: duyuşsal destek ihtiyacı.
- **Güven:** Kanal başına n = 3 olduğundan güven aralığı geniştir: `±1.96·√(p(1−p)/n)`, en az ±0.15.
- **Karma/dengeli bayrağı:** `|w_visual − w_verbal| < 0.1` ya da görsel ve sözel güven aralıkları çakışıyorsa `mixed = true` olur ve dengeli mod uygulanır.
- *(S9: Yavuzalp & Gürol'da öğrenme stilleri e-öğrenme süresince değişti. Bu yüzden profil sabit değil, bir hipotezdir.)*

**Profilden öğretim metoduna:**

| Profil | Sunum düzeni | İpucu kademesi |
|---|---|---|
| Görsel öne çıkıyor | Şema veya simülasyon önce, kısa metin sonra | 1) görsel ipucu 2) sözel ipucu 3) çözüm |
| Sözel öne çıkıyor | Tanım, örnek ve karşı örnek önce, şema sonra | 1) sözel ipucu 2) görsel ipucu 3) çözüm |
| `w_affective ≥ 0.6` | Gerçek hayat bağlamıyla açılış, mikro hedefler ("2 soru"), çaba odaklı geri bildirim, zorluğu öğrenci seçer | Her yanlıştan sonra cesaretlendirme ve ipucu teklifi |
| Karma veya düşük güven | Şema ve metin yan yana | Dengeli |

**İlk 3 adımda kalibrasyon (S1, S9):**
- Her adımdan sonra görsel öncelikli ve sözel öncelikli içerikteki doğruluk karşılaştırılır: `obs_v = doğruluk_görsel / (doğruluk_görsel + doğruluk_sözel)`.
- Güncelleme: `w_visual ← 0.7·w_visual + 0.3·(0.3 + 0.4·obs_v)`.
- Fark 0.2'den büyükse `METHOD_ADAPTED` olayı `reason = "performance_override"` ile üretilir.

---

## 3. Konu çizgesi
Tam JSON: [`data/basinc_cizge.json`](../data/basinc_cizge.json). 12 düğüm ve 12 önkoşul kenarı var; döngü olmadığı doğrulandı. Çizge S4'teki düğüm-ilişki modelini izler; zayıf bağ ve takılma kümelerinin tespiti S8'e dayanır.

```
Kuvvet(n01) ─┐
             ├─► Katı basıncı(n03) ─► Faktörler(n04) ─► Günlük hayat(n05)
Yüzey(n02) ──┘        │  └──────► Açık hava(n09) ─► Yükseklik(n10)
                      ▼                         └──► Pipet/vantuz(n11)
              Sıvı basıncı–derinlik(n06) ─► Yoğunluk(n07) ─┐
                      ├──────────► Kap şekli(n08)          ├─► Kaldırma kuvveti(n12)
                      └────────────────────────────────────┘
```

**Hâkimiyet (mastery) güncellemesi:**
- Doğru cevap: `m ← m + 0.2(1 − m)`.
- Normal sürede yanlış: `m ← 0.85·m`.
- Hızlı yanlış (süre < o sorunun medyan süresinin 0.3 katı): `m` değişmez. Bu cevap bir tahmin sayılır ve yalnızca riski artırır (S7'deki örüntü yaklaşımı).

---

## 4. Formüller

### 4.1 Kopma riski (K2: S5, S6, S7, S9)
Son 5 etkileşimden 0–1 arası normalize özellikler hesaplanır:

| Özellik | Tanım | Ağırlık |
|---|---|---|
| `fast_wrong` | Hızlı yanlış oranı | 0.25 |
| `streak` | Art arda yanlış sayısı / 3 (en fazla 1) | 0.20 |
| `abandon` | Son 3 içeriğin kaçı %50 tamamlanmadan kapatıldı | 0.20 |
| `hint` | İpucu sayısı / soru sayısı (en fazla 1) | 0.05 |
| `idle` | Boşta kalınan dakika / 5 (en fazla 1) | 0.10 |
| `emotion` | Olumsuz duygu × güven (K3'ten) | 0.20 |

- `raw = Σ ağırlık · özellik`.
- **Davranış tek başına en fazla sarıya çıkarır; kırmızı için davranış ve olumsuz duygu birlikte gerekir** (S1: tek sinyale güvenme).
- `risk = raw` eğer `raw > önceki risk`, değilse `0.5·raw + 0.5·önceki risk`. Risk **hızlı yükselir, yavaş düşer**: kopma işaretlerini kaçırmamak için.
- **Eksik kip (S3):** Öğrenci sohbete hiç yazmadıysa `emotion` ağırlığı diğer özelliklere orantılı olarak dağıtılır.
- **Eşikler:** < 0.4 yeşil, 0.4–0.6 sarı, ≥ 0.6 kırmızı. Kırmızı arka arkaya 2 güncellemede sürerse `TEACHER_ALERT_RAISED` olayı **bir kez** üretilir.
- **Boşta kalma:** İki olay arasındaki ilk 2 dakika normal okuma sayılır; yalnızca fazlası `idle` olur.

### 4.2 Duygu (K3: S1, S2, S3)
- LLM öğrencinin mesajı için `{label, confidence, evidence}` döndürür. Etiketler: `kaygı | bıkkınlık | kafa_karışıklığı | motivasyonlu | nötr`. Türkçe metin bağlamı S2'ye dayanır.
- `confidence < 0.6` ise karar mekanizmasında **nötr** sayılır ama log'a yazılır.
- **S1 kuralı:** Model ile öz-rapor yalnızca %39 örtüştüğü için otomatik etiket kesin kabul edilmez. `confidence ≥ 0.6` ise öğrenciye tek tıkla doğrulama sorulur: *"Şu an nasıl hissediyorsun? 😟 😐 🙂 😴"*. Cevap farklıysa `SELF_REPORT_MISMATCH` üretilir. Duygu için **öz-rapor kazanır**; davranış riski ise olduğu gibi kalır.

### 4.3 Öneri puanı (K4: S4, S8)
**Aday düğümler:**
- Normal durumda: şu anki düğüm ve onun ardılları.
- `risk ≥ 0.6` ya da güveni 0.6 ve üzeri olumsuz bir duygu varsa **geri adım**: şu anki düğümün hâkimiyeti 0.7'nin altında kalan önkoşulları. Böyle bir önkoşul yoksa şu anki düğüm.

**Puan:**
```
düğüm_puanı(n) = 0.5·(1 − m_n) + 0.3·hazırlık(n) − 0.4·risk·zorluk(n)
hazırlık(n)    = Σ w_kenar·m_önkoşul / Σ w_kenar

puan(n, c) = düğüm_puanı(n) + 0.2·uyum(c) + bonus(c)
uyum(c)    = video, kavram haritası → w_visual
             özet, flashcard        → w_verbal
             soru, lab              → 0.5
bonus(c)   = +0.25  kısa içerik (özet, kolay soru, lab) ve (olumsuz duygu veya w_affective ≥ 0.6)
             −0.30  video ve risk ≥ 0.6
             +0.35  lab ve LAB koşulu sağlanıyorsa; sağlanmıyorsa −0.5
```

**Laboratuvar önerme koşulu.** Düğümde bir lab tanımlı olmalı ve şunlardan biri sağlanmalı:
- güveni 0.6 ve üzeri **bıkkınlık**,
- aynı düğümde normal sürede **2 veya daha fazla yanlış** (bu bir kavram yanılgısı işaretidir, tahmin değil),
- geri adımdan sonra konuya **dönüş**.

**Geri adım paketi:** Geri adımda öneri sabit bir mikro pakete dönüşür: *3 dakikalık özet + 2 kolay soru*.
- Paket sürerken sistem **daha geri gitmez ve başka konuya geçmez**; risk düşse bile kolay soru vermeye devam eder.
- **Dönüş koşulu:** risk < 0.6 ve (önkoşul hâkimiyeti ≥ 0.7 *ya da* paketin 2 kolay sorusu doğru). Dönünce ilk içerik laboratuvardır.
- **Duygu sönümü:** Her doğru cevap ya da başarılı deney duygu güvenini 0.6 ile çarpar; olumsuz etiket kendiliğinden söner.

**Test sonuçları** (`backend/tests/test_engine.py`, gerçek motorla):

| Durum | Sonuç |
|---|---|
| n06'da 3 hızlı yanlış (mesaj yok) | risk 0.56 (sarı): davranış tek başına kırmızı yapmaz |
| + "Bunu zaten yapamıyorum" | risk 0.62 (kırmızı) → n03'e geri adım: özet + 2 kolay soru |
| 2 kolay soru doğru → n06'ya dönüş | `lab_tank` |
| n06'da bıkkınlık | n03'e geri adım, `lab_kum` |
| n08'de normal sürede 2 yanlış | `lab_tank` (kavram yanılgısı) |
| Sakin öğrenci, n06 | video |
| Deney başarılı | risk 0.63 → 0.14 (yeşil) |

---

## 5. Sanal laboratuvarlar (K5)
Her iki deney de **Tahmin Et, Gözle, Açıkla** sırasını izler: öğrenci deneyi çalıştırmadan önce sonucu tahmin eder. 8. sınıf öğretim programına uygun olarak ilişki ön plandadır (sayılar isteğe bağlı gösterilir).

| | **lab_kum: Kumda Batma** (n03, n04) | **lab_tank: Delikli Su Tankı** (n06, n07, n08) |
|---|---|---|
| Girdiler | Ağırlık kaydırıcısı (10–50 N), tuğlanın kuma değen yüzü (küçük, orta, büyük) | Delik derinliği kaydırıcısı (3 delik), sıvı türü (zeytinyağı, su, tuzlu su), kap şekli (dar, geniş) |
| Çıktılar | Batma çukuru animasyonu (derinlik ∝ F/A), basınç çubuğu | Fışkırma mesafesi animasyonu, delik başına basınç çubuğu (∝ yoğunluk × derinlik). Kap şekli değişince basınç **değişmez** |
| Öğrenciye soru | *"Kar ayakkabısı neden batmayı azaltır? Batmayı en aza indirmek için hangi yüzü seçerdin?"* | *"Barajların alt kısmı neden daha kalındır?"* ve *"Geniş kapta basınç daha mı fazla?"* (yaygın kavram yanılgısı) |
| Toplanan metrikler | Deneme sayısı, tek seferde tek değişken değiştirme oranı (kontrollü deney), tahminin doğruluğu, doğru açıklamaya ulaşma süresi | Aynı metrikler, ek olarak kap şekli yanılgısının giderilip giderilmediği |
| Geri besleme | `LAB_COMPLETED` → K4: hâkimiyet `+0.25(1 − m)` · K2: başarılıysa `streak` sıfırlanır | Aynı |

---

## 6. Olay sözleşmesi eklentisi (`events.schema.json` v1.0.0)
Arkadaşınızın şemasındaki zarf yapısının şöyle olduğu varsayıldı:
`{event_id: uuid, event_type, schema_version: "1.0.0", student_id, session_id, timestamp: ISO-8601, producer, payload}`.
Şemadaki alan adları farklıysa yalnızca zarf eşleştirilmeli; payload'lar aynı kalabilir.

| event_type | Üreten → Tüketen | payload |
|---|---|---|
| `DROPOUT_RISK_UPDATED` | K2 → K4, Öğretmen Paneli | `risk: number 0–1`, `level: "green"\|"yellow"\|"red"`, `features: {fast_wrong, streak, abandon, hint, idle, emotion}`, `modality_missing: string[]` |
| `EMOTION_DETECTED` | K3 → K2, K4 | `label: enum`, `confidence: number`, `evidence: string`, `message_id: string` |
| `CONTENT_RECOMMENDED` | K4 → Arayüz | `node_id`, `content_type: enum`, `score: number`, `backstep: boolean`, `reason: string` |
| `LAB_STARTED` | K5 → Telemetri | `lab_id`, `node_id`, `prediction: string` |
| `LAB_COMPLETED` | K5 → K2, K4 | `lab_id`, `node_id`, `trials: int`, `controlled_ratio: number`, `prediction_correct: boolean`, `time_to_correct_s: number`, `misconception_resolved: boolean\|null` |
| `TEACHER_ALERT_RAISED` | K2 → Öğretmen Paneli | `risk: number`, `primary_cause: "knowledge"\|"affect"\|"engagement"`, `explanation: string` |

- Mevcut olaylar (`DIAGNOSTIC_STARTED`, `DIAGNOSTIC_COMPLETED`, `PROFILE_ASSIGNED`, `METHOD_ADAPTED`, `SELF_REPORT_MISMATCH`) aynen kalır.
- **Sınırlar:** Yalnızca K2 risk hesaplar. Yalnızca K4 içerik seçer. Arayüz karar vermez, yalnızca olay üretir ve gösterir.

**Örnek:**
```json
{"event_id":"7b1e…","event_type":"TEACHER_ALERT_RAISED","schema_version":"1.0.0","student_id":"s_ayse","session_id":"sess_12","timestamp":"2026-12-19T21:40:05Z","producer":"behavior_engine","payload":{"risk":0.64,"primary_cause":"affect","explanation":"Ayşe'nin sorunu bilgi eksiği değil, kaygısı yüksek; son 3 soruyu 5 saniyede geçti."}}
```

---

## 7. Demo senaryosu (2 dakika)

| Süre | Ekranda | Anlatım |
|---|---|---|
| 0:00 | Problem | *"Köydeki okulda laboratuvar yok, Ayşe fen dersinden kopmak üzere. Klasik platformlar yalnızca doğru-yanlış sayıyor."* |
| 0:15 | Ön-test sonucu: dengeli profil, duyuşsal destek ihtiyacı yüksek | *"Bu bir etiket değil, bir hipotez. Ders ilerledikçe güncelleniyor."* |
| 0:30 | Ayşe sıvı basıncı sorularını 3–4 saniyede yanlış işaretliyor (risk sarı, 0.56), sonra *"Bunu zaten yapamıyorum"* yazıyor | Risk kırmızıya geçiyor (0.62), duygu: kaygı (0.85). *"Tek sinyal kırmızı yapmıyor, ikisi birlikte yapıyor."* |
| 0:45 | Tek tıklık soru: *"Şu an nasıl hissediyorsun?"* → 😟 | *"Fırat'ta yapılan bir çalışmada yapay zekânın bulduğu duygu ile öğrencinin söylediği yalnızca %39 örtüşüyor. Bu yüzden öğrenciye soruyoruz."* (S1) |
| 1:00 | Çizgede bir adım geri: n06'dan n03'e. 3 dakikalık özet ve 2 kolay soru, ikisi de doğru | *"45 dakikalık video yerine önce özgüven."* |
| 1:20 | n06'ya dönüş, `lab_tank`: Ayşe önce tahmin ediyor, sonra derinliği artırınca suyun daha uzağa fışkırdığını görüyor | *"Laboratuvarı olmayan okul için tarayıcıda deney."* (Tema 1) |
| 1:40 | Risk tekrar yeşile (0.14) dönüyor. Öğretmen panelinde açıklama: *"Ayşe'nin sorunu bilgi eksiği değil, kaygı."* | Tema 3 |
| 1:55 | Kapanış | *"MindGraph, öğrenciyi kaybetmeden önce fark eder."* |

---

## 8. 24 saatlik MVP

| Gerçekten kodlanacak ✅ | Taklit edilecek (mock) 🎭 |
|---|---|
| Ön-test (9 madde) ve profil hesabı | Öğrenci geçmişi (birkaç hazır öğrenci verisi) |
| Telemetri: süre, hızlı yanlış, ipucu, terk noktası | Videolar (kısa yer tutucu ya da YouTube gömme) |
| Risk formülü (4.1) ve duygu analizi için LLM API çağrısı (4.2) | Sınıf geneli istatistikleri öğretmen panelinde (hazır veri) |
| Çizge JSON'u ve öneri puanı (4.3) | Kimlik doğrulama, kullanıcı hesapları |
| 2 sanal laboratuvar (HTML canvas) | Neo4j (JSON yeterli; sunumda "S4'e göre ölçeklenebilir" denir) |
| Öğretmen paneli (tek ekran) | Makine öğrenmesi modeli (formül yeterli; "veri biriktikçe ML'e geçilir" denir) |

**Görev dağılımı:**
- **Kişi A, Backend ve yapay zekâ:** olay API'si, risk ve öneri motoru, LLM duygu çağrısı, ön-test puanlama.
- **Kişi B, Frontend ve laboratuvar:** ders ve soru ekranı, sohbet kutusu, 2 laboratuvar, risk göstergesi, öğretmen paneli.
- **Kişi C, Ürün ve sunum:** soru ve içerik yazımı (ünite 12 düğüm), LLM prompt'larının testi, S1–S9 atıfları, pitch, demo provası, yedek demo videosu.

**Zaman çizelgesi:**

| Saat | Hedef |
|---|---|
| 0–2 | Şema ve olay zarfının netleşmesi, iskelet proje |
| 2–8 | Soru akışı, telemetri ve risk; uçtan uca çalışsın |
| 8–12 | Duygu katmanı ve öneri motoru; `lab_kum` |
| 12–16 | `lab_tank`, öğretmen paneli, ön-test |
| 16–19 | **Yeni özellik eklenmez**: hata düzeltme, demo provası |
| 19–24 | Dinlenme, sunum, yedek video |
