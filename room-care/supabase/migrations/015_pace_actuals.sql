-- Final rooms and revenue for each finished night, so Pace includes bookings made after that morning's Business on the Books.
-- Run once in Supabase > SQL Editor. Safe to run again.
begin;
create table if not exists pace_actuals (
  hotel_id text not null references pace_hotels,
  stay_date date not null,
  rooms int not null check (rooms >= 0),
  revenue numeric(12,2) not null,
  saved_at timestamptz not null default now(),
  primary key (hotel_id, stay_date)
);
alter table pace_actuals enable row level security;
revoke all on pace_actuals from public, anon, authenticated;
grant select, insert, update, delete on pace_actuals to service_role;
notify pgrst, 'reload schema';
commit;
