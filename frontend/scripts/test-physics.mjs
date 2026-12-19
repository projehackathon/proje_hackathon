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
