import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { supabase } from './supabaseClient'

import Landing from './components/Landing.jsx'
import ReportForm from './components/ReportForm.jsx'
import MyConsultations from './components/MyConsultations.jsx'
import BKLogin from './components/BKLogin.jsx'
import BKDashboard from './components/BKDashboard.jsx'
import TicketDetail from './components/TicketDetail.jsx'

function Nav({ session }) {
  const location = useLocation()
  const isBkArea = location.pathname.startsWith('/bk')

  return (
    <header className="topnav">
      <Link to="/" className="brand">
        <span className="brand-mark" aria-hidden="true">SH</span>
        <span>SchoolHelp</span>
      </Link>
      <nav className="nav-links">
        {!isBkArea && (
          <>
            <Link to="/lapor">Buat Laporan</Link>
            <Link to="/riwayat">Riwayat Saya</Link>
            <Link to="/bk/login" className="nav-muted">Login Guru BK</Link>
          </>
        )}
        {isBkArea && session && (
          <>
            <span className="nav-muted">Dashboard Guru BK</span>
            <button
              className="link-button"
              onClick={() => supabase.auth.signOut()}
            >
              Keluar
            </button>
          </>
        )}
      </nav>
    </header>
  )
}

function RequireAuth({ session, loading, children }) {
  if (loading) return <div className="page-loading">Memuat…</div>
  if (!session) return <Navigate to="/bk/login" replace />
  return children
}

export default function App() {
  const [session, setSession] = useState(null)
  const [loadingSession, setLoadingSession] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoadingSession(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  return (
    <div className="app-shell">
      <Nav session={session} />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/lapor" element={<ReportForm />} />
          <Route path="/riwayat" element={<MyConsultations />} />
          <Route path="/bk/login" element={<BKLogin session={session} />} />
          <Route
            path="/bk"
            element={
              <RequireAuth session={session} loading={loadingSession}>
                <BKDashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/bk/tiket/:id"
            element={
              <RequireAuth session={session} loading={loadingSession}>
                <TicketDetail />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="app-footer">
        <p>SchoolHelp — ruang aman untuk bercerita. Identitasmu tidak pernah ditampilkan ke siapa pun.</p>
      </footer>
    </div>
  )
}
