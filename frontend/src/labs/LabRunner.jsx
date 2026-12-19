// Ortak React.lazy laboratuvar çalıştırıcı (App.jsx stüdyosu ve Lesson.jsx ders içi deney adımı).
// Statik switch yapısı oxlint react(static-components) kuralına tam uyumludur.
import { Suspense } from 'react'
import { LABS } from './index.js'

function LabFallback() {
  return (
    <div className="card center" style={{ minHeight: 240 }}>
      <div className="spinner" aria-hidden="true" />
      <p className="muted">Sanal laboratuvar hazırlanıyor…</p>
    </div>
  )
}

export default function LabRunner({ labId, nodeId = null, reportEvents, onDerived, onDone, onBack, onReward }) {
  const sendEvents = reportEvents ?? Boolean(nodeId)
  const props = { nodeId, reportEvents: sendEvents, onDerived, onDone, onBack, onReward }

  const renderLab = () => {
    switch (labId) {
      case 'lab_kimya':
        return <LABS.lab_kimya {...props} />
      case 'lab_asitbaz':
        return <LABS.lab_asitbaz {...props} />
      case 'lab_hal':
        return <LABS.lab_hal {...props} />
      case 'lab_atom':
        return <LABS.lab_atom {...props} />
      case 'lab_tank':
        return <LABS.lab_tank {...props} />
      case 'lab_kum':
        return <LABS.lab_kum {...props} />
      case 'lab_kaldirma':
        return <LABS.lab_kaldirma {...props} />
      case 'lab_makineler':
        return <LABS.lab_makineler {...props} />
      case 'lab_enerji':
        return <LABS.lab_enerji {...props} />
      case 'lab_elektrik':
        return <LABS.lab_elektrik {...props} />
      case 'lab_manyetizma':
        return <LABS.lab_manyetizma {...props} />
      case 'lab_optik':
        return <LABS.lab_optik {...props} />
      case 'lab_dalgalar':
        return <LABS.lab_dalgalar {...props} />
      case 'lab_mevsimler':
        return <LABS.lab_mevsimler {...props} />
      case 'lab_tutulma':
        return <LABS.lab_tutulma {...props} />
      case 'lab_deprem':
        return <LABS.lab_deprem {...props} />
      case 'lab_biyoloji':
        return <LABS.lab_biyoloji {...props} />
      case 'lab_osmoz':
        return <LABS.lab_osmoz {...props} />
      case 'lab_fotosentez':
        return <LABS.lab_fotosentez {...props} />
      case 'lab_dna':
        return <LABS.lab_dna {...props} />
      case 'lab_kesirler':
        return <LABS.lab_kesirler {...props} />
      case 'lab_matematik':
        return <LABS.lab_matematik {...props} />
      case 'lab_trigonometri':
        return <LABS.lab_trigonometri {...props} />
      case 'lab_olasilik':
        return <LABS.lab_olasilik {...props} />
      case 'lab_mantik':
        return <LABS.lab_mantik {...props} />
      case 'lab_renk':
        return <LABS.lab_renk {...props} />
      default:
        return null
    }
  }

  const node = renderLab()
  if (!node) return null
  return <Suspense fallback={<LabFallback />}>{node}</Suspense>
}
