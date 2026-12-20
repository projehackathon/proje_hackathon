import os
import tempfile

# Testler gerçek veritabanına yazmasın: her test oturumu geçici bir SQLite dosyası kullanır.
os.environ["KITABIM_DB"] = os.path.join(tempfile.mkdtemp(prefix="kitabim_test_"), "test.db")
# Eski API testleri yetkisiz çalışır; yetki kuralları test_auth.py içinde açıkça sınanır.
os.environ.setdefault("AUTH_REQUIRED", "0")
