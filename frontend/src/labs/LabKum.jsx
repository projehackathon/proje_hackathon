// TODO(Kişi B): lab_kum (docs/TASARIM.md §5). Ağırlık kaydırıcısı (10-50 N) + tuğla yüzü (küçük/orta/büyük) → batma derinliği ∝ F/A. Soru: Kar ayakkabısı neden batmayı azaltır?
// Akış: Tahmin et → Gözle → Açıkla.
//  - Başlarken: postEvent('LAB_STARTED', { lab_id: 'lab_kum', node_id: 'n03', prediction })
//  - Bitince:   postEvent('LAB_COMPLETED', { lab_id: 'lab_kum', node_id: 'n03', trials, controlled_ratio,
//                 prediction_correct, time_to_correct_s, misconception_resolved, success })
//  - controlled_ratio: denemelerin kaçında yalnızca TEK değişken değiştirildi (kontrollü deney becerisi).
//  - Çizim: <canvas> + requestAnimationFrame yeterli; kütüphane gerekmez.
export default function LabKum() {
  return <div className="card"><h2>Sanal Laboratuvar: lab_kum</h2><p>Kişi B dolduracak. Tanım dosyanın başında.</p></div>
}
