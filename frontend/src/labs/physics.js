// Serbest laboratuvarların fizik hesapları (saf fonksiyonlar; node scripts/test-physics.mjs ile test edilir).
export const G = 9.8

export const SURFACES = {
  buz: { label: 'Buz', mu_s: 0.1, mu_k: 0.05, color: '#bae6fd' },
  ahsap: { label: 'Ahşap', mu_s: 0.5, mu_k: 0.3, color: '#d6a56b' },
  kaucuk: { label: 'Kauçuk', mu_s: 1.0, mu_k: 0.8, color: '#52525b' },
  zimpara: { label: 'Zımpara', mu_s: 1.2, mu_k: 1.0, color: '#a8a29e' },
}

/** Eğik düzlemde blok: açı (derece), kütle (kg), yüzey. Ek dış kuvvet yok (yalnızca ağırlık). */
export function incline({ angleDeg, m, mu_s, mu_k, g = G }) {
  const th = (angleDeg * Math.PI) / 180
  const N = m * g * Math.cos(th)
  const drive = m * g * Math.sin(th) // eğim boyunca ağırlık bileşeni
  const fsMax = mu_s * N
  if (drive <= fsMax) return { state: 'durgun', N, drive, friction: drive, a: 0, fsMax }
  const fk = mu_k * N
  return { state: 'kayiyor', N, drive, friction: fk, a: (drive - fk) / m, fsMax }
}

/** Kaymanın başladığı kritik açı (derece): tan θ = μs. */
export const criticalAngle = (mu_s) => (Math.atan(mu_s) * 180) / Math.PI

/** Yatay yüzeyde dış kuvvet F ile çekilen blok. */
export function horizontal({ F, m, mu_s, mu_k, g = G }) {
  const N = m * g
  const fsMax = mu_s * N
  if (F <= fsMax) return { state: 'durgun', N, friction: F, a: 0, fsMax }
  const fk = mu_k * N
  return { state: 'kayiyor', N, friction: fk, a: (F - fk) / m, fsMax }
}

/**
 * Basit devre: pil V (iç direnç yok), dirençler R[] seri ya da paralel.
 * Ampermetre doğru bağlanırsa (seri) kolun akımını, yanlış (paralel) bağlanırsa kısa devre uyarısı verir.
 * Voltmetre doğru (paralel) bağlanırsa direnç gerilimini, yanlış (seri) bağlanırsa ~0 akım ve ~V okur.
 */
export function circuit({ V, R, mode, ammeter = 'seri', voltmeter = 'paralel' }) {
  const total = mode === 'seri' ? R.reduce((a, r) => a + r, 0) : 1 / R.reduce((a, r) => a + 1 / r, 0)
  const I = V / total
  const branches = mode === 'seri' ? R.map((r) => ({ R: r, V: I * r, I })) : R.map((r) => ({ R: r, V, I: V / r }))
  const power = branches.map((b) => b.V * b.I)
  const short = ammeter === 'paralel' // ideal ampermetre direnci 0: paralel bağlanırsa kısa devre
  return {
    total, I, branches, power,
    ammeterReading: short ? null : I,
    voltmeterReading: voltmeter === 'paralel' ? branches[0].V : V, // yanlışsa pil gerilimini gösterir, akım ~0
    warning: short ? 'Ampermetre paralel bağlandı: kısa devre! Ampermetre devreye SERİ bağlanmalıdır.'
      : voltmeter === 'seri' ? 'Voltmetre seri bağlandı: devre akımı ~0 olur. Voltmetre elemana PARALEL bağlanmalıdır.' : null,
    effectiveI: voltmeter === 'seri' ? 0 : I,
  }
}
