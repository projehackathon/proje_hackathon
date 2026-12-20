import { motion } from 'framer-motion'
import { ArrowRight, Eye, Ear, MessageSquareText, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { tierLabel } from '../utils/grade.js'
import { CHANNELS } from './bank/index.js'
import { optionAlt } from './svg/optionAlt.js'

const ICON = { visual: Eye, audio: Ear, verbal: MessageSquareText }
const COLOR = { visual: '#25567B', audio: '#B45309', verbal: '#1F6B48' }
const FLU = { Akıcı: 'hızlı ve rahat', Dengeli: 'dengeli', Temkinli: 'düşünerek ve temkinli' }

const top = (o, key) => Object.entries(o).sort((a, b) => key(b[1]) - key(a[1]))[0][0]

/** Tercih (anket) ile performans (eşdeğer sorular) yan yana: ikisi farklı çıkabilir. */
function PrefCompare({ perf, pref }) {
  const bestPerf = top(perf, (x) => x.pct)
  const bestPref = top(pref, (x) => x)
  const same = bestPerf === bestPref
  return (
    <div className="pref-compare">
      <h4 style={{ margin: '4px 0' }}>Tercihin ve sonucun</h4>
      <div className="pref-grid" role="table" aria-label="Kanal başına tercih ve başarı">
        <span /> <small className="muted">Tercih (anket)</small> <small className="muted">Başarı (sorular)</small>
        {['visual', 'audio', 'verbal'].map((c) => {
          const Icon = ICON[c]
          return [
            <span key={`${c}l`} className="res-label"><Icon size={15} /> {CHANNELS[c]}</span>,
            <span key={`${c}p`} className="res-track sm"><span className="res-fill" style={{ width: `${pref[c]}%`, background: COLOR[c], opacity: 0.55 }} /></span>,
            <span key={`${c}s`} className="res-track sm"><span className="res-fill" style={{ width: `${perf[c].pct}%`, background: COLOR[c] }} /></span>,
          ]
        })}
      </div>
      <p className="small">
        En çok tercih ettiğin biçim <b>{CHANNELS[bestPref]}</b>, en iyi sonuç aldığın biçim <b>{CHANNELS[bestPerf]}</b>.{' '}
        {same ? 'İkisi örtüşüyor.' : 'İkisi farklı: derslerde iki biçimi de deneyeceğiz ve hangisinde daha iyi öğrendiğini zamanla göreceğiz.'}
      </p>
    </div>
  )
}

export default function ResultReport({ result, questions, grade, onRetry, onLearn }) {
  const [review, setReview] = useState(false)
  const { channels, dominant, overallPct, details } = result
  const dom = dominant === 'dengeli' ? 'Dengeli profil' : `${CHANNELS[dominant]} kanal baskın`
  const byId = Object.fromEntries(questions.map((q) => [q.id, q]))
  return (
    <div className="stack">
      <section className="card stack">
        <div>
          <span className="pill lab-pill">Bilişsel Eğilim ve Öğrenme Profili</span>
          <h2 style={{ margin: '8px 0 2px' }}>{dom}</h2>
          <p className="muted">{tierLabel(grade)} · genel başarı %{overallPct}</p>
        </div>
        <div className="res-bars" role="img" aria-label={`Görsel %${channels.visual.pct}, işitsel %${channels.audio.pct}, sözel %${channels.verbal.pct}`}>
          {['visual', 'audio', 'verbal'].map((c, i) => {
            const Icon = ICON[c]
            return (
              <div key={c} className="res-row">
                <span className="res-label"><Icon size={16} /> {CHANNELS[c]}</span>
                <span className="res-track">
                  <motion.span className="res-fill" style={{ background: COLOR[c] }} initial={{ width: 0 }} animate={{ width: `${channels[c].pct}%` }} transition={{ delay: i * 0.12, duration: 0.6 }} />
                </span>
                <b>%{channels[c].pct}</b>
                <small className="muted">{channels[c].correct}/{channels[c].total} doğru · {FLU[channels[c].fluency]}</small>
              </div>
            )
          })}
        </div>
        {result.preference && <PrefCompare perf={channels} pref={result.preference} />}
        <p className="muted small">
          Bu sonuç bir IQ puanı ya da psikolojik tanı değildir; yalnızca öğrenme tercihlerini görmek için gözlemsel bir göstergedir.
          Zor sorular daha çok puan getirir; süre puanı düşürmez, yalnızca "akıcılık" olarak gösterilir.
        </p>
        <div className="toolbar">
          <button className="primary big" onClick={onLearn}>Öğrenme Yoluna Başla <ArrowRight size={16} /></button>
          <button className="ghost" onClick={onRetry}><RotateCcw size={15} /> Tekrar Çöz</button>
          <button className="ghost" onClick={() => setReview((v) => !v)}>{review ? 'İncelemeyi kapat' : 'Soru bazlı inceleme'}</button>
        </div>
      </section>

      {review && (
        <section className="card stack">
          <h3>Soru bazlı inceleme</h3>
          {details.map((d, i) => {
            const q = byId[d.id]
            return (
              <div key={d.id} className={`review-item ${d.correct ? 'ok' : 'bad'}`}>
                <strong>{i + 1}. {CHANNELS[q.channel]} · {q.difficulty}</strong>
                <span className="small">{d.correct ? 'Doğru' : `Yanlış. Doğru cevap: ${'ABCD'[q.answer]} (${optionAlt(q.options[q.answer])})`}</span>
                <p className="muted small">{q.ruleExplanation}</p>
              </div>
            )
          })}
        </section>
      )}
    </div>
  )
}
