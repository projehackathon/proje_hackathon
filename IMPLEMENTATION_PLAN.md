# Uygulama planı (FAZ 0, kod yazılmadı)

## 1. Keşif özeti
- **Yığın:** React 19 + Vite, düz CSS, framer-motion, lucide-react. TypeScript yok (JS), grafik kütüphanesi yok. Backend: FastAPI (bellek içi durum).
- **Navigasyon:** `App.jsx` içinde `tab` state'i (student | labs | pretest | teacher | dev). Router yok, giriş/rol yok.
- **Durum:** Öğrenci kimliği sabit (`Ayşe`, `?ogrenci=`); öğretmen paneli `/teacher/overview` okuyor.
- **Laboratuvar:** 6 canvas lab (`labs/index.js` kayıt defteri + `LAB_CATALOG`), ortak `LabShell` (tahmin → gözle → açıkla).
- **Persistans:** frontend'de localStorage yok; backend yeniden başlayınca durum sıfırlanıyor.
- **Not:** Astra AI bağlantısına bu ortamdan erişilemedi (ağ/giriş). Laboratuvar tasarımı bağlantıdaki ekran görüntüsü ya da tarifinizle hizalanmalı; aşağıdaki Faz L bu varsayımla yazıldı.

## 2. Mevcut ön testin yetersizlikleri
1. Sorular ders içeriğinden üretiliyor; zekâ/öğrenme kanalını ölçmüyor, sınıfla yalnızca metin düzeyi değişiyor.
2. Görsel madde "metin tablosu"; gerçek şekil/matris yok. İşitsel kanal hiç yok.
3. Her kanalda 3 madde: puanlama güvenilmez (güven aralığı ±0.15+).
4. Süre, tekrar dinleme, soru bazlı kayıt yok; sonuç kalıcı değil, ebeveyn/öğretmen göremez.

## 3. Fazlar ve dosyalar
| Faz | Yeni | Değişen |
|---|---|---|
| 1 RBAC | `src/services/authService.js`, `src/auth/AuthContext.jsx`, `RoleGuard.jsx`, `screens/Login.jsx`, `layouts/{Student,Parent,Teacher}Layout.jsx`, `data/demoAccounts.js` | `App.jsx` (rol bazlı kabuk; mevcut öğrenci/öğretmen ekranları aynen içeri taşınır), `api.js` (öğrenci kimliği oturumdan) |
| 2 Sınıf | `utils/grade.js` (`gradeToTier`), `components/GradePicker.jsx`, `components/ComingSoon.jsx` | `Select.jsx`, `Pretest.jsx`, `LabHub.jsx` (kademe filtresi) |
| 3 Ön test | `pretest/engine/{scoring,questionBank}.js`, `pretest/svg/{MatrixGrid,ShapeToken,OptionSvgCard}.jsx`, `pretest/audio/{audioEngine,tts}.js`, `pretest/PretestRunner.jsx`, `ResultReport.jsx`, `pretest/bank/{ilkokul,ortaokul,lise}.js` (≥12 soru/kademe) | `Pretest.jsx` (yeni motora bağlanır; eski ders-tanı testi "Ders Tanısı" olarak korunur) |
| 4 Ebeveyn | `screens/parent/{Dashboard,Wellbeing}.jsx`, `components/charts/{LineChart,RadarChart,BarChart}.jsx` (**bağımlılıksız inline SVG**), `services/{progressService,wellbeingService}.js`, `data/seed4weeks.js`, `components/MoodCheckIn.jsx` | öğrenci layout'una check-in |
| 5 Chat | `components/chat/{ChatPanel,ConversationList,MessageBubble}.jsx`, `services/messageService.js` | Ebeveyn paneline "Öğretmenle İletişim", `Teacher.jsx`'e "Veli Mesajları" |
| 6 Doğrulama | `docs/BACKEND_TODO.md` | — |

## 4. Kararlar (onay isteyenler)
- **Grafik:** Paket eklemeden inline SVG (jüri demosunda bağımlılık riski yok, bundle küçük). Alternatif: recharts. → *Önerim SVG.*
- **Servis katmanı:** `services/` localStorage + `storage` olayı; her servis arkasında aynı arayüz, sonra FastAPI'ye geçilir.
- **Mevcut ders-içi ön test (derse özel, 9 soru) silinmez**, "Ders Tanısı" adıyla kalır; yeni test "Bilişsel Eğilim ve Öğrenme Profili" olur. İkisinin sonucu ayrı tutulur (çatışmasın).
- **Dil:** IQ/teşhis ifadesi hiçbir yerde yok; belirtilen etiketler birebir kullanılacak.
- **Öğretmen paneli** olduğu gibi kalır; veli mesajları ve profil kartları ek sekme.

## 5. Faz L: Serbest sanal laboratuvar (derse özel)
Mevcut "tahmin → gözle → açıkla" kabuğunun yanına **serbest mod** (rehbersiz sandbox):
- Fizik: **sürtünme** (eğik düzlem, kütle, yüzey katsayısı, F–t grafiği), **devre** (pil, ampul, direnç, **ampermetre/voltmetre**, seri/paralel), serbest düşme.
- Kimya: asit–baz titrasyonu, element/su reaksiyonu (mevcut).
- Biyoloji: mikroskop (mevcut), hücre bölünmesi. Matematik: fonksiyon grafiği çizici, geometri.
- Her lab: sol parametre paneli, orta canvas, sağ canlı grafik/ölçüm, "kaydet/ sıfırla"; ders kimliğine göre `LAB_CATALOG.subjects` ile gruplanır.
- Önce **fizik sürtünme + devre/ampermetre**; kalanı ardından.

## 6. Risk / sıra
Faz sırası bağımlı: 1 → 2 → 3 (veri üretir) → 4 (tüketir) → 5. Faz L bağımsız, istenirse paralel.

**Onay bekleniyor.** Kod değişikliği yapılmadı.
