-- Reviews table & Supabase Storage bucket for Cimarro media

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  author_name text not null,
  city text not null default 'India',
  rating integer not null check (rating between 1 and 5),
  title text not null,
  comment text not null,
  photo_url text,
  helpful_count integer not null default 0 check (helpful_count >= 0),
  is_verified boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_product_id on public.reviews(product_id);

alter table public.reviews enable row level security;

create policy "Public read reviews" on public.reviews
  for select using (true);

create policy "Public insert reviews" on public.reviews
  for insert with check (true);

-- Storage bucket for category, product, and review images
insert into storage.buckets (id, name, public)
values ('cimarro-media', 'cimarro-media', true)
on conflict (id) do nothing;

create policy "Public read cimarro-media"
  on storage.objects for select
  using (bucket_id = 'cimarro-media');

create policy "Authenticated upload cimarro-media"
  on storage.objects for insert
  with check (bucket_id = 'cimarro-media');
