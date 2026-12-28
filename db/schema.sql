-- Safe to run more than once. Amounts are whole rupees.
create table if not exists orders (
  order_no        text primary key,
  created_at      timestamptz not null default now(),
  status          text not null check (status in ('awaiting_payment', 'payment_failed', 'new', 'packed', 'shipped', 'completed', 'cancelled')),
  payment_method  text not null check (payment_method in ('cod', 'store', 'online')),
  payment_status  text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  payment_mode    text,
  paid_at         timestamptz,
  delivery        text not null check (delivery in ('home', 'pickup')),
  customer_name   text not null,
  phone           text not null,
  email           text not null,
  address         text not null,
  items           jsonb not null,
  gift_wrap       boolean not null default false,
  gift_note       text,
  promo           text,
  subtotal        integer not null,
  discount        integer not null,
  gift_charge     integer not null,
  shipping        integer not null,
  total           integer not null check (total >= 0),
  -- Sent by the browser, so a retry after a lost reply doesn't create a second order.
  request_id      uuid unique
);

create index if not exists orders_created_at on orders (created_at desc);

-- Blocks public API access on hosts that expose tables, such as Supabase. The site connects as the owner.
alter table orders enable row level security;
