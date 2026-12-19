// Demo hesapları: aynı öğrenci (Ayşe) için bağlı veli ve sınıf öğretmeni aynı veriyi paylaşır.
// Sonradan gerçek kimlik doğrulamaya geçilince bu dosya yalnızca seed olarak kalır.
export const ROLES = {
  student: { label: 'Öğrenci', home: '/ogrenci', desc: 'Ders çalış, test çöz, laboratuvarda dene' },
  parent: { label: 'Ebeveyn', home: '/veli', desc: 'Çocuğunun gelişimini ve iyi oluşunu izle' },
  teacher: { label: 'Öğretmen', home: '/ogretmen', desc: 'Sınıfını izle, velilerle iletişime geç' },
}

export const DEMO_ACCOUNTS = [
  { id: 'ayse', role: 'student', name: 'Ayşe', fullName: 'Ayşe Yılmaz', sinif: 8, linkCode: 'AYSE-2026', studentId: 'Ayşe' },
  { id: 'fatma', role: 'parent', name: 'Fatma Hanım', fullName: 'Fatma Yılmaz (Ayşe\'nin annesi)', studentIds: ['ayse'] },
  { id: 'mehmet-ogr', role: 'teacher', name: 'Mehmet Öğretmen', fullName: 'Mehmet Kaya · 8/A Sınıf Öğretmeni', classIds: ['8A'] },
]

export const DEMO_CLASSES = [{ id: '8A', label: '8/A', sinif: 8, studentIds: ['ayse'] }]
