-- Reels table & video_url column on reviews

create table if not exists public.reels (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  price_label text,
  video_url text not null,
  instagram_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.reels enable row level security;

create policy "Public read active reels" on public.reels
  for select using (is_active = true);

alter table public.reviews
  add column if not exists video_url text;

grant select on public.reels to anon, authenticated;
grant all privileges on public.reels to postgres, service_role;
