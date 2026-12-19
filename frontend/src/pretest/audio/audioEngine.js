// Web Audio (ton/ritim) + Web Speech (Türkçe TTS). Hiçbir yol istisna fırlatıp uygulamayı çökertmez:
// destek yoksa ya da izin/otomatik oynatma engeli varsa sonuç 'unsupported' | 'blocked' olarak döner.
let ctx = null
let token = 0 // her yeni oynatma eskisini iptal eder

const AC = () => (typeof window === 'undefined' ? null : window.AudioContext || window.webkitAudioContext || null)
export const toneSupported = () => !!AC()
export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function getCtx() {
  const Ctor = AC()
  if (!Ctor) return null
  if (!ctx) ctx = new Ctor()
  if (ctx.state === 'suspended') await ctx.resume()
  return ctx
}

function beep(c, f, ms, vol = 0.18) {
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime, d = ms / 1000
  o.type = 'sine'
  o.frequency.value = f
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t + d)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + d + 0.02)
}

/** Dizi: [{ f: Hz (0 = sessizlik), d: ms, gap?: ms }]. onStep(i) her adımda çağrılır. */
export async function playTones(seq, { onStep } = {}) {
  const my = ++token
  let c
  try { c = await getCtx() } catch { return 'blocked' }
  if (!c) return 'unsupported'
  for (let i = 0; i < seq.length; i++) {
    if (my !== token) return 'cancelled'
    const s = seq[i]
    onStep?.(i)
    if (s.f > 0) beep(c, s.f, s.d)
    await sleep(s.d + (s.gap ?? 60))
  }
  onStep?.(-1)
  return my === token ? 'ok' : 'cancelled'
}

/** Ritim: pattern 1 = vuruş, 0 = sessizlik. */
export const rhythmToTones = (pattern, stepMs = 260) => pattern.map((hit) => ({ f: hit ? 660 : 0, d: stepMs - 90, gap: 90 }))

export async function speak(text) {
  const my = ++token
  if (!speechSupported()) return 'unsupported'
  return new Promise((resolve) => {
    try {
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'tr-TR'
      u.rate = 0.9
      const v = window.speechSynthesis.getVoices().find((x) => x.lang?.toLowerCase().startsWith('tr'))
      if (v) u.voice = v
      u.onend = () => resolve(my === token ? 'ok' : 'cancelled')
      u.onerror = () => resolve('blocked')
      window.speechSynthesis.speak(u)
    } catch {
      resolve('blocked')
    }
  })
}

export function stopAll() {
  token++
  try { if (speechSupported()) window.speechSynthesis.cancel() } catch { /* yok say */ }
}

/** Soru oynatma tanımını çalıştırır. Sonuç: 'ok' | 'unsupported' | 'blocked' | 'cancelled'. */
export async function playDescriptor(p, { onStep } = {}) {
  if (p.type === 'tones') return playTones(p.tones, { onStep })
  if (p.type === 'rhythm') return playTones(rhythmToTones(p.pattern, p.stepMs), { onStep })
  if (p.type === 'rhythm2') {
    const a = await playTones(rhythmToTones(p.a, p.stepMs), { onStep })
    if (a !== 'ok') return a
    await sleep(900)
    return playTones(rhythmToTones(p.b, p.stepMs), { onStep })
  }
  if (p.type === 'speech') return speak(p.text)
  return 'unsupported'
}
