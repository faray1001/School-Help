import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="landing">
      <section className="hero">
        <p className="eyebrow">Layanan konsultasi siswa</p>
        <h1>
          Ada yang mengganggu pikiranmu?
          <br />
          <span className="hero-accent">Ceritakan di sini, secara anonim.</span>
        </h1>
        <p className="hero-lede">
          SchoolHelp adalah ruang aman untuk menyampaikan masalah akademik,
          perundungan, kesehatan mental, atau hal pribadi lainnya — langsung
          ke guru BK, tanpa perlu mengungkap identitasmu ke teman siapa pun.
        </p>
        <div className="hero-actions">
          <Link to="/lapor" className="btn btn-primary">Buat Laporan Sekarang</Link>
          <Link to="/riwayat" className="btn btn-ghost">Lihat Riwayat Saya</Link>
        </div>
      </section>

      <section className="feature-grid">
        <div className="feature-card">
          <span className="feature-tag tag-calm">Anonim</span>
          <h3>Anonim &amp; Aman</h3>
          <p>Kamu tidak perlu login atau menuliskan nama. Hanya kamu yang punya kode untuk melihat status laporanmu.</p>
        </div>
        <div className="feature-card">
          <span className="feature-tag tag-warm">Otomatis</span>
          <h3>Diprioritaskan Otomatis</h3>
          <p>Sistem membaca isi laporanmu dan menandai tingkat urgensinya, supaya laporan yang butuh perhatian cepat tidak menunggu lama.</p>
        </div>
        <div className="feature-card">
          <span className="feature-tag tag-calm">Terarah</span>
          <h3>Diterima Guru BK</h3>
          <p>Setiap laporan masuk ke dashboard khusus guru BK, lengkap dengan kategori dan tingkat urgensinya.</p>
        </div>
        <div className="feature-card">
          <span className="feature-tag tag-warm">Tersimpan</span>
          <h3>Riwayat Tersimpan</h3>
          <p>Kamu bisa membalas dan memantau perkembangan laporanmu kapan saja lewat kode referensi.</p>
        </div>
      </section>

      <section className="reassure">
        <h2>Kamu tidak sendirian.</h2>
        <p>
          Berani bercerita adalah langkah pertama. Kalau ini keadaan darurat
          yang membahayakan nyawa, segera hubungi orang dewasa terdekat atau
          layanan darurat — jangan menunggu balasan dari sistem ini.
        </p>
      </section>
    </div>
  )
}
