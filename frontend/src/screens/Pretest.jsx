// TODO(Kişi B): Ön-test ekranı.
// 1) getPretest() ile 9 maddeyi al (cevaplar gelmez).
// 2) Tipler: secim (şık), acik_uclu (metin kutusu), sira (sürükle/sırala), likert (1-5), senaryo (şık).
// 3) Başlarken postEvent('DIAGNOSTIC_STARTED'), bitince postEvent('DIAGNOSTIC_COMPLETED', { responses: { v1: 'c', s2: 'metin', s3: ['x','y','z','w'], a1: 4, ... } })
// 4) Dönen PROFILE_ASSIGNED'ı göster: "Bu bir etiket değil, başlangıç hipotezi" notuyla.
export default function Pretest() {
  return <div className="card"><h2>Ön-Test</h2><p>Kişi B dolduracak. Akış dosyanın başındaki yorumda.</p></div>
}
