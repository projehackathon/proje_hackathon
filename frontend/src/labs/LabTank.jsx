// TODO(Kişi B): lab_tank (docs/TASARIM.md §5). Delik derinliği (3 delik) + sıvı (zeytinyağı/su/tuzlu su) + kap şekli (dar/geniş) → fışkırma mesafesi ∝ yoğunluk×derinlik; kap şekli basıncı DEĞİŞTİRMEZ. Soru: Barajın altı neden kalın?
// Akış: Tahmin et → Gözle → Açıkla.
//  - Başlarken: postEvent('LAB_STARTED', { lab_id: 'lab_tank', node_id: 'n06', prediction })
//  - Bitince:   postEvent('LAB_COMPLETED', { lab_id: 'lab_tank', node_id: 'n06', trials, controlled_ratio,
//                 prediction_correct, time_to_correct_s, misconception_resolved, success })
//  - controlled_ratio: denemelerin kaçında yalnızca TEK değişken değiştirildi (kontrollü deney becerisi).
//  - Çizim: <canvas> + requestAnimationFrame yeterli; kütüphane gerekmez.
export default function LabTank() {
  return <div className="card"><h2>Sanal Laboratuvar: lab_tank</h2><p>Kişi B dolduracak. Tanım dosyanın başında.</p></div>
}
