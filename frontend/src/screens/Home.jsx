// Tanıtım sayfası: ürün ne yapar, nasıl çalışır. Sayılar gerçek katalogdan gelir.
import { ArrowRight, Compass, FlaskConical, HeartHandshake, LayoutDashboard, Route, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getCatalog } from '../api.js'
import { Button, Card } from '../components.jsx'

const FEATURES = [
  [HeartHandshake, 'Zorlandığını fark eder', 'Çok hızlı verilen yanlış cevapları ve "yapamıyorum" gibi mesajları birlikte değerlendirir. Tek bir sinyale güvenmez.'],
  [Route, 'Yolu sana göre ayarlar', 'Gerekirse bir önceki konuya, hatta önceki sınıfa döner. Kısa bir özet ve kolay sorularla güvenini toparlar, sonra kaldığın yere getirir.'],
  [FlaskConical, 'Deneyerek öğretir', 'Laboratuvarı olmayan okullarda tarayıcıda çalışan sanal deneyler: önce tahmin et, sonra gözle, en son açıkla.'],
  [LayoutDashboard, 'Öğretmene neden söyler', '"Ayşe\'nin sorunu bilgi eksiği değil, kaygı" gibi açıklanabilir uyarılar. Öğretmen kime, ne zaman yardım edeceğini bilir.'],
]

export default function Home({ onStart, onTeacher, onLabs }) {
  const [stats, setStats] = useState(null)
  useEffect(() => {
    getCatalog().then((c) => {
      const dersler = c.siniflar.flatMap((s) => s.dersler)
      setStats({ sinif: c.siniflar.length, ders: dersler.length, konu: dersler.reduce((a, d) => a + (d.konu_sayisi ?? 0), 0) })
    }).catch(() => {})
  }, [])

  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-14 text-white sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-fuchsia-300/20 blur-3xl" />
        <div className="relative max-w-2xl animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium backdrop-blur">
            <Sparkles className="size-4" /> 1–12. sınıf · MEB öğretim programı
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Öğrenciyi kaybetmeden önce fark eden öğrenme mentoru
          </h1>
          <p className="mt-4 text-lg text-indigo-100">
            MindGraph her öğrencinin nasıl öğrendiğini, ne hissettiğini ve hangi konunun hangisine dayandığını birlikte izler.
            Zorlandığı anda yolunu ayarlar.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" variant="dark" className="bg-white !text-slate-900 hover:!bg-indigo-50" onClick={onStart}>
              Öğrenmeye başla <ArrowRight className="size-5" />
            </Button>
            <Button size="lg" variant="ghost" className="!text-white hover:!bg-white/10" onClick={onTeacher}>Öğretmen paneli</Button>
          </div>
        </div>
        {stats && (
          <dl className="relative mt-12 grid max-w-xl grid-cols-3 gap-4">
            {[['sınıf', stats.sinif], ['ders', stats.ders], ['konu', stats.konu.toLocaleString('tr-TR')]].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-white/10 px-4 py-3 backdrop-blur">
                <dt className="text-sm text-indigo-100">{k}</dt>
                <dd className="text-2xl font-extrabold">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Nasıl çalışır?</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([Icon, title, text], i) => (
            <Card key={title} className="p-5 animate-rise" style={{ animationDelay: `${i * 60}ms` }}>
              <span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent"><Icon className="size-5" /></span>
              <h3 className="mt-4 font-bold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <Compass className="size-6 text-accent" />
            <h2 className="text-xl font-bold text-slate-900">Dürüst yapay zekâ</h2>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-slate-600">
            <li>• Yapay zekânın bulduğu duygu ile öğrencinin söylediği yalnızca <b>%39</b> örtüşüyor (Daş vd., 2024). Bu yüzden öğrenciye <b>sorarız</b>.</li>
            <li>• Kazanımlar MEB programlarından aktarılır; PDF'te geçmeyen kazanım sisteme girmez.</li>
            <li>• Her yapay zekâ içeriği bağımsız bir çözücüyle kontrol edilir ve <b>"öğretmen onayı bekliyor"</b> etiketi taşır.</li>
          </ul>
        </Card>
        <Card className="flex flex-col justify-between bg-gradient-to-br from-emerald-50 to-teal-50 p-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Sanal laboratuvar</h2>
            <p className="mt-2 text-sm text-slate-600">Basınç ünitesinde iki deney: kumda batma ve delikli su tankı.</p>
          </div>
          <Button variant="secondary" className="mt-6 self-start" onClick={onLabs}><FlaskConical className="size-4" />Deneyleri aç</Button>
        </Card>
      </section>
    </div>
  )
}
