// Konu Haritası: Ünite + konular, hâkimiyet çubukları, koyu SVG önkoşul çizgesi ve derse uygun Sanal Laboratuvar kısayolu.
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, FlaskConical, List, Network } from 'lucide-react'
import { getCurriculum, getStudent } from '../api.js'
import { DurumBadge, ErrorBox } from '../components.jsx'
import { labForTopic, labsForSubject, labsForUnit } from '../labs/index.js'

function MasteryBar({ value }) {
  const pct = Math.round((value ?? 0) * 100)
  return (
    <span className="mastery" title={`Hâkimiyet %${pct}`}>
      <span className="mastery-fill" style={{ width: `${pct}%` }} />
      <span className="mastery-text">%{pct}</span>
    </span>
  )
}

function GraphView({ ders, mastery, current, onOpen }) {
  const { nodes, edges, w, h } = useMemo(() => {
    const konular = ders.uniteler.flatMap((u) => u.konular)
    const edges = ders.uniteler.flatMap((u) => u.onkosullar).filter((e) => konular.some((k) => k.id === e.from))
    const depth = {}
    const d = (id, seen = new Set()) => {
      if (depth[id] != null) return depth[id]
      if (seen.has(id)) return 0
      seen.add(id)
      const pres = edges.filter((e) => e.to === id).map((e) => e.from)
      depth[id] = pres.length ? 1 + Math.max(...pres.map((p) => d(p, seen))) : 0
      return depth[id]
    }
    konular.forEach((k) => d(k.id))
    const cols = {}
    const nodes = konular.map((k) => {
      const c = depth[k.id]
      const r = (cols[c] = (cols[c] ?? -1) + 1)
      return { ...k, x: 20 + c * 210, y: 20 + r * 74 }
    })
    const w = 20 + (Math.max(0, ...Object.keys(cols).map(Number)) + 1) * 210
    const h = 20 + (Math.max(0, ...Object.values(cols)) + 1) * 74
    return { nodes, edges, w, h }
  }, [ders])

  const pos = Object.fromEntries(nodes.map((n) => [n.id, n]))
  const NW = 180, NH = 56

  return (
    <div className="graph-wrap">
      <svg width={w} height={h} role="img" aria-label="Konu önkoşul çizgesi">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
          </marker>
        </defs>
        {edges.map((e) => {
          const a = pos[e.from], b = pos[e.to]
          if (!a || !b) return null
          return (
            <line
              key={`${e.from}-${e.to}`}
              x1={a.x + NW}
              y1={a.y + NH / 2}
              x2={b.x}
              y2={b.y + NH / 2}
              className="edge"
              strokeWidth={1 + 2 * e.weight}
              markerEnd="url(#arrow)"
            />
          )
        })}
        {nodes.map((n) => {
          const m = mastery[n.id] ?? 0
          return (
            <g
              key={n.id}
              className={`gnode ${n.id === current ? 'current' : ''}`}
              onClick={() => onOpen(n.id, { node_id: n.id, node_name: n.ad })}
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onOpen(n.id, { node_id: n.id, node_name: n.ad })}
            >
              <rect x={n.x} y={n.y} width={NW} height={NH} rx="10" />
              <rect x={n.x} y={n.y + NH - 5} width={NW * m} height="5" className="gfill" />
              <foreignObject x={n.x + 8} y={n.y + 6} width={NW - 16} height={NH - 14}>
                <div className="glabel">{n.ad}</div>
              </foreignObject>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export default function TopicMap({ session, rec, onOpen, onOpenLab, onBack }) {
  const [ders, setDers] = useState(null)
  const [student, setStudent] = useState(null)
  const [error, setError] = useState(null)
  const [view, setView] = useState('liste')
  const [tries, setTries] = useState(0)

  useEffect(() => {
    let alive = true
    getCurriculum(session.sinif, session.ders_id)
      .then((d) => alive && setDers(d))
      .catch((e) => alive && setError(e))
    getStudent()
      .then((s) => alive && setStudent(s))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [session.sinif, session.ders_id, tries])

  const load = () => {
    setError(null)
    setTries((t) => t + 1)
  }

  const mastery = student?.mastery ?? {}
  const relatedLabs = labsForSubject(session.ders_id, session.sinif)

  return (
    <div className="stack">
      <div className="card toolbar">
        <button className="ghost" onClick={onBack}>
          <ArrowLeft size={16} /> Derslere Dön
        </button>
        <div>
          <h2 style={{ margin: 0 }}>
            {session.sinif}. Sınıf · {session.ders_adi}
          </h2>
          {ders?.not && <small className="muted">{ders.not}</small>}
        </div>
        {ders && <DurumBadge durum={ders.durum} />}
        <span className="spacer" />
        <div className="seg">
          <button className={view === 'liste' ? 'active' : ''} onClick={() => setView('liste')}>
            <List size={15} /> Liste
          </button>
          <button className={view === 'cizge' ? 'active' : ''} onClick={() => setView('cizge')}>
            <Network size={15} /> Çizge
          </button>
        </div>
      </div>

      <ErrorBox error={error} onRetry={load} />

      {rec && (
        <div className="banner info">
          <span>
            Önerilen başlangıç konusu: <b>{rec.node_name}</b>
          </span>
          <button className="primary" style={{ marginLeft: 'auto' }} onClick={() => onOpen(rec.node_id, rec)}>
            Başla <ArrowRight size={15} />
          </button>
        </div>
      )}

      {/* Derse Özel Sanal Laboratuvar Kısayolları */}
      {relatedLabs.length > 0 && onOpenLab && (
        <section className="card">
          <div className="section-head" style={{ marginBottom: 12 }}>
            <h3>
              <FlaskConical size={19} color="var(--primary)" /> Bu Dersin Sanal Laboratuvarları
            </h3>
            <span className="muted small">Konuyu deneyerek pekiştir</span>
          </div>
          <div className="toolbar">
            {relatedLabs.map((l) => (
              <button key={l.id} className="ghost" style={{ borderColor: l.color }} onClick={() => onOpenLab(l.id)}>
                <FlaskConical size={15} color={l.color} /> {l.title} <ArrowRight size={14} />
              </button>
            ))}
          </div>
        </section>
      )}

      {!ders && !error && <p className="muted">Konular yükleniyor…</p>}

      {ders && view === 'cizge' && (
        <section className="card">
          <GraphView ders={ders} mastery={mastery} current={student?.current_node} onOpen={onOpen} />
          <p className="muted small" style={{ marginBottom: 0 }}>
            Oklar önkoşul sırasını, düğüm altındaki yeşil çubuk hâkimiyet düzeyini gösterir.
          </p>
        </section>
      )}

      {ders &&
        view === 'liste' &&
        [...ders.uniteler]
          .sort((a, b) => a.sira - b.sira)
          .map((u) => {
            const unitLabs = labsForUnit(u.ad, session.ders_id)
            return (
              <section className="card" key={u.id}>
                <div className="section-head">
                  <h3>
                    {u.sira}. {u.ad}
                  </h3>
                  <div className="toolbar" style={{ gap: 8 }}>
                    {onOpenLab &&
                      unitLabs.map((l) => (
                        <button
                          key={l.id}
                          className="ghost"
                          style={{ borderColor: l.color, padding: '6px 12px', fontSize: '0.84em' }}
                          onClick={() => onOpenLab(l.id)}
                        >
                          <FlaskConical size={14} color={l.color} /> Deneyi Aç: {l.title}
                        </button>
                      ))}
                    <span className="pill">{u.konular.length} konu</span>
                  </div>
                </div>
                <ol className="topics">
                  {u.konular.map((k, idx) => {
                    const matchedLab = labForTopic({
                      topicTitle: k.ad,
                      unitTitle: u.ad,
                      dersId: session.ders_id,
                      nodeLabId: k.lab_id,
                    })
                    return (
                      <li key={k.id} className={matchedLab && onOpenLab ? 'topic-item-row' : undefined}>
                        <button
                          className={`topic ${k.id === student?.current_node ? 'current' : ''}`}
                          onClick={() => onOpen(k.id, { node_id: k.id, node_name: k.ad })}
                        >
                          <span className="topic-name">
                            <span className="topic-index">{idx + 1}</span>
                            <span>{k.ad}</span>
                            {matchedLab && (
                              <span className="pill lab-pill">Deney · {matchedLab.shortTitle}</span>
                            )}
                          </span>
                          <MasteryBar value={mastery[k.id]} />
                        </button>
                        {matchedLab && onOpenLab && (
                          <button
                            className="ghost topic-lab-btn"
                            style={{ borderColor: matchedLab.color }}
                            title={`Doğrudan stüdyoda aç: ${matchedLab.title}`}
                            aria-label={`${matchedLab.title} deneyini aç`}
                            onClick={() => onOpenLab(matchedLab.id)}
                          >
                            <FlaskConical size={15} color={matchedLab.color} />
                            <span>Deney</span>
                          </button>
                        )}
                      </li>
                    )
                  })}
                </ol>
              </section>
            )
          })}
    </div>
  )
}
