-- Cimarro Storefront Initial Schema & Row Level Security

create extension if not exists "pgcrypto";

-- 1. Categories
create table if not exists public.categories (
  id text primary key,
  slug text not null unique,
  name text not null,
  description text not null,
  image text not null,
  product_count integer not null default 0 check (product_count >= 0),
  created_at timestamptz not null default now()
);

-- 2. Products
create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  description text not null,
  price integer not null check (price > 0),
  mrp integer not null check (mrp >= price),
  discount_percent integer not null default 0 check (discount_percent between 0 and 90),
  images text[] not null default '{}',
  category text not null references public.categories(slug) on update cascade,
  sub_category text not null,
  sizes jsonb not null default '[]'::jsonb,
  colors jsonb not null default '[]'::jsonb,
  fabric text not null,
  fit text not null,
  rating numeric(2,1) not null default 4.5 check (rating between 0 and 5),
  tags text[] not null default '{}',
  is_new boolean not null default false,
  is_bestseller boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category);
create index if not exists idx_products_is_new on public.products(is_new) where is_new = true;
create index if not exists idx_products_is_bestseller on public.products(is_bestseller) where is_bestseller = true;

-- 3. Banners (Hero & Promo)
create table if not exists public.banners (
  id text primary key,
  variant text not null check (variant in ('hero', 'promo')),
  eyebrow text,
  title text not null,
  subtitle text not null,
  cta_label text not null,
  cta_href text not null,
  image text not null,
  mobile_image text,
  accent_color text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Physical Stores
create table if not exists public.stores (
  id text primary key,
  name text not null,
  city text not null,
  state text not null,
  address text not null,
  pincode text not null check (pincode ~ '^\d{6}$'),
  phone text not null,
  hours text not null,
  is_flagship boolean not null default false,
  lat double precision not null,
  lng double precision not null,
  created_at timestamptz not null default now()
);

-- 5. Coupons
create table if not exists public.coupons (
  code text primary key,
  title text not null,
  description text not null,
  type text not null check (type in ('percent', 'flat')),
  value integer not null check (value > 0),
  min_subtotal integer not null default 0 check (min_subtotal >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. User Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text,
  phone text check (phone ~ '^[6-9]\d{9}$'),
  gender text check (gender in ('Male', 'Female', 'Non-binary', 'Prefer not to say')),
  dob date,
  avatar text,
  created_at timestamptz not null default now()
);

-- 7. Delivery Addresses
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null check (phone ~ '^[6-9]\d{9}$'),
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  pincode text not null check (pincode ~ '^\d{6}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_addresses_user_id on public.addresses(user_id);

-- 8. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  guest_phone text check (guest_phone ~ '^[6-9]\d{9}$'),
  items jsonb not null,
  subtotal integer not null check (subtotal >= 0),
  discount integer not null default 0 check (discount >= 0),
  shipping_fee integer not null default 0 check (shipping_fee >= 0),
  total integer not null check (total >= 0),
  status text not null default 'confirmed' check (
    status in ('pending', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled')
  ),
  shipping_address jsonb not null,
  payment_method text not null check (payment_method in ('UPI', 'CARD', 'COD', 'NETBANKING')),
  payment_transaction_id text,
  created_at timestamptz not null default now(),
  estimated_delivery timestamptz not null
);

create index if not exists idx_orders_user_id on public.orders(user_id);

-- 9. Wishlists
create table if not exists public.wishlists (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- Enable Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.banners enable row level security;
alter table public.stores enable row level security;
alter table public.coupons enable row level security;
alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.wishlists enable row level security;

-- Public Read Policies for Catalog
create policy "Public read categories" on public.categories for select using (true);
create policy "Public read products" on public.products for select using (true);
create policy "Public read active banners" on public.banners for select using (is_active = true);
create policy "Public read stores" on public.stores for select using (true);
create policy "Public read active coupons" on public.coupons for select using (is_active = true);

-- User-Scoped Policies
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Users manage own addresses" on public.addresses for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users read own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Users create own orders" on public.orders for insert with check (auth.uid() = user_id);

create policy "Users manage own wishlists" on public.wishlists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
