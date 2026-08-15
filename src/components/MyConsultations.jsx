import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { getStudentToken, formatDate, CATEGORY_LABELS, STATUS_LABELS } from '../utils/helpers'
import { URGENCY_LABELS } from '../utils/urgencyClassifier'

function TicketThread({ ticket }) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)

  async function loadMessages() {
    setLoading(true)
    const { data } = await supabase
      .from('ticket_messages')
      .select('*')
      .eq('ticket_id', ticket.id)
      .order('created_at', { ascending: true })
    setMessages(data || [])
    setLoading(false)
  }

  useEffect(() => {
    loadMessages()
  }, [ticket.id])

  async function handleReply(e) {
    e.preventDefault()
    if (!reply.trim()) return
    setSending(true)
    await supabase.from('ticket_messages').insert({
      ticket_id: ticket.id,
      sender: 'siswa',
      message: reply.trim(),
    })
    setReply('')
    setSending(false)
    loadMessages()
  }

  return (
    <div className="thread">
      {loading && <p className="muted">Memuat percakapan…</p>}
      {!loading && messages.length === 0 && (
        <p className="muted">Belum ada balasan. Guru BK akan merespon di sini.</p>
      )}
      <div className="thread-messages">
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.sender === 'siswa' ? 'bubble-me' : 'bubble-them'}`}>
            <span className="bubble-sender">{m.sender === 'siswa' ? 'Kamu' : 'Guru BK'}</span>
            <p>{m.message}</p>
            <span className="bubble-time">{formatDate(m.created_at)}</span>
          </div>
        ))}
      </div>
      <form className="thread-reply" onSubmit={handleReply}>
        <input
          type="text"
          placeholder="Tulis balasan…"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
        />
        <button type="submit" className="btn btn-primary btn-sm" disabled={sending}>
          {sending ? '…' : 'Kirim'}
        </button>
      </form>
    </div>
  )
}

export default function MyConsultations() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [openId, setOpenId] = useState(null)
  const [lookupCode, setLookupCode] = useState('')
  const [lookupError, setLookupError] = useState(null)

  async function loadMine() {
    setLoading(true)
    const token = getStudentToken()
    const { data } = await supabase
      .from('tickets')
      .select('*')
      .eq('student_token', token)
      .order('created_at', { ascending: false })
    setTickets(data || [])
    setLoading(false)
  }

  useEffect(() => {
    loadMine()
  }, [])

  async function handleLookup(e) {
    e.preventDefault()
    setLookupError(null)
    if (!lookupCode.trim()) return

    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('reference_code', lookupCode.trim().toUpperCase())
      .maybeSingle()

    if (error || !data) {
      setLookupError('Kode referensi tidak ditemukan. Periksa kembali penulisannya.')
      return
    }

    setTickets((prev) => {
      if (prev.some((t) => t.id === data.id)) return prev
      return [data, ...prev]
    })
    setOpenId(data.id)
    setLookupCode('')
  }

  return (
    <div className="panel">
      <h2>Riwayat Konsultasi</h2>
      <p className="panel-sub">
        Ini hanya menampilkan laporan yang kamu kirim dari perangkat ini. Punya
        kode referensi dari perangkat lain? Masukkan di bawah.
      </p>

      <form className="lookup-form" onSubmit={handleLookup}>
        <input
          type="text"
          placeholder="Masukkan kode referensi, contoh: SH-7F3K29"
          value={lookupCode}
          onChange={(e) => setLookupCode(e.target.value)}
        />
        <button type="submit" className="btn btn-ghost btn-sm">Cari</button>
      </form>
      {lookupError && <p className="form-error">{lookupError}</p>}

      {loading && <p className="muted">Memuat riwayat…</p>}
      {!loading && tickets.length === 0 && (
        <p className="muted">Belum ada laporan yang tercatat di perangkat ini.</p>
      )}

      <ul className="ticket-list">
        {tickets.map((t) => (
          <li key={t.id} className="ticket-item">
            <button
              className="ticket-item-header"
              onClick={() => setOpenId(openId === t.id ? null : t.id)}
            >
              <div>
                <span className={`badge badge-${t.urgency}`}>{URGENCY_LABELS[t.urgency]}</span>
                <span className="ticket-category">{CATEGORY_LABELS[t.category]}</span>
              </div>
              <span className="ticket-code">{t.reference_code}</span>
              <span className={`status status-${t.status}`}>{STATUS_LABELS[t.status]}</span>
            </button>
            <p className="ticket-preview">{t.message}</p>
            <span className="ticket-date">{formatDate(t.created_at)}</span>
            {openId === t.id && <TicketThread ticket={t} />}
          </li>
        ))}
      </ul>
    </div>
  )
}
