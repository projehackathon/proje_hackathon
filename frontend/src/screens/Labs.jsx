// Sanal laboratuvarlar galerisi. Deneyler derslerin içinde de öneri olarak açılır; burası doğrudan erişim içindir.
import { ArrowRight, Droplets, FlaskConical, Mountain } from 'lucide-react'
import { Badge, Card } from '../components.jsx'

const LABS = [
  ['lab_tank', 'Delikli Su Tankı', Droplets, 'from-sky-500 to-cyan-400', 'Derinlik, sıvının cinsi ve kabın şekli basıncı nasıl etkiler? Kavram yanılgısı: geniş kapta basınç daha mı fazla?', '8. sınıf Fen · Sıvı basıncı'],
  ['lab_kum', 'Kumda Batma', Mountain, 'from-amber-500 to-orange-400', 'Aynı ağırlık farklı yüzeylere konunca ne olur? Kar ayakkabısı neden batmayı azaltır?', '8. sınıf Fen · Katı basıncı'],
]

export default function Labs({ onOpen }) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-accent">Laboratuvarı olmayan okullar için</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Sanal laboratuvar</h1>
        <p className="mt-2 max-w-2xl text-slate-600">Her deney üç adımdır: önce <b>tahmin et</b>, sonra değişkenleri değiştirip <b>gözle</b>, en son <b>açıkla</b>. Sistem her denemede yalnızca bir şeyi değiştirip değiştirmediğine de bakar.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {LABS.map(([id, title, Icon, gradient, text, where]) => (
          <button key={id} onClick={() => onOpen(id)} className="group text-left">
            <Card className="h-full overflow-hidden transition group-hover:-translate-y-1 group-hover:shadow-lg">
              <div className={`grid h-36 place-items-center bg-gradient-to-br ${gradient} text-white`}><Icon className="size-14" strokeWidth={1.5} /></div>
              <div className="p-5">
                <Badge tone="green"><FlaskConical className="size-3" />{where}</Badge>
                <h2 className="mt-3 text-xl font-bold text-slate-900">{title}</h2>
                <p className="mt-1.5 text-sm text-slate-600">{text}</p>
                <span className="mt-4 inline-flex items-center gap-1 font-semibold text-accent">Deneye başla <ArrowRight className="size-4 transition group-hover:translate-x-1" /></span>
              </div>
            </Card>
          </button>
        ))}
      </div>
    </div>
  )
}
