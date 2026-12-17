-- JiwAI · skema Supabase
-- Jalankan di SQL Editor. Semua tabel diakses HANYA lewat server (service role):
-- RLS dinyalakan tanpa policy publik, sehingga anon key tidak bisa membaca/menulis apa pun.
-- Isi chat Co-Pilot TIDAK pernah disimpan: pesan lewat Realtime *broadcast* (tidak ditulis ke DB).

create extension if not exists pgcrypto;

-- Sertifikat Lab Empati (diverifikasi publik lewat /verifikasi/[id])
create table if not exists public.certificates (
  id          uuid primary key default gen_random_uuid(),
  nama        text not null check (char_length(nama) between 2 and 60),
  scenario_id text not null,
  skor        int  not null check (skor between 0 and 100),
  pass_jti    text not null unique,                 -- token lulus sekali pakai
  user_id     uuid references auth.users(id) on delete set null,
  issued_at   timestamptz not null default now()
);
create index if not exists certificates_user_idx on public.certificates (user_id, skor);

-- Kartu cerita Jembatan Meja Makan (kedaluwarsa 7 hari)
create table if not exists public.story_cards (
  id          uuid primary key default gen_random_uuid(),
  pesan       text not null check (char_length(pesan) <= 2000),
  expires_at  timestamptz not null,
  created_at  timestamptz not null default now()
);
create index if not exists story_cards_expiry_idx on public.story_cards (expires_at);

-- Metrik anonim Ruang Reda (tanpa ID pengguna, tanpa isi pesan)
create table if not exists public.reda_metrics (
  id             bigint generated always as identity primary key,
  cluster        text not null,
  tension_before int  not null check (tension_before between 0 and 10),
  tension_after  int  not null check (tension_after between 0 and 10),
  created_at     timestamptz not null default now()
);

-- Sesi Co-Pilot Empati: hanya metadata anonim
create table if not exists public.copilot_sessions (
  id               uuid primary key default gen_random_uuid(),
  topic            text not null,
  status           text not null default 'waiting' check (status in ('waiting', 'active', 'ended')),
  channel_key      text,                            -- nama kanal acak; dikosongkan saat sesi berakhir
  helper_id        uuid references auth.users(id) on delete set null,
  created_at       timestamptz not null default now(),
  matched_at       timestamptz,
  ended_at         timestamptz,
  duration_seconds int,
  crisis_flag      boolean not null default false,  -- Radar Krisis terpicu
  needs_referral   boolean not null default false   -- ditandai penolong
);
create index if not exists copilot_waiting_idx on public.copilot_sessions (status, created_at);
create unique index if not exists copilot_one_active_per_helper on public.copilot_sessions (helper_id) where status = 'active';

-- Kehadiran penolong yang sedang piket
create table if not exists public.helper_presence (
  helper_id uuid primary key references auth.users(id) on delete cascade,
  last_seen timestamptz not null default now()
);

-- Kebun (Sistem Tumbuh). Satu baris per pengguna login.
create table if not exists public.gardens (
  user_id          uuid primary key references auth.users(id) on delete cascade,
  plant_code       text check (plant_code ~ '^[RL]-[TS]-[HJ]-[GU]$'),
  stage            int  not null default 0 check (stage between 0 and 5),
  leaves           jsonb not null default '[]'::jsonb,   -- [{id, scenarioId, skor, at, refresh}]
  last_refresh_at  timestamptz,                          -- Sesi Penyegaran terakhir
  resting          boolean not null default false,
  resting_since    timestamptz,
  journey          jsonb not null default '[]'::jsonb,   -- [{from, to, at}]
  planted_at       timestamptz,
  last_quiz_at     timestamptz,
  radar            text,
  helper_sessions  int not null default 0,
  updated_at       timestamptz not null default now()
);

alter table public.certificates     enable row level security;
alter table public.story_cards      enable row level security;
alter table public.reda_metrics     enable row level security;
alter table public.copilot_sessions enable row level security;
alter table public.helper_presence  enable row level security;
alter table public.gardens          enable row level security;

-- Pemilik boleh MEMBACA kebunnya sendiri. Penulisan hanya lewat server (service role),
-- karena tahap dihitung ulang dari daun bertanda tangan dan menjadi gerbang Mode Penolong.
drop policy if exists "gardens: pemilik membaca" on public.gardens;
create policy "gardens: pemilik membaca" on public.gardens
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- Pembersihan berkala (aktifkan ekstensi pg_cron di Dashboard → Database → Extensions)
create extension if not exists pg_cron;

select cron.schedule('jiwai-hapus-kartu-kedaluwarsa', '15 * * * *',
  $$ delete from public.story_cards where expires_at < now() $$);

-- antrean yang ditinggal > 2 jam & sesi aktif > 40 menit ditutup otomatis
select cron.schedule('jiwai-tutup-sesi-basi', '*/10 * * * *', $$
  update public.copilot_sessions
     set status = 'ended', ended_at = now(), channel_key = null,
         duration_seconds = coalesce(extract(epoch from (now() - matched_at))::int, 0)
   where (status = 'waiting' and created_at < now() - interval '2 hours')
      or (status = 'active'  and matched_at < now() - interval '40 minutes')
$$);

select cron.schedule('jiwai-hapus-kehadiran-lama', '*/30 * * * *',
  $$ delete from public.helper_presence where last_seen < now() - interval '1 hour' $$);
