# Gerçek backend'e geçiş: TODO listesi

Şu an rol, mesaj, check-in, ön-test geçmişi ve sınıf seçimi **tarayıcıda (localStorage/sessionStorage)** tutuluyor.
Her biri `frontend/src/services/` altında bir servis arkasında; arayüz bu servisleri çağırır, bu yüzden geçiş yalnızca servis içlerini değiştirmeyi gerektirir.

## 1. Kimlik doğrulama ve yetkilendirme (`authService.js`)
- [ ] Gerçek kullanıcı tablosu, parola özetleme (argon2/bcrypt), e-posta doğrulama, parola sıfırlama.
- [ ] Oturum: kısa ömürlü erişim belirteci + yenileme belirteci (httpOnly, SameSite çerez). Şimdi `sessionStorage`'da demo kimliği var.
- [ ] **Sunucu tarafı** rol denetimi (RBAC) ve nesne düzeyi yetki: ebeveyn yalnızca bağlı çocuğu, öğretmen yalnızca kendi sınıfını görsün. Şu an yalnızca arayüz koruması var; API (`/students/{id}`, `/teacher/overview`) herkese açık.
- [ ] Ebeveyn↔öğrenci eşleşmesi: tek kullanımlık, süreli davet kodu + öğrenci/okul onayı. Şimdi sabit `AYSE-2026`.
- [ ] Öğretmen↔sınıf kaydı okul yönetimi tarafından doğrulansın.

## 2. Veritabanı şeması (öneri: PostgreSQL)
- `users(id, role, name, email, password_hash, created_at)`
- `students(user_id, grade, school_id)` · `parent_links(parent_id, student_id, verified_at)` · `classes(id, teacher_id, grade, label)` · `class_students(class_id, student_id)`
- `pretest_results(id, student_id, grade, tier, started_at, channel_scores jsonb, dominant, details jsonb)`
- `wellbeing_checkins(id, student_id, date, energy, stress, motivation)` (günde en çok 1 kayıt)
- `messages(id, conversation_id, sender_id, body, created_at, read_at)` · `conversations(id, parent_id, teacher_id, student_id)`
- `audit_log(id, actor_id, action, subject_student_id, at)` (kim hangi öğrencinin verisine baktı)

## 3. Gerçek zamanlı sohbet (`messageService.js`)
- [ ] WebSocket (FastAPI WebSocket ya da Supabase Realtime); `subscribe()` aynı arayüzle sunucu olaylarını dinlesin.
- [ ] Mesajı sunucuda doğrula (yalnızca konuşma tarafları), hız sınırı, uzunluk sınırı, zararlı içerik süzme.
- [ ] Çevrimdışı gönderim kuyruğu, okundu bilgisinin sunucudan gelmesi, push/e-posta bildirimi.
- [ ] Mesaj geçmişi saklama süresi ve silme hakkı.

## 4. KVKK / gizlilik (çocuk verisi, hassas veri)
- [ ] Aydınlatma metni ve **veli açık rızası** (18 yaş altı); duygu check-in'i için ayrı, geri alınabilir onay.
- [ ] Veri minimizasyonu: yalnızca gerekli alanlar; ruhsal iyi oluş verisi **özel nitelikli** sayılabilir → ayrı şifreli saklama ve sıkı erişim.
- [ ] Aktarımda TLS, beklemede şifreleme (disk + alan düzeyinde duygu/mesaj şifreleme).
- [ ] Erişim kaydı (denetim günlüğü), saklama süresi, silme/anonimleştirme ve veri taşıma talepleri.
- [ ] LLM'e öğrenci adı/kimliği gönderilmediğini sözleşmeyle ve kodla garanti et (şu an gönderilmiyor); sağlayıcıyla veri işleme sözleşmesi.
- [ ] Çerez/analitik yok; eklenecekse rıza yönetimi.
- [ ] "IQ puanı / tanı" ifadesi kullanılmaz; ruhsal göstergeler **gözlemseldir**: ürün metinlerinde bu uyarı korunsun, klinik iddia hukuken gözden geçirilsin.

## 5. Ön-test, grafikler ve içerik
- [ ] Ön-test sonuçlarını `POST /pretest-results` ile kaydet; ebeveyn/öğretmen panelleri sunucudan okusun (şimdi `mg:pretest` olayı + localStorage).
- [ ] Akademik ilerleme ve ünite başarıları şimdi **seed verisi**; backend'deki `mastery` ve olay günlüğünden hesaplansın.
- [ ] Soru bankasını bir pedagojik inceleme ve **psikometrik kalibrasyon** (madde zorluğu, ayırt edicilik) sürecinden geçir; kademe başına 12 soru kısa bir tarama içindir.
- [ ] Odaklanma/yorgunluk göstergesi şimdi tek testin yanıt sürelerinden; birden çok oturumla doğrulanmalı.
- [ ] Erişilebilirlik denetimi (ekran okuyucu, klavye, kontrast); işitsel sorular için gerçek cihazlarda ses testi.

## 6. Altyapı
- [ ] Docker + ortam değişkenleri, `.env` yönetimi (sır yönetimi), CI'da e2e (Playwright) testleri.
- [ ] Hata izleme ve günlükleme (kişisel veri sızdırmadan).
- [ ] Hız sınırlama ve CORS'u üretim alan adına kısıtla.
