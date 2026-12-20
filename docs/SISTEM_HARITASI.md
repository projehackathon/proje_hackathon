# Kitabım: Sistem Haritası (ne var, ne işe yarar, neye bağlı)

Amaç: Her öğrenciye (1–12. sınıf) kendi öğrenme biçimine, düzeyine ve duygu durumuna göre
ilerleyen bir ders yolu sunmak; veliyi ve öğretmeni bu süreçte haberdar etmek.

## Ana akış (tek cümleyle)

Öğrenci **Öğrenme Profili testini** çözer → baskın kanalı (görsel / işitsel / sözel) **öneri motoruna**
gider → **ders ekranı** içeriği bu kanala göre sıralar → öğrencinin **cevapları, süresi ve koçla yazışması**
motoru sürekli günceller → zorlanırsa **daha kolay adım / deney / mola** önerilir →
aynı canlı veri **veli ve öğretmen paneline** akar.

```
Öğrenme Profili testi ──► DIAGNOSTIC_COMPLETED ──► motor (w_visual, w_verbal, dominant)
                                                        │
Ders ekranı ◄── CONTENT_RECOMMENDED ◄── öneri motoru ◄──┤
  │  cevap / süre / ipucu ─► ANSWER_SUBMITTED ─────────►│  hâkimiyet + kopma riski
  │  koç sohbeti ─► CHAT_MESSAGE_SENT ─► duygu analizi ─►│
  ▼                                                     ▼
Destek kartı (kolay adım, deney, mola)        Veli / öğretmen paneli (canlı durum)
```

## Parçalar

| Parça | Ne yapar | Nerede | Neye bağlı |
|---|---|---|---|
| Öğrenme Profili testi | 36 soru, 3 kademe (ilk/orta/lise), görsel-işitsel-sözel eğilim | `frontend/src/pretest/` | Sonuç `localStorage` + **motora gönderilir** (`services/profileSync.js`) |
| Kişisel ders yolu | Görsel → deney önce; İşitsel → özet sesli okunur; Sözel → özet + soru | `screens/Lesson.jsx` | Profil testi sonucu |
| Müfredat çizgesi | 5.210 konu, önkoşul ilişkileri | `data/mufredat/`, `backend/app/engine/graph.py` | Öneri motoru |
| İçerik (özet + 3 orta + 2 kolay soru) | Kademeye göre farklı derinlikte üretilir | `data/icerik/*.json`, `backend/app/content/generator.py` | Gemini; ders kitabı varsa ona dayanır (`app/kitap.py`) |
| Öneri motoru | Sıradaki konu/içerik; zorlanınca önkoşula geri adım | `backend/app/engine/recommender.py` | Profil, hâkimiyet, risk, duygu |
| Duygu analizi | Türkçe sözlük + biçimbilim, konuşma gidişatı | `backend/app/engine/emotion.py` | Koç sohbeti |
| Kopma riski | Hızlı yanlış, art arda yanlış, bırakma, boşta kalma, duygu | `backend/app/engine/risk.py` | Ders olayları + duygu |
| Öğrenme Koçu | Duygu ve riske göre üslupla kısa yanıt | `/coach` (`backend/app/main.py`), `screens/Chat.jsx` | Motor durumu, Gemini (yoksa yerel yanıt) |
| Destek kartı | Kolay adım / deney / 2 dk mola / konuya dön | `components/SupportChoice.jsx` | Öneri motorunun geri adım kararı |
| Sanal laboratuvarlar | 30+ etkileşimli deney | `frontend/src/labs/` | Konu eşleşmesi, ders yolunda adım |
| Veli & öğretmen paneli | Gelişim, profil, iyi oluş, canlı duygu/risk, mesajlaşma | `screens/ParentDashboard.jsx`, `layouts/` | Profil testi, check-in, canlı motor |
| Giriş ve yetki | Parolalı giriş, oturum belirteci; öğrenci kendi, veli çocuğunun, öğretmen sınıfının verisini görür | `backend/app/auth.py`, `screens/Login.jsx` | Demo hesaplar: `data/hesaplar.json` |
| Veritabanı | Olaylar, duygu/risk, koç sohbeti, mesajlar, check-in, profil geçmişi, sınıf, hesaplar, oturumlar | `backend/app/db.py` → `data/kitabim.db` | Açılışta olaylardan durum geri kurulur |

## İçerik durumu

- 5.210 konunun içeriği arka planda toplu üretiliyor: `tools/toplu_icerik.py` (kaldığı yerden devam eder,
  ilerleme `data/.cache/toplu_icerik.log`). Hazır olmayan konu açılınca anında üretilir (birkaç saniye bekleme).
- Kademe kuralları: ilkokul kısa ve somut, ortaokul kavram + örnek + LGS tarzı, lise tanım + ilke + analiz/hesap (YKS tarzı).

## Bilinen sınırlar

- Hesaplar demo seed'den gelir (kayıt ekranı yok); demo parolaları `data/hesaplar.json` içinde.
- Üretilen içerik öğretmen onayından geçmiyor; bağımsız doğrulayıcı yok, hata olabilir.
- Duygu analizi eğitilmiş model değil; küçük, bizim yazdığımız örneklerle sınandı.
