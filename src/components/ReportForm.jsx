import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { classifyUrgency } from '../utils/urgencyClassifier'
import { getStudentToken, generateReferenceCode, CATEGORY_LABELS } from '../utils/helpers'

const CATEGORIES = Object.keys(CATEGORY_LABELS)

export default function ReportForm() {
  const [category, setCategory] = useState('akademik')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null) // { referenceCode, urgency }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!message.trim()) {
      setError('Ceritakan dulu apa yang terjadi ya, kolom ini belum boleh kosong.')
      return
    }

    setSubmitting(true)
    setError(null)

    const urgency = classifyUrgency(message, category)
    const referenceCode = generateReferenceCode()
    const studentToken = getStudentToken()

    const { error: insertError } = await supabase.from('tickets').insert({
      category,
      message: message.trim(),
      urgency,
      reference_code: referenceCode,
      student_token: studentToken,
    })

    setSubmitting(false)

    if (insertError) {
      setError('Laporan gagal terkirim. Coba lagi sebentar, atau periksa koneksi Supabase kamu.')
      console.error(insertError)
      return
    }

    setResult({ referenceCode, urgency })
    setMessage('')
  }

  if (result) {
    return (
      <div className="panel narrow">
        <h2>Laporanmu sudah terkirim.</h2>
        <p>Guru BK akan membaca laporan ini dan meresponnya secepat mungkin.</p>
        <div className="reference-box">
          <span className="reference-label">Kode referensimu</span>
          <span className="reference-code">{result.referenceCode}</span>
          <span className="reference-hint">Simpan kode ini untuk memantau status laporanmu di halaman "Riwayat Saya".</span>
        </div>
        <div className="hero-actions">
          <Link to="/riwayat" className="btn btn-primary">Lihat Riwayat Saya</Link>
          <Link to="/" className="btn btn-ghost">Kembali ke Beranda</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="panel narrow">
      <h2>Ceritakan apa yang terjadi</h2>
      <p className="panel-sub">
        Tidak ada nama, tidak ada NIS. Tulis dengan bahasamu sendiri, sedetail
        yang kamu nyaman untuk bagikan.
      </p>

      <form onSubmit={handleSubmit} className="form">
        <label className="field">
          <span>Kategori masalah</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((key) => (
              <option key={key} value={key}>{CATEGORY_LABELS[key]}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Ceritakan masalahmu</span>
          <textarea
            rows={8}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Contoh: Beberapa minggu ini aku merasa..."
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Mengirim…' : 'Kirim Laporan'}
        </button>
      </form>
    </div>
  )
}
