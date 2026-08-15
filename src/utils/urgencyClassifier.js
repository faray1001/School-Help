// Pengelompokan tingkat urgensi laporan secara otomatis.
//
// Ini adalah pendekatan berbasis kata kunci (rule-based), bukan model AI
// eksternal — dipilih supaya proyek ini bisa langsung jalan tanpa API key
// tambahan. Kalau nanti ingin diganti dengan model AI sungguhan (misal
// lewat Supabase Edge Function yang memanggil Anthropic API), fungsi
// classifyUrgency() ini tinggal diganti isinya tanpa mengubah kode lain.

const HIGH_URGENCY_KEYWORDS = [
  'bunuh diri', 'mengakhiri hidup', 'ingin mati', 'pengen mati',
  'menyakiti diri', 'melukai diri', 'self harm', 'self-harm',
  'kekerasan seksual', 'pelecehan', 'diperkosa', 'pemerkosaan',
  'dianiaya', 'kekerasan fisik', 'dipukuli', 'disiksa',
  'ancaman nyawa', 'depresi berat', 'putus asa', 'tidak ada harapan',
  'darurat', 'sekarang juga', 'tolong segera',
]

const MEDIUM_URGENCY_KEYWORDS = [
  'perundungan', 'bully', 'dibully', 'diintimidasi', 'dikucilkan',
  'diejek terus', 'cemas', 'kecemasan', 'panic attack', 'serangan panik',
  'depresi', 'stres berat', 'tertekan', 'trauma', 'ancaman',
  'dipaksa', 'diperas', 'pemerasan', 'takut ke sekolah', 'tidak sanggup lagi',
]

function countMatches(text, keywords) {
  const lower = text.toLowerCase()
  return keywords.reduce((count, kw) => (lower.includes(kw) ? count + 1 : count), 0)
}

/**
 * @param {string} message - isi laporan siswa
 * @param {string} category - kategori yang dipilih siswa
 * @returns {'rendah' | 'sedang' | 'tinggi'}
 */
export function classifyUrgency(message, category) {
  if (!message || !message.trim()) return 'rendah'

  const highHits = countMatches(message, HIGH_URGENCY_KEYWORDS)
  if (highHits > 0) return 'tinggi'

  const mediumHits = countMatches(message, MEDIUM_URGENCY_KEYWORDS)
  if (mediumHits > 0) return 'sedang'

  // Kategori kesehatan mental & perundungan dianggap minimal "sedang"
  // walau tidak ada kata kunci spesifik, karena butuh perhatian lebih.
  if (category === 'kesehatan_mental' || category === 'perundungan') {
    return 'sedang'
  }

  // Pesan yang cukup panjang & detail biasanya butuh perhatian lebih dari sekadar "rendah"
  if (message.trim().length > 400) return 'sedang'

  return 'rendah'
}

export const URGENCY_LABELS = {
  rendah: 'Rendah',
  sedang: 'Sedang',
  tinggi: 'Tinggi',
}

export const URGENCY_ORDER = { tinggi: 0, sedang: 1, rendah: 2 }
