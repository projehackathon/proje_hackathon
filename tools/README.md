# MindGraph içerik ve müfredat araçları

Komutları depo kökünde, Python 3.11 veya üzeriyle çalıştırın. Ayrı bir sanal ortamda `python -m pip install -r backend/requirements.txt` çalıştırın. Gemini için kökteki `.env.example` dosyasını `.env` olarak kopyalayın. Anahtarı yalnızca yerel dosyada veya ortam değişkeninde tutun. `LLM_MODEL` için hesabınızdaki JSON şeması destekleyen model adını kullanın.

## Çevrimdışı kullanım

- `python tools/duygu_olc.py --mock` ile 20 yapay örneği yerel kurallarla sınayın. Gerçek Gemini ölçümü için `--mock` seçeneğini kaldırın. Uygulamanın varsayılanı `EMOTION_PROVIDER=mock`. Canlı sınıflandırma için `llm` seçin. Kimlik kalıpları için yerel kontrol sınırlıdır. Testlerde yalnızca yapay ve kimliksiz mesajlar kullanın.
- `python tools/katalog.py` mevcut dersleri doğrular ve kataloğu günceller. `python tools/onkosul.py` bağlantıları doğrular ve geçersiz olanları ayıklar. `--llm` mevcut önerileri değiştirir.
- `python tools/icerik_uret.py --sinif 8 --ders fen` hazır dosyaları atlar. Diğer hazır dersler 4. sınıf `trafik` ve `insan_haklari`. Eksik konular için önce yerel önbellek, ardından Gemini kullanılır. İçerik servisi bağlantı hatasında yedek döner. Aynı süreçte üretim işi konu başına tekilleştirilir. Üretim başarısız olduğunda yeni deneme için 60 saniye beklenir.
- `cd backend` ardından `python -m pytest -q` ile testleri çalıştırın. Ön testlerin sınıfa göre API'den seçilmesi ve içerik servisini çağıran yeni uçlar backend çekirdeğine aittir. Eski `data/ontest.json` bu geçiş tamamlanana kadar gereklidir.

## Kaynaklar ve yeniden aktarma

[İlkokul ve ortaokul çizelgesini](https://ttkb.meb.gov.tr/meb_iys_dosyalar/2026_09/6aba1693eaf3b700797496_İlköğretim_Kurumları_İlkokul_ve_Ortaokul_Haftalık_Ders_Çizelgesi_115.pdf) ve [Anadolu Lisesi çizelgesini](https://ttkb.meb.gov.tr/meb_iys_dosyalar/2025_05/20144001_202505.pdf) temel aldık. Yabancı dil olarak İngilizceyi seçtik. Lise düzeyinde alternatifli sanat ve spor dersleri ile seçmeli sayısal dersler ayrıca işaretlidir. Kademeli program geçişleri nedeniyle okul ve eğitim yılına göre kapsamı kontrol edin.

`tools/programlar.json` kaynak PDF adreslerini içerir. Bu sürümdeki kazanımlar PDF metninden kod ve başlık kalıplarıyla çıkarıldı. 8. sınıf Fen için Basınç demosunun kimliklerini koruyan 2018 programı kullanıldı. Kaldırma kuvveti ek etkinliktir. İlk demo taslakları Gemini anahtarı gerektirmeden hazırlandı. Otomatik çıkarım, konu sırası, ilişkiler ve üretilen içerikler öğretmen incelemesi gerektirir.

- `python tools/kaynak_dogrula.py` tüm PDF'leri indirerek kayıtlı metin ve kodların kaynakta bulunduğunu denetler. Yerel kopyalar için `--yerel PDF_DIZINI` kullanın. Bu denetim atlanan kazanımları veya yanlış sınıfa atanmış satırları tespit etmez.
- `python tools/mufredat_aktar.py --sinif 8 --ders matematik --pdf URL` tek derste Gemini ile çalışır. Var olan dersin üzerine yazmak için açıkça `--yenile` gerekir. Kimlikler değişirse önkoşulları, laboratuvarları ve hazır içerikleri de gözden geçirin.
- `python tools/toplu_aktar.py --sinif 8 --hedef data/.cache/yenileme` geçici bir klasörde yeni aktarım başlatır. Sınıf seçimi kaldırılırsa tüm dersler işlenir. Her tamamlanan ders kaydedilir ve yeniden çalıştırıldığında atlanır. Büyük PDF'ler birçok istek tüketebilir. Önce tek dersle kotayı kontrol edin.
