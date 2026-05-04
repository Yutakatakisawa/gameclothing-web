-- ============================================================
-- game clothing ORIGINAL EC サイト - Supabase スキーマ
-- ============================================================
-- 適用手順:
--   Supabase ダッシュボード > SQL Editor に貼り付けて実行
-- ============================================================

-- ─── Extensions ─────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── ENUM 定義 ───────────────────────────────────────────────
-- シリーズ
create type product_series as enum (
  'GAMESON',
  'MR_G',
  'TRACK_CLUB',
  'HEJIRUMAJIRU',
  'M_PATCH',
  'ANNIVERSARY_18',
  'ANNIVERSARY_19',
  'ANNIVERSARY_20',
  'OTHER'
);

-- カテゴリ
create type product_category as enum (
  'tee',
  'long_tee',
  'sweat',
  'hoodie',
  'jacket',
  'vest',
  'pants',
  'cap',
  'accessory'
);

-- 注文ステータス
create type order_status as enum (
  'pending',
  'paid',
  'shipped',
  'cancelled',
  'refunded'
);

-- ─── 商品（親） ───────────────────────────────────────────────
create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  series product_series not null default 'OTHER',
  category product_category not null default 'tee',
  description text,
  price_jpy integer not null,
  rakuten_id text,
  rakuten_url text,
  is_published boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

comment on table products is '商品（親）テーブル。1商品に複数バリエーション(カラー×サイズ)が紐づく。';

-- ─── バリエーション（カラー × サイズ） ──────────────────────
create table product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  color text not null,
  size text,
  sku text unique not null,
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz default now()
);

create index on product_variants(product_id);

comment on table product_variants is '商品バリエーション。カラー×サイズの組み合わせごとにSKUと在庫を管理。';

-- ─── 商品画像 ─────────────────────────────────────────────────
create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  variant_id uuid references product_variants(id) on delete set null,
  url text not null,
  alt text,
  display_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz default now()
);

create index on product_images(product_id);
create index on product_images(variant_id);

comment on table product_images is '商品画像。Supabase Storage の公開URLを格納。variant_id があればそのカラーの画像。';

-- ─── 注文 ──────────────────────────────────────────────────────
create table orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  stripe_payment_intent_id text unique,
  status order_status not null default 'pending',
  customer_email text not null,
  customer_name text not null,
  customer_phone text,
  shipping_postal_code text not null,
  shipping_prefecture text not null,
  shipping_city text not null,
  shipping_address text not null,
  shipping_building text,
  subtotal_jpy integer not null,
  shipping_fee_jpy integer not null,
  total_jpy integer not null,
  notes text,
  paid_at timestamptz,
  shipped_at timestamptz,
  tracking_number text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index on orders(status);
create index on orders(customer_email);
create index on orders(stripe_payment_intent_id);

comment on table orders is '注文テーブル。Stripe PaymentIntent と紐づく。';

-- ─── 注文明細 ─────────────────────────────────────────────────
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  variant_id uuid not null references product_variants(id),
  product_name text not null,
  variant_label text not null,
  unit_price_jpy integer not null,
  quantity integer not null check (quantity > 0),
  subtotal_jpy integer not null
);

create index on order_items(order_id);

comment on table order_items is '注文明細。注文時点の商品名・価格を保持（後から商品が変更されても記録が残る）。';

-- ─── 在庫減算 RPC ─────────────────────────────────────────────
create or replace function decrement_stock(p_variant_id uuid, p_quantity int)
returns void as $$
begin
  update product_variants
  set stock = stock - p_quantity
  where id = p_variant_id and stock >= p_quantity;

  if not found then
    raise exception 'Insufficient stock for variant %', p_variant_id;
  end if;
end;
$$ language plpgsql security definer;

comment on function decrement_stock is '在庫をアトミックに減算する。在庫不足の場合は例外を発生させる。';

-- ─── updated_at 自動更新トリガー ─────────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger products_updated_at
  before update on products
  for each row execute function update_updated_at();

create trigger orders_updated_at
  before update on orders
  for each row execute function update_updated_at();

-- ─── RLS (Row Level Security) ────────────────────────────────
-- products
alter table products enable row level security;
create policy "products_select_all" on products for select using (true);
create policy "products_write_admin" on products for all
  using (auth.jwt() ->> 'role' = 'admin')
  with check (auth.jwt() ->> 'role' = 'admin');

-- product_variants
alter table product_variants enable row level security;
create policy "variants_select_all" on product_variants for select using (true);
create policy "variants_write_admin" on product_variants for all
  using (auth.jwt() ->> 'role' = 'admin')
  with check (auth.jwt() ->> 'role' = 'admin');

-- product_images
alter table product_images enable row level security;
create policy "images_select_all" on product_images for select using (true);
create policy "images_write_admin" on product_images for all
  using (auth.jwt() ->> 'role' = 'admin')
  with check (auth.jwt() ->> 'role' = 'admin');

-- orders: 誰でも INSERT 可（チェックアウト）、SELECT は管理者のみ
alter table orders enable row level security;
create policy "orders_insert_all" on orders for insert with check (true);
create policy "orders_select_admin" on orders for select
  using (auth.jwt() ->> 'role' = 'admin');
create policy "orders_update_admin" on orders for update
  using (auth.jwt() ->> 'role' = 'admin');

-- order_items: INSERT は誰でも可、SELECT は管理者のみ
alter table order_items enable row level security;
create policy "order_items_insert_all" on order_items for insert with check (true);
create policy "order_items_select_admin" on order_items for select
  using (auth.jwt() ->> 'role' = 'admin');

-- ─── Storage バケット ─────────────────────────────────────────
-- Supabase ダッシュボード > Storage から手動で作成するか、以下を実行:
-- insert into storage.buckets (id, name, public) values ('products', 'products', true);
