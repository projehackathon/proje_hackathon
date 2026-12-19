import assert from 'node:assert/strict'
import { SURFACES, circuit, criticalAngle, horizontal, incline } from '../src/labs/physics.js'

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`)
const w = SURFACES.ahsap
// kritik açının hemen altında durgun, hemen üstünde kayıyor
const crit = criticalAngle(w.mu_s); close(crit, 26.565, 0.01)
assert.equal(incline({ angleDeg: crit - 0.5, m: 2, ...w }).state, 'durgun')
assert.equal(incline({ angleDeg: crit + 0.5, m: 2, ...w }).state, 'kayiyor')
// durgunken sürtünme = ağırlık bileşeni (statik denge)
const r = incline({ angleDeg: 20, m: 3, ...w }); close(r.friction, r.drive); assert.equal(r.a, 0)
// kayarken a = g(sinθ − μk cosθ), kütleden bağımsız
const a1 = incline({ angleDeg: 40, m: 1, ...w }).a, a2 = incline({ angleDeg: 40, m: 9, ...w }).a
close(a1, a2); close(a1, 9.8 * (Math.sin(40 * Math.PI / 180) - 0.3 * Math.cos(40 * Math.PI / 180)))
// buzda 10° bile kayar (tan10°=.176 > .1), kauçukta 40° durgun (tan40°=.84 < 1.0)
assert.equal(incline({ angleDeg: 10, m: 1, ...SURFACES.buz }).state, 'kayiyor')
assert.equal(incline({ angleDeg: 40, m: 1, ...SURFACES.kaucuk }).state, 'durgun')
// yatay: eşik μs·m·g
const h = horizontal({ F: 0.5 * 2 * 9.8 - 0.01, m: 2, ...w }); assert.equal(h.state, 'durgun')
assert.equal(horizontal({ F: 0.5 * 2 * 9.8 + 0.01, m: 2, ...w }).state, 'kayiyor')
// devre: seri 6+3 = 9 Ω, 18 V → 2 A; paralel 6||3 = 2 Ω → 9 A
const s = circuit({ V: 18, R: [6, 3], mode: 'seri' }); close(s.total, 9); close(s.I, 2); close(s.branches[0].V, 12); close(s.branches[1].V, 6)
const p = circuit({ V: 18, R: [6, 3], mode: 'paralel' }); close(p.total, 2); close(p.I, 9); close(p.branches[0].I, 3); close(p.branches[1].I, 6)
// yanlış bağlantılar uyarı verir
assert.equal(circuit({ V: 9, R: [3], mode: 'seri', ammeter: 'paralel' }).ammeterReading, null)
assert.match(circuit({ V: 9, R: [3], mode: 'seri', voltmeter: 'seri' }).warning, /PARALEL/)
// güç korunumu: Σ P = V·I
close(s.power.reduce((x, y) => x + y, 0), 18 * s.I); close(p.power.reduce((x, y) => x + y, 0), 18 * p.I)
console.log('Fizik testleri geçti')

// ---- Makara, serbest düşme, kimya
import { ALKALI, PLANETS, atwood, blockTackle, equation, floats, freeFall, h2Volume } from '../src/labs/physics.js'
const ideal = blockTackle({ W: 20, n: 4, eff: 1 }); close(ideal.F, 20 * 9.8 / 4); assert.equal(ideal.ropePerLift, 4)
assert.ok(blockTackle({ W: 20, n: 4, eff: 0.8 }).F > ideal.F) // sürtünme → daha çok kuvvet
const at = atwood({ m1: 3, m2: 1 }); close(at.a, 9.8 * 2 / 4); close(at.T, 2 * 3 * 1 * 9.8 / 4)
assert.equal(atwood({ m1: 2, m2: 2 }).a, 0)
// serbest düşme: boşlukta t=√(2h/g), v=g·t; Ay'da daha yavaş; direnç varken uç hız aşılmaz
const ff = freeFall({ h: 80, g: 9.8 }); close(ff.tFall, Math.sqrt(2 * 80 / 9.8), 0.02); close(ff.vImpact, 9.8 * ff.tFall, 0.1)
assert.ok(freeFall({ h: 80, g: PLANETS.ay.g }).tFall > ff.tFall)
const drag = freeFall({ h: 2000, g: 9.8, m: 1, k: 0.2 }); assert.ok(drag.vImpact <= drag.vTerminal + 1e-6); close(drag.vImpact, drag.vTerminal, 0.5)
assert.ok(freeFall({ h: 100, g: 9.8, m: 1, k: 0.5 }).tFall > freeFall({ h: 100, g: 9.8 }).tFall) // direnç süreyi uzatır
// kimya: Li, Na, K suda yüzer; Rb, Cs batar; hacim mol hesabıyla
assert.deepEqual(Object.keys(ALKALI).filter(floats), ['Li', 'Na', 'K'])
close(h2Volume('Na', 0.023), (0.023 / 22.99 / 2) * 24000, 1e-9)
assert.ok(h2Volume('Li') > h2Volume('Cs')) // aynı kütlede Li daha çok mol
assert.equal(equation('Na'), '2Na + 2H₂O → 2NaOH + H₂')
console.log('Makara, serbest düşme ve kimya testleri geçti')
