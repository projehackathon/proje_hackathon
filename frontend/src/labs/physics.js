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

// ------------------------------------------------------------------ Makara (palanga) ve Atwood
/** Palanga: n taşıyıcı ip, verim eff (0-1). F = W·g/(n·eff); ip n kat çekilir, yük 1 kat kalkar. */
export function blockTackle({ W, n, eff = 1, g = G }) {
  return { F: (W * g) / (n * eff), loadWeight: W * g, ropePerLift: n, advantage: (n * eff) }
}

/** Atwood makinesi: sürtünmesiz makara, m1 > m2 ise m1 iner. a = (m1−m2)g/(m1+m2), T = 2 m1 m2 g/(m1+m2). */
export function atwood({ m1, m2, g = G }) {
  return { a: ((m1 - m2) * g) / (m1 + m2), T: (2 * m1 * m2 * g) / (m1 + m2) }
}

// ------------------------------------------------------------------ Serbest düşme
export const PLANETS = {
  dunya: { label: 'Dünya', g: 9.8 }, ay: { label: 'Ay', g: 1.62 }, mars: { label: 'Mars', g: 3.71 }, jupiter: { label: 'Jüpiter', g: 24.8 },
}

/** h: başlangıç yüksekliği (m), k: hava direnci katsayısı (F = k v²; 0 = boşluk), m: kütle. dt ile sayısal integral. */
export function freeFall({ h, g, m = 1, k = 0, dt = 0.002 }) {
  const out = [{ t: 0, y: h, v: 0 }]
  let t = 0, y = h, v = 0
  while (y > 0 && t < 120) {
    const a = g - (k * v * v) / m
    v += a * dt
    y -= v * dt
    t += dt
    if (out.length === 0 || Math.round(t / dt) % 25 === 0) out.push({ t, y: Math.max(0, y), v })
  }
  out.push({ t, y: 0, v })
  return { samples: out, tFall: t, vImpact: v, vTerminal: k > 0 ? Math.sqrt((m * g) / k) : Infinity }
}

// ------------------------------------------------------------------ Kimya: 1A grubu + su
export const ALKALI = {
  Li: { name: 'Lityum', M: 6.94, density: 0.53, reactivity: 1, flame: 'Kırmızı', flameColor: '#ef4444', product: 'LiOH' },
  Na: { name: 'Sodyum', M: 22.99, density: 0.97, reactivity: 2, flame: 'Sarı', flameColor: '#facc15', product: 'NaOH' },
  K: { name: 'Potasyum', M: 39.1, density: 0.86, reactivity: 3, flame: 'Mor (eflatun)', flameColor: '#c084fc', product: 'KOH' },
  Rb: { name: 'Rubidyum', M: 85.47, density: 1.53, reactivity: 4, flame: 'Kırmızı-mor', flameColor: '#e879f9', product: 'RbOH' },
  Cs: { name: 'Sezyum', M: 132.9, density: 1.93, reactivity: 5, flame: 'Mavi-mor', flameColor: '#818cf8', product: 'CsOH' },
}
export const WATER_DENSITY = 1.0
export const MOLAR_VOLUME_ML = 24000 // oda koşullarında 1 mol gaz ≈ 24 L

/** 2M + 2H2O → 2MOH + H2: m gramlık parçadan çıkan H2 hacmi (mL). */
export const h2Volume = (symbol, grams = 0.02) => (grams / ALKALI[symbol].M / 2) * MOLAR_VOLUME_ML
export const floats = (symbol) => ALKALI[symbol].density < WATER_DENSITY
export const equation = (s) => `2${s} + 2H₂O → 2${ALKALI[s].product} + H₂`
