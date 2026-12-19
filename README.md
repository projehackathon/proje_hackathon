# MindGraph

**Öğrenciyi sistemden koparmayan, duygu ve davranış odaklı, çizge tabanlı öğrenme mentoru.**
1–12. sınıf, tüm dersler (demo: 8. sınıf Fen, *Basınç*) · Hackathon Tema 1 (Sanal Laboratuvar) + Tema 2 (Kişiselleştirme, Okul Terkini Önleme) + Tema 3 (Öğretmeni Güçlendiren YZ)

Öğrenci zorlandığında sistem bunu davranışından (hızlı yanlışlar, yarıda bırakılan içerik) ve yazdığı mesajdan (*"Bunu zaten yapamıyorum"*) fark eder. Konu haritasında bir adım geri gidip kısa bir özet ve kolay sorular verir, sonra sanal bir deneyle konuya geri döndürür. Öğretmen de *"Ayşe'nin sorunu bilgi eksiği değil, kaygı"* gibi açıklanabilir bir uyarı görür.

## Çalıştırma

**Backend** (Python 3.11 ve üzeri):
```bash
cd backend
python -m venv .venv
.venv/Scripts/activate        # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
pytest -q
```

**Frontend** (Node 20 ve üzeri):
```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173 (/api → :8000)
```

Tarayıcıda **Geliştirici paneli → ▶ Demo senaryosunu oynat** düğmesi tüm akışı baştan sona çalıştırır.

## Klasörler ve sahipleri
| Yol | Ne | Sahibi |
|---|---|---|
| `contracts/` | **Sözleşmeler**: API, müfredat şeması, olaylar. Değiştirmeden önce ekibe sorun | Ortak |
| `backend/app/engine/` (emotion.py hariç), `backend/app/main.py`, `backend/app/curriculum.py` | Risk, öneri, profil motoru ve API | Kişi 1 |
| `backend/app/content/`, `backend/app/engine/emotion.py`, `tools/`, `data/` | LLM, kazanım aktarma, içerik üretimi, müfredat verisi | Kişi 2 |
| `frontend/` | Tüm arayüz ve laboratuvarlar | Kişi 3 |
| `docs/GOREVLER.md`, `docs/promptlar/` | **Görev dağılımı ve kişi başı prompt'lar** | Ortak |
| `docs/TASARIM.md`, `docs/KAYNAKLAR.md` | Tasarım, formüller ve akademik kaynaklar (S1–S9) | Ortak |

## API
Hedef API ve örnek yanıtlar: **[contracts/api.md](contracts/api.md)** (tek doğru kaynak). Kişi 1'in PR-1'i girene kadar backend eski uçları (`/graph`, `/content/n03` …) sunar.

Kalite ve arayüz iyileştirmeleri: [docs/IYILESTIRMELER.md](docs/IYILESTIRMELER.md) · Ayrıntılı tasarım: [docs/TASARIM.md](docs/TASARIM.md) · Kaynaklar: [docs/KAYNAKLAR.md](docs/KAYNAKLAR.md)
