-- Site-wide feature toggles controllable from Admin Studio

create table if not exists public.site_settings (
  id text primary key,
  show_retail_stores boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, show_retail_stores)
values ('default', false)
on conflict (id) do nothing;

alter table public.site_settings enable row level security;

create policy "Public read site_settings" on public.site_settings
  for select using (true);

grant select on public.site_settings to anon, authenticated;
grant all privileges on public.site_settings to postgres, service_role;
