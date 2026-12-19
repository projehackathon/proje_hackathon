/** Sınıf (1-12) → kademe eşlemesi ve kademe bilgileri. */
export const TIERS = {
  ilkokul: { label: 'İlkokul', range: [1, 4] },
  ortaokul: { label: 'Ortaokul', range: [5, 8] },
  lise: { label: 'Lise', range: [9, 12] },
}

export function gradeToTier(grade) {
  const g = Number(grade)
  if (!Number.isInteger(g) || g < 1 || g > 12) throw new RangeError(`Geçersiz sınıf: ${grade}`)
  return g <= 4 ? 'ilkokul' : g <= 8 ? 'ortaokul' : 'lise'
}

export const tierLabel = (grade) => `${TIERS[gradeToTier(grade)].label} (${TIERS[gradeToTier(grade)].range.join('–')}. sınıf)`
export const inGradeRange = (grade, min, max) => grade >= min && grade <= max
