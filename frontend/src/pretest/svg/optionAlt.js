import { describeCell } from './cell.js'

/** Seçeneğin metin karşılığı (aria-label ve inceleme ekranı). */
export function optionAlt(opt) {
  if (typeof opt === 'string') return opt
  if (opt.rhythm) return `ritim: ${opt.rhythm.map((x) => (x ? 'vuruş' : 'sessiz')).join(', ')}`
  if (opt.contour) return `ses yönü: ${opt.contour.join('-')}`
  return (opt.cells ?? [opt.cell]).map(describeCell).join(', ardından ')
}

