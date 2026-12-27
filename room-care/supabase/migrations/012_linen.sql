-- Linen page: items and weekly sheets. Run once in Supabase > SQL Editor. Safe to run again.
begin;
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
  pre_days    jsonb not null default '[]',          -- departures on the 3 days before the week: Tue, Wed, Thu
  on_hand     jsonb not null default '{}',          -- {item_id: count}
  order_qty   jsonb not null default '{}',          -- {item_id: qty}
  notes       text,
  updated_by  bigint references staff(id),
  updated_at  timestamptz not null default now(),
  unique (property_id, week_start)
);
alter table linen_weeks add column if not exists pars jsonb not null default '{}'; -- {item_id: par} used that week

-- Rooms by night from Stayntouch, used to fill in the weekly sheet. Counts only, no guest details.
create table if not exists occupancy_nights (
  property_id text not null references properties(id),
  night       date not null,
  booked      int,                                  -- rooms sold, without unsold group blocks (Business on the Books)
  available   int,                                  -- rooms left to sell (Business on the Books)
  departures  int,                                  -- rooms with a departure clean that day (Room Status)
  updated_at  timestamptz not null default now(),
  primary key (property_id, night)
);
-- Each report only sends the numbers it knows. Departures keep the highest count seen that day.
create or replace function occupancy_save(p_property text, p_rows jsonb) returns void language sql set search_path = public as $$
  insert into occupancy_nights as o (property_id, night, booked, available, departures)
    select p_property, (r->>'night')::date, (r->>'booked')::int, (r->>'available')::int, (r->>'departures')::int from jsonb_array_elements(p_rows) r
  on conflict (property_id, night) do update set booked = coalesce(excluded.booked, o.booked), available = coalesce(excluded.available, o.available),
    departures = greatest(excluded.departures, o.departures), updated_at = now();
$$;
revoke all on function occupancy_save(text, jsonb) from public, anon, authenticated;
grant execute on function occupancy_save(text, jsonb) to service_role;

insert into linen_items (property_id, name, par, unit_price, bundle_size, sort)
select p.id, v.name, v.par, v.price, v.bundle, v.sort
from properties p cross join (values
  ('Bath Towels', 3.2, 0.72, 10, 10), ('Hand Towels', 2.2, 0.43, 20, 20), ('Wash Cloths', 2.5, 0.33, 40, 30),
  ('King Sheets', 4.0, 1.55, 10, 40), ('Pillow Cases', 4.0, 0.48, 50, 50), ('Bath Mats', 1.2, 0.50, 10, 60)
) as v(name, par, price, bundle, sort)
on conflict (property_id, name) do nothing;

alter table linen_items enable row level security;
alter table linen_weeks enable row level security;
alter table occupancy_nights enable row level security;
revoke all on linen_items, linen_weeks, occupancy_nights from public, anon, authenticated;
grant select, insert, update, delete on linen_items, linen_weeks, occupancy_nights to service_role;
grant usage, select on sequence linen_items_id_seq, linen_weeks_id_seq to service_role;
notify pgrst, 'reload schema';
commit;
