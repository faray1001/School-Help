# SchoolHelp

Layanan konsultasi & laporan anonim untuk siswa, dengan dashboard khusus
guru BK. Dibangun dengan React + Vite + CSS, database Supabase.

> **Catatan:** Versi ini dibuat untuk **mode demo satu pengguna** — hanya
> kamu (sebagai guru BK) yang login. Siswa mengirim laporan secara anonim
> tanpa akun. Lihat bagian "Sebelum dipakai sungguhan" di bawah untuk
> catatan keamanan jika nanti ingin dipakai oleh banyak siswa sekaligus.

## Fitur

- **Laporan anonim** — siswa memilih kategori (akademik, perundungan,
  kesehatan mental, pribadi, lainnya) dan menuliskan ceritanya tanpa login.
- **Kode referensi** — setiap laporan mendapat kode singkat (mis. `SH-7F3K29`)
  agar siswa bisa memantau statusnya lagi kapan pun, bahkan dari perangkat lain.
- **Klasifikasi urgensi otomatis** — isi laporan dipindai kata kunci untuk
  menandai tingkat urgensi (Rendah / Sedang / Tinggi) sehingga laporan
  darurat tidak tertunda di antrean.
- **Riwayat & percakapan** — siswa dan guru BK bisa saling membalas per laporan.
- **Dashboard Guru BK** — daftar semua laporan terurut berdasarkan urgensi,
  bisa difilter per kategori/status, dan realtime (memakai Supabase Realtime).

## 1. Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, jalankan seluruh isi file `supabase/schema.sql`
   yang sudah disediakan di project ini. Ini akan membuat tabel `tickets`,
   `ticket_messages`, dan mengatur Row Level Security-nya.
3. Buka **Authentication → Users → Add user**, buat satu akun (email +
   password) untuk login sebagai guru BK. Karena ini demo single-user,
   cukup satu akun saja.
4. Buka **Project Settings → API**, catat:
   - `Project URL`
   - `anon public` key

## 2. Setup project di komputer kamu

```bash
npm install
cp .env.example .env
```

Buka file `.env` yang baru dibuat, isi dengan nilai dari Supabase:

```
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=isi-dengan-anon-public-key-kamu
```

Lalu jalankan:

```bash
npm run dev
```

Buka `http://localhost:5173` di browser.

## 3. Cara pakai

- **Sebagai siswa (kamu sendiri, untuk demo):** buka halaman utama →
  "Buat Laporan Sekarang" → isi kategori & cerita → kirim. Simpan kode
  referensi yang muncul.
- **Sebagai guru BK:** klik "Login Guru BK" di navigasi → masuk dengan
  akun yang dibuat di Supabase Auth tadi → lihat semua laporan masuk,
  filter, klik salah satu untuk membalas & mengubah status.

## Struktur proyek

```
schoolhelp/
├── index.html
├── src/
│   ├── main.jsx
│   ├── App.jsx              # routing halaman
│   ├── supabaseClient.js
│   ├── index.css            # semua styling
│   ├── components/
│   │   ├── Landing.jsx
│   │   ├── ReportForm.jsx       # form laporan siswa (anonim)
│   │   ├── MyConsultations.jsx  # riwayat siswa + balas
│   │   ├── BKLogin.jsx
│   │   ├── BKDashboard.jsx      # daftar laporan untuk guru BK
│   │   └── TicketDetail.jsx     # detail + balas + ubah status
│   └── utils/
│       ├── urgencyClassifier.js # "AI" pengelompokan urgensi (rule-based)
│       └── helpers.js
└── supabase/
    └── schema.sql            # skema tabel + RLS, jalankan di SQL Editor
```

## Tentang "AI mengelompokkan tingkat urgensi"

Untuk demo ini, klasifikasi urgensi memakai pendekatan **berbasis kata
kunci** (lihat `src/utils/urgencyClassifier.js`) — bukan model AI
eksternal — supaya proyek langsung bisa jalan tanpa perlu API key
tambahan. Kata kunci berbahaya (mis. terkait menyakiti diri, kekerasan)
otomatis ditandai **Tinggi**; kata kunci perundungan/kecemasan ditandai
**Sedang**; sisanya default **Rendah** (dengan sedikit penyesuaian per
kategori).

Kalau nanti mau diganti dengan model AI sungguhan (misalnya memanggil
Anthropic API), cukup ubah isi fungsi `classifyUrgency()` — idealnya
dipanggil dari **Supabase Edge Function** (server-side) supaya API key
model tidak terekspos di browser, bukan langsung dari kode frontend.

## Sebelum dipakai sungguhan (bukan demo lagi)

Karena ini didesain untuk kamu coba sendiri dulu, ada beberapa
penyederhanaan yang sebaiknya diperkuat sebelum dipakai oleh banyak
siswa sungguhan:

1. **RLS tabel `tickets` untuk `anon` saat ini permissive** (siapa pun
   bisa membaca semua baris lewat anon key). Ini aman untuk demo
   satu pengguna, tapi untuk produksi sebaiknya proses baca/tulis
   laporan dipindah ke **Supabase Edge Function** yang memvalidasi
   token/kode referensi di sisi server.
2. Pertimbangkan **rate limiting** pengiriman laporan agar tidak disalahgunakan.
3. Untuk urgensi "Tinggi" yang sungguhan menyangkut keselamatan, tetap
   pastikan ada jalur eskalasi manusia (misalnya notifikasi ke HP guru BK),
   bukan hanya menunggu guru BK membuka dashboard.
