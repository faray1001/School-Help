const TOKEN_KEY = 'schoolhelp_student_token'

// Token acak per-browser, dipakai supaya siswa bisa melihat riwayat
// laporannya sendiri tanpa perlu login / mengungkap identitas.
export function getStudentToken() {
  let token = localStorage.getItem(TOKEN_KEY)
  if (!token) {
    token = crypto.randomUUID()
    localStorage.setItem(TOKEN_KEY, token)
  }
  return token
}

// Kode referensi pendek & mudah dicatat, mis. "SH-7F3K29"
export function generateReferenceCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return `SH-${code}`
}

export function formatDate(isoString) {
  const date = new Date(isoString)
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const CATEGORY_LABELS = {
  akademik: 'Akademik',
  perundungan: 'Perundungan',
  kesehatan_mental: 'Kesehatan Mental',
  pribadi: 'Pribadi',
  lainnya: 'Lainnya',
}

export const STATUS_LABELS = {
  baru: 'Baru',
  diproses: 'Diproses',
  selesai: 'Selesai',
}
