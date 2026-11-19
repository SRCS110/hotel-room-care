-- Run ONCE in Supabase > SQL Editor. Safe to re-run.
-- Daily log (Front Desk + managers) and weekly linen inventory (managers).

-- ---------- Daily log ----------
create table if not exists daily_log_days (
  property_id text not null references properties(id),
  log_date    date not null,
  arrivals    int,
  departures  int,
  stayovers   int,
  updated_by  bigint references staff(id),
  updated_at  timestamptz not null default now(),
  primary key (property_id, log_date)
);

create table if not exists daily_log_entries (
  id          bigserial primary key,
  property_id text not null references properties(id),
  log_date    date not null,                       -- the day this shows on (can be a future date)
  section     text not null check (section in ('event','guest','staff','am','pm','na')),
  room        text,
  body        text not null,
  done        boolean not null default false,
  done_by     bigint references staff(id),
  done_at     timestamptz,
  created_by  bigint references staff(id),
  created_at  timestamptz not null default now()
);
create index if not exists daily_log_entries_day_idx on daily_log_entries(property_id, log_date);

-- ---------- Linen inventory ----------
create table if not exists linen_items (
  id          bigserial primary key,
  property_id text not null references properties(id),
  name        text not null,
  par         numeric not null default 0,           -- pieces used per room serviced
  unit_price  numeric not null default 0,
  bundle_size int,                                  -- pieces per bundle, for counting on hand
  sort        int not null default 0,
  active      boolean not null default true,
  unique (property_id, name)
);

create table if not exists linen_weeks (
  id          bigserial primary key,
  property_id text not null references properties(id),
  week_start  date not null,                        -- Friday
  days        jsonb not null default '[]',          -- 7 x {rooms_to_sell, departures, pickup}
  pre_days    jsonb not null default '[]',          -- departures on the days between count and week start
  on_hand     jsonb not null default '{}',          -- {item_id: count}
  order_qty   jsonb not null default '{}',          -- {item_id: qty}
  notes       text,
  updated_by  bigint references staff(id),
  updated_at  timestamptz not null default now(),
  unique (property_id, week_start)
);

-- Starting items, pars and prices from "Standard Linen Inventory Week Master"
insert into linen_items (property_id, name, par, unit_price, bundle_size, sort)
select p.id, v.name, v.par, v.price, v.bundle, v.sort
from properties p cross join (values
  ('Bath Towels', 3.2, 0.72, 10, 10),
  ('Hand Towels', 2.2, 0.43, 20, 20),
  ('Wash Cloths', 2.5, 0.33, 40, 30),
  ('King Sheets', 4.0, 1.55, 10, 40),
  ('Pillow Cases', 4.0, 0.48, null, 50),
  ('Bath Mats',   1.2, 0.50, null, 60)
) as v(name, par, price, bundle, sort)
on conflict (property_id, name) do nothing;

-- RLS disabled, public roles locked out (same as the rest of the app)
alter table daily_log_days    disable row level security;
alter table daily_log_entries disable row level security;
alter table linen_items       disable row level security;
alter table linen_weeks       disable row level security;
revoke all on daily_log_days, daily_log_entries, linen_items, linen_weeks from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant all on daily_log_days, daily_log_entries, linen_items, linen_weeks to service_role;
grant all on all sequences in schema public to service_role;
