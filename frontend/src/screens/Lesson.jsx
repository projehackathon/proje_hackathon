// TODO(Kişi B): Ders ekranı (ana ekran).
// - getContent(nodeId) ile özet/soruları al; soru gösterirken süreyi ölç (time_s).
// - Cevapta: postEvent('ANSWER_SUBMITTED', { node_id, question_id, correct, time_s, presentation })
// - İçerik kapanınca: postEvent('CONTENT_VIEWED', { node_id, content_type, progress })
// - İpucu: postEvent('HINT_REQUESTED', { node_id, question_id })
// - Sohbet kutusu: postEvent('CHAT_MESSAGE_SENT', { text, message_id })
//   EMOTION_DETECTED.ask_self_report true ise 😟 😐 🙂 😴 tek tık sorusu → postEvent('SELF_REPORT_SUBMITTED', { label })
//   Emoji → etiket: 😟 kaygı, 😐 kafa_karışıklığı, 🙂 motivasyonlu, 😴 bıkkınlık
// - Her dönen CONTENT_RECOMMENDED sıradaki içeriktir: content_type 'lab' ise lab_id'ye göre LabKum/LabTank aç.
// - Risk göstergesi: DROPOUT_RISK_UPDATED.level (green/yellow/red). Örnek kullanım: screens/DevPanel.jsx
export default function Lesson() {
  return <div className="card"><h2>Ders</h2><p>Kişi B dolduracak. Akış dosyanın başındaki yorumda; örnek kod DevPanel.jsx'te.</p></div>
}
