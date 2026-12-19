// Mock backend: VITE_MOCK=1 iken api.js bütün istekleri buraya yollar.
// Şekiller contracts/api.md ve contracts/events.schema.json'a uyar. Kurallar bilerek basit tutuldu:
// gerçek risk/öneri motoru backend'dedir; bu dosya yalnızca arayüzün backend'siz açılması içindir.
import { CATALOG } from './fixtures/catalog.js'
import FEN8 from './fixtures/s08_fen.json'
import K03 from './fixtures/s08.fen.u03.k03.json'
import K06 from './fixtures/s08.fen.u03.k06.json'
import ONTEST from './fixtures/ontest.json'

const CONTENT = { [K03.node_id]: K03, [K06.node_id]: K06 }
const NODE_RE = /^s(0[1-9]|1[0-2])\.([a-z0-9_]+)\.u(\d{2})\.k(\d{2})$/
const pad = (n) => String(n).padStart(2, '0')

// ----------------------------------------------------------------- müfredat
const curricula = { '8/fen': FEN8 }

function findCatalogDers(sinif, dersId) {
  return CATALOG.siniflar.find((s) => s.sinif === sinif)?.dersler.find((d) => d.ders_id === dersId)
}

/** fen 8 dışındaki dersler için 2 ünite × 3 konuluk örnek çizge üretir. */
function getCurriculum(sinif, dersId) {
  const key = `${sinif}/${dersId}`
  if (curricula[key]) return curricula[key]
  const ders = findCatalogDers(sinif, dersId)
  if (!ders) return null
  const pre = `s${pad(sinif)}.${dersId}`
  const uniteler = [1, 2].map((u) => {
    const konular = [1, 2, 3].map((k) => ({
      id: `${pre}.u${pad(u)}.k${pad(k)}`,
      ad: `${ders.ders_adi}: ${u}. ünite, ${k}. konu`,
      zorluk: 0.2 + 0.15 * k,
      icerik_turleri: ['ozet', 'soru', 'kolay_soru'],
      kazanim_kodlari: [],
      lab_id: null,
    }))
    const onkosullar = [
      { from: konular[0].id, to: konular[1].id, weight: 0.8 },
      { from: konular[1].id, to: konular[2].id, weight: 0.8 },
    ]
    return { id: `${pre}.u${pad(u)}`, sira: u, ad: `${u}. Ünite (örnek)`, kazanimlar: [], konular, onkosullar }
  })
  curricula[key] = { schema_version: '1.0.0', sinif, ders_id: dersId, ders_adi: ders.ders_adi, durum: ders.durum, uniteler }
  return curricula[key]
}

function curriculumOf(nodeId) {
  const m = NODE_RE.exec(nodeId || '')
  return m ? getCurriculum(Number(m[1]), m[2]) : null
}

function nodeInfo(nodeId) {
  const cur = curriculumOf(nodeId)
  if (!cur) return null
  for (const u of cur.uniteler) {
    const k = u.konular.find((x) => x.id === nodeId)
    if (k) return { ...k, unite_id: u.id, unite_ad: u.ad }
  }
  return null
}

const edges = (nodeId) => (curriculumOf(nodeId)?.uniteler ?? []).flatMap((u) => u.onkosullar)
const firstNode = (cur) => cur.uniteler[0]?.konular[0]?.id ?? null

// ----------------------------------------------------------------- içerik
const pendingCount = {}

function getContent(nodeId) {
  const node = nodeInfo(nodeId)
  if (!node) return [404, { detail: 'Bilinmeyen düğüm' }]
  if (CONTENT[nodeId]) return [200, { durum: 'hazir', node, ...CONTENT[nodeId] }]
  // Elle yazılmamış konu: iki kez 202 (LLM üretiyor), sonra 'llm' taslağı.
  pendingCount[nodeId] = (pendingCount[nodeId] ?? 0) + 1
  if (pendingCount[nodeId] <= 2) return [202, { durum: 'uretiliyor', tekrar_dene_ms: 1500 }]
  const q = (id, soru, secenekler, dogru, zorluk, median) => ({
    id, soru, secenekler, dogru, zorluk, median_time_s: median, ipucu: 'Özeti bir kez daha oku.', kaynak: 'Mock (LLM taslağı taklidi)',
  })
  CONTENT[nodeId] = {
    node_id: nodeId,
    ozet: `"${node.ad}" konusunun kısa özeti. Bu metin mock modunda üretildi; gerçek sistemde içerik LLM ile kazanım metninden hazırlanır ve öğretmen onayı bekler.`,
    video: null,
    sorular: [
      q(`q_${nodeId}_1`, `"${node.ad}" ile ilgili hangisi doğrudur?`, { a: 'Özette anlatılan ilke', b: 'İlgisiz bir ifade', c: 'Ters bir ifade' }, 'a', 'orta', 30),
      q(`q_${nodeId}_2`, 'Özetteki ana fikir nedir?', { a: 'Rastgele bir bilgi', b: 'Konunun temel kavramı' }, 'b', 'orta', 30),
    ],
    kolay_sorular: [
      q(`e_${nodeId}_1`, 'Bu konuyu özetten okudun mu?', { a: 'Evet', b: 'Hayır' }, 'a', 'kolay', 15),
      q(`e_${nodeId}_2`, 'Ana kavram özette geçiyor mu?', { a: 'Evet', b: 'Hayır' }, 'a', 'kolay', 15),
    ],
    uretim: 'llm',
    model: 'mock',
    dogrulandi: false,
  }
  return [200, { durum: 'hazir', node, ...CONTENT[nodeId] }]
}

function medianTime(nodeId, qid) {
  const c = CONTENT[nodeId]
  const q = c && [...c.sorular, ...c.kolay_sorular].find((x) => x.id === qid)
  return q?.median_time_s ?? 25
}

// ----------------------------------------------------------------- öğrenci durumu
const students = {}
const level = (r) => (r >= 0.6 ? 'red' : r >= 0.35 ? 'yellow' : 'green')
const clamp = (x) => Math.round(Math.min(1, Math.max(0, x)) * 100) / 100

function st(id) {
  if (!students[id])
    students[id] = {
      student_id: id, risk: 0.1, streak: 0, correctRun: 0, emotion: 'nötr', conf: 0, mastery: {},
      sinif: 8, ders_id: 'fen', current_node: 's08.fen.u03.k06', returning_to: null, pending: null, explanation: null,
      profile: { w_visual: 0.5, w_verbal: 0.5, w_affective: 0.5, mixed: true },
    }
  return students[id]
}

function ev(type, producer, payload, sid) {
  return { event_id: crypto.randomUUID(), event_type: type, schema_version: '1.0.0', student_id: sid, timestamp: new Date().toISOString(), producer, payload }
}

function rec(s, nodeId, { backstep = false, contentType, pkg, reason, score = 0.7 } = {}) {
  const n = nodeInfo(nodeId)
  const lab = n?.lab_id ?? null
  const package_ = pkg ?? (lab && contentType === 'lab' ? ['lab', 'soru'] : ['ozet', 'soru', 'soru'])
  return {
    node_id: nodeId, node_name: n?.ad ?? nodeId, content_type: contentType ?? package_[0], package: package_,
    score, backstep, lab_id: package_.includes('lab') ? lab : null, reason: reason ?? 'Sıradaki konu.',
  }
}

function recommend(s) {
  const cur = s.current_node
  // Geri adım: aynı konuda 3 yanlış art arda → en zayıf önkoşul
  if (s.streak >= 3) {
    const pres = edges(cur).filter((e) => e.to === cur).map((e) => e.from)
    if (pres.length) {
      const p = pres.sort((a, b) => (s.mastery[a] ?? 0.3) - (s.mastery[b] ?? 0.3))[0]
      s.returning_to = cur
      s.streak = 0
      return rec(s, p, {
        backstep: true, pkg: ['ozet', 'kolay_soru', 'kolay_soru'], score: 0.72,
        reason: `Risk ${s.risk} / duygu '${s.emotion}': önce önkoşul '${nodeInfo(p)?.ad}' ile özgüven toparlanıyor.`,
      })
    }
  }
  // Önkoşul toparlandı → asıl konuya, laboratuvarla dön
  if (s.returning_to && s.correctRun >= 2) {
    const back = s.returning_to
    s.returning_to = null
    return rec(s, back, { contentType: nodeInfo(back)?.lab_id ? 'lab' : 'ozet', reason: 'Önkoşul toparlandı; asıl konuya deneyle dönülüyor.' })
  }
  return rec(s, cur, { reason: 'Mevcut konuda devam.' })
}

function nextNode(nodeId) {
  const out = edges(nodeId).filter((e) => e.from === nodeId).map((e) => e.to)
  if (out.length) return out[0]
  const cur = curriculumOf(nodeId)
  const all = cur?.uniteler.flatMap((u) => u.konular.map((k) => k.id)) ?? []
  return all[all.indexOf(nodeId) + 1] ?? nodeId
}

function detectEmotion(text) {
  const t = text.toLocaleLowerCase('tr')
  if (/yapamıyorum|yapamam|korkuyorum|beceremiyorum|zor/.test(t)) return ['kaygı', 0.85, 'yapamıyorum/zor ifadesi']
  if (/sıkıldım|sıkıcı|bıktım/.test(t)) return ['bıkkınlık', 0.8, 'sıkıldım ifadesi']
  if (/anlamadım|karıştı|anlamıyorum/.test(t)) return ['kafa_karışıklığı', 0.75, 'anlamadım ifadesi']
  if (/anladım|kolay|harika|süper/.test(t)) return ['motivasyonlu', 0.75, 'olumlu ifade']
  return ['nötr', 0.4, 'belirgin ipucu yok']
}

function riskEvent(s, sid) {
  const lv = level(s.risk)
  if (lv === 'green') s.explanation = null
  else if (s.emotion === 'kaygı') s.explanation = `${sid}'nin sorunu bilgi eksiği değil, kaygısı yüksek; son soruları çok hızlı geçti.`
  else s.explanation = `${sid} son sorularda zorlanıyor (art arda yanlış).`
  return ev('DROPOUT_RISK_UPDATED', 'behavior_engine', {
    risk: s.risk, raw: s.risk, level: lv,
    features: { streak: s.streak, emotion: s.emotion }, modality_missing: [],
  }, sid)
}

function scorePretest(r) {
  const key = Object.fromEntries(ONTEST.items.filter((i) => i.dogru).map((i) => [i.id, i.dogru]))
  const ok = (id) => JSON.stringify(r[id]) === JSON.stringify(key[id])
  const vis = ['v1', 'v2', 'v3'].filter(ok).length / 3
  const s2 = String(r.s2 ?? '').toLocaleLowerCase('tr')
  const verb = (Number(ok('s1')) + Number(ok('s3')) + (/(yüzey|yuzey|alan|geniş)/.test(s2) ? 1 : 0)) / 3
  const a1 = Number(r.a1 ?? 3), a2 = 6 - Number(r.a2 ?? 3)
  const a3 = { a: 1, b: 1, c: 0.5, d: 0 }[r.a3] ?? 0.5
  const aff = clamp(1 - ((a1 - 1) / 4 + (a2 - 1) / 4 + a3) / 3) // yüksek = duyuşsal destek ihtiyacı
  const tot = vis + verb || 1
  const wv = clamp(0.3 + 0.4 * (vis / tot))
  return {
    w_visual: wv, w_verbal: clamp(1 - wv), w_affective: aff, mixed: Math.abs(vis - verb) < 0.34,
    confidence: 0.2, raw: { visual: clamp(vis), verbal: clamp(verb), affective: aff },
  }
}

function processEvent(body) {
  const { event_type: t, student_id: sid, payload: p = {} } = body
  const s = st(sid)
  const out = []
  const push = (type, producer, payload) => out.push(ev(type, producer, payload, sid))

  switch (t) {
    case 'SESSION_STARTED': {
      const cur = getCurriculum(p.sinif, p.ders_id)
      if (!cur) throw [404, { detail: 'Bilinmeyen ders' }]
      Object.assign(s, { sinif: p.sinif, ders_id: p.ders_id, streak: 0, correctRun: 0, returning_to: null })
      s.current_node = p.node_id ?? firstNode(cur)
      push('CONTENT_RECOMMENDED', 'recommender', rec(s, s.current_node, { reason: 'Oturum başladı.' }))
      return out
    }
    case 'DIAGNOSTIC_STARTED':
    case 'LAB_STARTED':
      return out
    case 'DIAGNOSTIC_COMPLETED': {
      const prof = scorePretest(p.responses ?? {})
      s.profile = prof
      push('PROFILE_ASSIGNED', 'diagnostic', prof)
      push('CONTENT_RECOMMENDED', 'recommender', recommend(s))
      return out
    }
    case 'ANSWER_SUBMITTED': {
      s.current_node = p.node_id
      const m = s.mastery[p.node_id] ?? 0.3
      if (p.correct) {
        s.streak = 0
        s.correctRun += 1
        s.mastery[p.node_id] = clamp(m + 0.2 * (1 - m))
        s.risk = clamp(s.risk - 0.12)
        s.conf *= 0.6
      } else {
        s.correctRun = 0
        s.streak += 1
        const fast = p.time_s < 0.3 * medianTime(p.node_id, p.question_id)
        if (!fast) s.mastery[p.node_id] = clamp(m * 0.85)
        s.risk = clamp(s.risk + (fast ? 0.155 : 0.1))
      }
      break
    }
    case 'CONTENT_VIEWED':
      s.current_node = p.node_id ?? s.current_node
      s.risk = clamp(s.risk - 0.05 * (p.progress ?? 1))
      break
    case 'HINT_REQUESTED':
      s.risk = clamp(s.risk + 0.02)
      break
    case 'CHAT_MESSAGE_SENT': {
      const [label, confidence, evidence] = detectEmotion(p.text ?? '')
      s.emotion = label
      s.conf = confidence
      const ask = label !== 'nötr' && confidence >= 0.6
      s.pending = ask ? label : null
      if (label === 'kaygı' || label === 'bıkkınlık') s.risk = clamp(s.risk + 0.06)
      push('EMOTION_DETECTED', 'emotion_engine', { label, confidence, evidence, message_id: p.message_id, ask_self_report: ask })
      break
    }
    case 'SELF_REPORT_SUBMITTED':
      if (s.pending && s.pending !== p.label)
        push('SELF_REPORT_MISMATCH', 'emotion_engine', { detected: s.pending, reported: p.label, confidence: s.conf })
      s.emotion = p.label
      s.conf = 0.9
      s.pending = null
      break
    case 'LAB_COMPLETED': {
      s.current_node = p.node_id
      if (p.success) {
        const m = s.mastery[p.node_id] ?? 0.3
        s.mastery[p.node_id] = clamp(m + 0.25 * (1 - m))
        s.streak = 0
        s.risk = 0.14
        s.conf *= 0.6
        if (s.conf < 0.6) s.emotion = 'nötr'
      }
      out.push(riskEvent(s, sid))
      const nxt = p.success ? nextNode(p.node_id) : p.node_id
      push('CONTENT_RECOMMENDED', 'recommender', rec(s, nxt, { reason: p.success ? 'Deney başarılı; sıradaki konuya geçiliyor.' : 'Deneyi bir kez daha dene.' }))
      return out
    }
    default:
      throw [422, { detail: `Arayüz bu olayı gönderemez: ${t}` }]
  }
  out.push(riskEvent(s, sid))
  if (s.risk >= 0.6 && s.explanation)
    push('TEACHER_ALERT_RAISED', 'behavior_engine', { risk: s.risk, primary_cause: s.emotion === 'kaygı' ? 'affect' : 'knowledge', explanation: s.explanation })
  if (t !== 'HINT_REQUESTED') push('CONTENT_RECOMMENDED', 'recommender', recommend(s))
  return out
}

function overview(q) {
  const sinif = q.get('sinif'), ders = q.get('ders_id')
  return Object.values(students)
    .filter((s) => (!sinif || String(s.sinif) === sinif) && (!ders || s.ders_id === ders))
    .map((s) => ({
      student_id: s.student_id, risk: s.risk, level: level(s.risk), emotion: s.conf >= 0.6 ? s.emotion : 'nötr',
      sinif: s.sinif, ders_id: s.ders_id, ders_adi: findCatalogDers(s.sinif, s.ders_id)?.ders_adi ?? s.ders_id, current_node: s.current_node, current_node_name: nodeInfo(s.current_node)?.ad ?? s.current_node,
      explanation: level(s.risk) === 'green' ? null : s.explanation,
    }))
    .sort((a, b) => b.risk - a.risk)
}

function seed() {
  const rows = [
    ['Mehmet', 0.71, 'bıkkınlık', 's08.fen.u03.k04', "Mehmet'in sorunu ilgi kaybı: son 10 dakikada 4 içeriği yarıda bıraktı."],
    ['Zeynep', 0.45, 'kafa_karışıklığı', 's08.fen.u03.k07', 'Zeynep yoğunluk konusunda normal sürede yanlış yapıyor: bilgi eksiği.'],
    ['Can', 0.2, 'motivasyonlu', 's08.fen.u03.k05', null],
    ['Elif', 0.12, 'nötr', 's08.fen.u03.k09', null],
  ]
  for (const [id, risk, emotion, node, explanation] of rows)
    Object.assign(st(id), { risk, emotion, conf: 0.8, current_node: node, explanation, sinif: 8, ders_id: 'fen' })
  return { ok: true, students: rows.map((r) => r[0]) }
}

// ----------------------------------------------------------------- yönlendirici
function route(method, path, body) {
  const url = new URL(path, 'http://mock')
  const p = url.pathname
  let m
  if (method === 'GET' && p === '/health') return [200, { ok: true }]
  if (method === 'GET' && p === '/catalog') return [200, CATALOG]
  if (method === 'GET' && (m = p.match(/^\/curriculum\/(\d+)\/([a-z0-9_]+)$/))) {
    const c = getCurriculum(Number(m[1]), m[2])
    return c ? [200, c] : [404, { detail: 'Bilinmeyen ders' }]
  }
  if (method === 'GET' && (m = p.match(/^\/content\/(.+)$/))) return getContent(decodeURIComponent(m[1]))
  if (method === 'GET' && p === '/pretest') {
    const hidden = new Set(['dogru', 'rubrik', 'puan', 'puanlama'])
    return [200, { items: ONTEST.items.map((it) => Object.fromEntries(Object.entries(it).filter(([k]) => !hidden.has(k)))) }]
  }
  if (method === 'POST' && p === '/events') {
    try {
      return [200, { derived: processEvent(body) }]
    } catch (e) {
      if (Array.isArray(e)) return e
      throw e
    }
  }
  if (method === 'GET' && p === '/teacher/overview') return [200, { students: overview(url.searchParams) }]
  if (method === 'POST' && p === '/demo/seed') return [200, seed()]
  if ((m = p.match(/^\/students\/([^/]+)(\/reset)?$/))) {
    const id = decodeURIComponent(m[1])
    if (method === 'POST' && m[2]) {
      delete students[id]
      return [200, { ok: true }]
    }
    if (method === 'GET') {
      const s = st(id)
      return [200, {
        student_id: id, risk: s.risk, current_node: s.current_node, mastery: s.mastery,
        emotion: { label: s.emotion, confidence: s.conf }, profile: s.profile,
      }]
    }
  }
  return [404, { detail: `Mock: bilinmeyen uç ${method} ${p}` }]
}

/** fetch benzeri: { status, body } döner. Biraz gecikme ekler ki yükleniyor durumları görünsün. */
export async function mockFetch(path, options = {}) {
  await new Promise((r) => setTimeout(r, 120))
  const body = options.body ? JSON.parse(options.body) : undefined
  const [status, data] = route(options.method ?? 'GET', path, body)
  return { status, body: structuredClone(data) }
}
