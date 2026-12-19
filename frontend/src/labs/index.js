// Laboratuvar kayıt defteri. Backend'in CONTENT_RECOMMENDED.lab_id değeri buradaki anahtarlardan biri olmalı.
// Tanınmayan lab_id gelirse Lesson laboratuvarı gizler ve sıradaki içeriğe geçer (çökmez).
import LabKum from './LabKum.jsx'
import LabTank from './LabTank.jsx'

export const LABS = { lab_kum: LabKum, lab_tank: LabTank }

/** Bilinen bir lab_id ise bileşeni, değilse null döner. */
export const getLab = (labId) => (labId && Object.hasOwn(LABS, labId) ? LABS[labId] : null)
