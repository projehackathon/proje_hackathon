# Görev dağılımı: 3 geliştirici, 24 saat, 1–12. sınıf tüm dersler

Her kişi kendi prompt dosyasını **olduğu gibi** kendi yapay zekâ asistanına verir:

| Kişi | Rol | Dal (branch) | Prompt |
|---|---|---|---|
| **1** | Backend çekirdeği: çok sınıflı motor ve API | `k1/backend-cekirdek` | [promptlar/KISI1_backend_cekirdek.md](promptlar/KISI1_backend_cekirdek.md) |
| **2** | Yapay zekâ ve veri: MEB kazanım aktarma, LLM içerik, duygu | `k2/yapay-zeka-icerik` | [promptlar/KISI2_yapay_zeka_icerik.md](promptlar/KISI2_yapay_zeka_icerik.md) |
| **3** | Frontend: sınıf ve ders seçimi, ders ekranı, laboratuvarlar, öğretmen paneli | `k3/frontend` | [promptlar/KISI3_frontend.md](promptlar/KISI3_frontend.md) |

## Kapsam: "1–12 tüm dersler" ne demek?
| Katman | 24 saatte ne olacak |
|---|---|
| **Yapı** | Tam: 12 sınıfın zorunlu derslerinin hepsi katalogda; üniteler, kazanımlar ve konu çizgesi |
| **Kazanımlar** | MEB öğretim programı PDF'lerinden **otomatik** aktarılır. Uydurma kontrolü var: PDF'te geçmeyen kazanım atılır |
| **İçerik** | Öğrenci konuyu açınca **LLM ile üretilir** ve önbelleğe alınır. Demo dersleri önceden üretilip commit'lenir |
| **Laboratuvar** | 2 deney (Basınç). Diğer konularda özet, soru ve kavram haritası |
| **Doğrulama** | Her LLM çıktısı **"YZ taslağı, öğretmen onayı bekliyor"** etiketi taşır. Jüriye dürüst anlatım budur |

## Neden çakışma olmaz?
- **Herkes yalnızca kendi klasörlerine yazar** (her prompt'ta "Sahip olduğun dosyalar" bölümü var).
- Aradaki sınırlar önceden sabitlendi:
  - `contracts/api.md`: Kişi 1 ↔ Kişi 3
  - `contracts/curriculum.schema.json`: Kişi 2 → herkes
  - `backend/app/content/__init__.py` içindeki `get_content(node, ders, unite)`: Kişi 2 ↔ Kişi 1. Şu an çalışan bir stub; kimse kimseyi beklemez.
- **Sözleşme testleri** (`backend/tests/test_contracts.py`, `test_content_stub.py`): Kişi 2'nin ürettiği her dosya şemaya uymazsa test dosya adını söyleyerek kırılır.
- **Ortak dosyalar:** `contracts/**`, `README.md`, `.gitignore`. Değişmesi gerekiyorsa önce gruba yazın, ayrı ve küçük bir PR açın. `backend/requirements.txt` dosyasına yalnızca satır eklenir.

## Birleştirme planı
```
main (iskelet)
 ├─ k1/backend-cekirdek   PR-1 (+6. saat): yükleyici, kimlik göçü, yeni uçlar  ← Kişi 3 bundan sonra gerçek API'ye geçer
 │                        PR-2: medyan süre, sınıf atlayan geri adım, demo verisi
 ├─ k2/yapay-zeka-icerik  PR-1 (+6. saat): LLM istemcisi, duygu, katalog, ilk 3 ders
 │                        PR-2…n: her 3–5 ders bir PR, içerik üretimi, ön-test bantları
 └─ k3/frontend           PR-1 (+8. saat, mock modunda): seçim, harita, ders ekranı
                          PR-2: laboratuvarlar · PR-3: ön-test, öğretmen paneli, tema
```

**Her PR'dan önce:** `git merge origin/main`, ardından `pytest -q` (backend) ve `npm run build` (frontend) geçmeli. PR'ı başka bir ekip üyesi açıp kontrol edip birleştirir.

**Bilinen sıralama kuralları:**
1. Kişi 2, eski `data/ontest.json` dosyasını **Kişi 1'in bant yükleyicisi `main`'e girdikten sonra** siler.
2. Kişi 3 mock modundan gerçek API'ye **Kişi 1'in PR-1'i girdikten sonra** geçer.
3. Kişi 2'nin `lab_id` olarak yalnızca `lab_kum` ve `lab_tank` kullanması gerekir (frontend'de yalnızca bunlar var).

## ⏱️ Kontrol noktaları
| Saat | Kişi 1 | Kişi 2 | Kişi 3 |
|---|---|---|---|
| **+1** | Kurulum, kodu okudu | Kurulum, LLM anahtarı `.env` içinde | Kurulum, mock modu başladı |
| **+6** | **PR-1 main'de** | **PR-1 main'de** (3 ders) | Seçim ekranı ve konu haritası (mock) |
| **+10** | Sınıf atlayan geri adım | Çekirdek dersler 1–12 aktarıldı | **Gerçek API'de** ders ekranı ve lab_tank |
| **+14** | Demo verisi ucu | İçerik üretimi ve demo dersleri hazır | **Demo gerçek ekranlardan baştan sona oynuyor** |
| **+16** | ⛔ **Özellik dondurma.** Bundan sonra yalnızca hata düzeltme | | |
| **+16–19** | Ortak demo provası (en az 5 kez) | | |
| **+21–24** | Son prova ve sunum | | |

## 🔀 Git özeti
```bash
git checkout main && git pull
git checkout -b k1/backend-cekirdek      # ya da k2/... , k3/...
git add <yalnızca kendi dosyaların> && git commit -m "k1: ..."
git fetch origin && git merge origin/main
git push -u origin k1/backend-cekirdek    # GitHub'da main'e Pull Request aç
```
- `.env` ve API anahtarları asla commit'lenmez.
- `git add .` yerine dosya adlarını yazın; başkasının dosyası yanlışlıkla girmesin.
