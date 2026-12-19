import { Ear, Play, RotateCcw, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { RhythmBars, ToneBars } from './svg/AudioOptions.jsx'
import { playDescriptor, stopAll } from './audio/audioEngine.js'

/** İşitsel soru oynatıcısı: Oynat / Tekrar Dinle (kalan hak), equalizer, altyazı ve görsel ritim yedeği. */
export default function AudioPlayer({ q, accessible, onListen }) {
  const [plays, setPlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [step, setStep] = useState(-1)
  const [status, setStatus] = useState(null) // null | 'unsupported' | 'blocked'
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => { alive.current = false; stopAll() }
  }, [])

  const replaysLeft = Math.max(0, q.maxReplays - Math.max(0, plays - 1))
  const canPlay = plays === 0 || replaysLeft > 0
  const p = q.play
  const fallback = accessible || status // altyazı / görsel ritim

  async function run() {
    if (!canPlay || playing) return
    setPlaying(true)
    setPlays((n) => n + 1)
    onListen?.()
    const res = await playDescriptor(p, { onStep: (i) => alive.current && setStep(i) })
    if (!alive.current) return
    setPlaying(false)
    setStep(-1)
    if (res === 'unsupported' || res === 'blocked') setStatus(res)
  }

  return (
    <div className="audio-box">
      <div className="audio-controls">
        <button type="button" className="primary" onClick={run} disabled={!canPlay || playing}>
          {plays === 0 ? <><Play size={16} /> Oynat</> : <><RotateCcw size={16} /> Tekrar Dinle</>}
        </button>
        <span className="muted small" aria-live="polite">
          {plays === 0 ? `Dinledikten sonra ${q.maxReplays} tekrar hakkın var` : `Kalan tekrar hakkı: ${replaysLeft}`}
        </span>
        <span className={`eq ${playing ? 'on' : ''}`} aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ animationDelay: `${i * 0.09}s` }} />)}</span>
        <span className="muted small">{playing ? <><Volume2 size={14} /> Çalıyor…</> : 'Hazır'}</span>
      </div>

      {status && (
        <p className="banner warn" role="status">
          {status === 'unsupported' ? 'Bu tarayıcı sesi desteklemiyor' : 'Ses çalınamadı (izin ya da otomatik oynatma engeli)'}: soru metin ve görsel olarak gösteriliyor.
        </p>
      )}

      {fallback && (
        <div className="audio-fallback" aria-label="Sesin metin ve görsel karşılığı">
          <Ear size={16} />
          {q.transcript && <p className="transcript">{q.transcript}</p>}
          {p.type === 'rhythm' && <RhythmBars pattern={p.pattern} active={step} />}
          {p.type === 'rhythm2' && <><RhythmBars pattern={p.a} /><RhythmBars pattern={p.b} /></>}
          {p.type === 'tones' && <ToneBars tones={p.tones} active={step} />}
        </div>
      )}
    </div>
  )
}
