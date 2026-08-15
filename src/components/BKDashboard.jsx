import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { formatDate, CATEGORY_LABELS, STATUS_LABELS } from '../utils/helpers'
import { URGENCY_LABELS, URGENCY_ORDER } from '../utils/urgencyClassifier'

const ALL = 'semua'

export default function BKDashboard() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [categoryFilter, setCategoryFilter] = useState(ALL)
  const [statusFilter, setStatusFilter] = useState(ALL)

  async function loadTickets() {
    setLoading(true)
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error) setTickets(data || [])
    setLoading(false)
  }

  useEffect(() => {
    loadTickets()

    const channel = supabase
      .channel('tickets-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, loadTickets)
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  const stats = useMemo(() => {
    return {
      total: tickets.length,
      tinggi: tickets.filter((t) => t.urgency === 'tinggi').length,
      baru: tickets.filter((t) => t.status === 'baru').length,
    }
  }, [tickets])

  const filtered = useMemo(() => {
    return tickets
      .filter((t) => categoryFilter === ALL || t.category === categoryFilter)
      .filter((t) => statusFilter === ALL || t.status === statusFilter)
      .sort((a, b) => {
        const urgencyDiff = URGENCY_ORDER[a.urgency] - URGENCY_ORDER[b.urgency]
        if (urgencyDiff !== 0) return urgencyDiff
        return new Date(b.created_at) - new Date(a.created_at)
      })
  }, [tickets, categoryFilter, statusFilter])

  return (
    <div className="panel wide">
      <div className="dashboard-stats">
        <div className="stat-card">
          <span className="stat-number">{stats.total}</span>
          <span className="stat-label">Total Laporan</span>
        </div>
        <div className="stat-card stat-urgent">
          <span className="stat-number">{stats.tinggi}</span>
          <span className="stat-label">Urgensi Tinggi</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{stats.baru}</span>
          <span className="stat-label">Belum Diproses</span>
        </div>
      </div>

      <div className="dashboard-filters">
        <label>
          <span>Kategori</span>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value={ALL}>Semua kategori</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Status</span>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value={ALL}>Semua status</option>
            {Object.entries(STATUS_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p className="muted">Memuat laporan…</p>}
      {!loading && filtered.length === 0 && <p className="muted">Tidak ada laporan yang cocok dengan filter ini.</p>}

      <ul className="ticket-list">
        {filtered.map((t) => (
          <li key={t.id} className="ticket-item">
            <Link to={`/bk/tiket/${t.id}`} className="ticket-item-header ticket-item-link">
              <div>
                <span className={`badge badge-${t.urgency}`}>{URGENCY_LABELS[t.urgency]}</span>
                <span className="ticket-category">{CATEGORY_LABELS[t.category]}</span>
              </div>
              <span className="ticket-code">{t.reference_code}</span>
              <span className={`status status-${t.status}`}>{STATUS_LABELS[t.status]}</span>
            </Link>
            <p className="ticket-preview">{t.message}</p>
            <span className="ticket-date">{formatDate(t.created_at)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
