import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { formatDate, CATEGORY_LABELS, STATUS_LABELS } from '../utils/helpers'
import { URGENCY_LABELS } from '../utils/urgencyClassifier'

const STATUS_KEYS = Object.keys(STATUS_LABELS)

export default function TicketDetail() {
  const { id } = useParams()
  const [ticket, setTicket] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  async function loadAll() {
    setLoading(true)
    const [{ data: t }, { data: m }] = await Promise.all([
      supabase.from('tickets').select('*').eq('id', id).maybeSingle(),
      supabase.from('ticket_messages').select('*').eq('ticket_id', id).order('created_at', { ascending: true }),
    ])
    setTicket(t)
    setMessages(m || [])
    setLoading(false)
  }

  useEffect(() => {
    loadAll()
  }, [id])

  async function handleReply(e) {
    e.preventDefault()
    if (!reply.trim()) return
    setSending(true)
    await supabase.from('ticket_messages').insert({
      ticket_id: id,
      sender: 'guru_bk',
      message: reply.trim(),
    })
    setReply('')
    setSending(false)
    loadAll()
  }

  async function handleStatusChange(newStatus) {
    setUpdatingStatus(true)
    await supabase.from('tickets').update({ status: newStatus }).eq('id', id)
    setUpdatingStatus(false)
    loadAll()
  }

  if (loading) return <p className="muted">Memuat laporan…</p>
  if (!ticket) {
    return (
      <div className="panel narrow">
        <p>Laporan tidak ditemukan.</p>
        <Link to="/bk" className="btn btn-ghost">Kembali ke Dashboard</Link>
      </div>
    )
  }

  return (
    <div className="panel narrow">
      <Link to="/bk" className="back-link">&larr; Kembali ke Dashboard</Link>

      <div className="ticket-detail-header">
        <span className={`badge badge-${ticket.urgency}`}>{URGENCY_LABELS[ticket.urgency]}</span>
        <span className="ticket-category">{CATEGORY_LABELS[ticket.category]}</span>
        <span className="ticket-code">{ticket.reference_code}</span>
      </div>

      <p className="ticket-full-message">{ticket.message}</p>
      <span className="ticket-date">Dikirim {formatDate(ticket.created_at)}</span>

      <div className="status-changer">
        <span>Status laporan:</span>
        <div className="status-buttons">
          {STATUS_KEYS.map((key) => (
            <button
              key={key}
              className={`status-btn ${ticket.status === key ? 'status-btn-active' : ''}`}
              disabled={updatingStatus}
              onClick={() => handleStatusChange(key)}
            >
              {STATUS_LABELS[key]}
            </button>
          ))}
        </div>
      </div>

      <h3 className="thread-heading">Percakapan</h3>
      <div className="thread-messages">
        {messages.length === 0 && <p className="muted">Belum ada balasan untuk laporan ini.</p>}
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.sender === 'guru_bk' ? 'bubble-me' : 'bubble-them'}`}>
            <span className="bubble-sender">{m.sender === 'guru_bk' ? 'Kamu (Guru BK)' : 'Siswa'}</span>
            <p>{m.message}</p>
            <span className="bubble-time">{formatDate(m.created_at)}</span>
          </div>
        ))}
      </div>

      <form className="thread-reply" onSubmit={handleReply}>
        <input
          type="text"
          placeholder="Tulis balasan untuk siswa…"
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
