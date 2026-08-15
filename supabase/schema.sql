-- =========================================================
-- SchoolHelp — Skema Database Supabase
-- Jalankan file ini di: Supabase Dashboard > SQL Editor > New query
-- =========================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------
-- Tabel: tickets  (laporan / konsultasi siswa)
-- ---------------------------------------------------------
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  category text not null check (category in ('akademik', 'perundungan', 'kesehatan_mental', 'pribadi', 'lainnya')),
  message text not null,
  urgency text not null default 'sedang' check (urgency in ('rendah', 'sedang', 'tinggi')),
  status text not null default 'baru' check (status in ('baru', 'diproses', 'selesai')),
  student_token text not null,        -- token acak tersimpan di browser siswa, dipakai untuk melihat riwayat sendiri
  reference_code text not null unique -- kode pendek yang bisa dicatat siswa untuk cek status dari device lain
);

create index if not exists tickets_student_token_idx on public.tickets (student_token);
create index if not exists tickets_reference_code_idx on public.tickets (reference_code);
create index if not exists tickets_urgency_idx on public.tickets (urgency);

-- ---------------------------------------------------------
-- Tabel: ticket_messages  (percakapan lanjutan per tiket)
-- ---------------------------------------------------------
create table if not exists public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets (id) on delete cascade,
  created_at timestamptz not null default now(),
  sender text not null check (sender in ('siswa', 'guru_bk')),
  message text not null
);

create index if not exists ticket_messages_ticket_id_idx on public.ticket_messages (ticket_id);

-- Trigger sederhana: update updated_at setiap kali tiket berubah
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_tickets_updated_at on public.tickets;
create trigger trg_tickets_updated_at
  before update on public.tickets
  for each row execute function public.set_updated_at();

-- =========================================================
-- Row Level Security
--
-- CATATAN PENTING (baca ini):
-- Website ini dibuat untuk mode DEMO SATU PENGGUNA (hanya kamu, sebagai
-- guru BK, yang login). Karena siswa mengirim laporan TANPA login
-- (anonim, hanya via anon key), kebijakan di bawah ini masih cukup
-- terbuka pada tabel tickets untuk kebutuhan demo. Sebelum dipakai
-- sungguhan oleh banyak siswa, sebaiknya laporan/lookup dipindah ke
-- Supabase Edge Function agar anon key tidak bisa membaca semua baris.
-- =========================================================

alter table public.tickets enable row level security;
alter table public.ticket_messages enable row level security;

-- Siapa pun (anon) boleh membuat tiket baru (siswa mengirim laporan)
create policy "anon dapat membuat tiket"
  on public.tickets for insert
  to anon
  with check (true);

-- Anon boleh membaca tiket (dipakai untuk fitur "lihat riwayat saya" via token/kode)
-- Untuk demo single-user ini disengaja permissive.
create policy "anon dapat membaca tiket"
  on public.tickets for select
  to anon
  using (true);

-- Guru BK (authenticated) boleh membaca & mengubah semua tiket
create policy "guru bk baca semua tiket"
  on public.tickets for select
  to authenticated
  using (true);

create policy "guru bk update tiket"
  on public.tickets for update
  to authenticated
  using (true);

-- Pesan: anon boleh menambah balasan (siswa membalas) & membaca
create policy "anon dapat menambah pesan"
  on public.ticket_messages for insert
  to anon
  with check (true);

create policy "anon dapat membaca pesan"
  on public.ticket_messages for select
  to anon
  using (true);

create policy "guru bk kelola pesan"
  on public.ticket_messages for all
  to authenticated
  using (true)
  with check (true);

-- =========================================================
-- Akun Guru BK
--
-- Buat akun login untuk dashboard guru BK di:
-- Supabase Dashboard > Authentication > Users > Add user
-- Masukkan email & password kamu sendiri (mode single-user).
-- Akun ini yang nanti dipakai untuk login di halaman "Login Guru BK".
-- =========================================================
