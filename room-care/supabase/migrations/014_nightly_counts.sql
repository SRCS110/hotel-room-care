-- Arrivals, departures and in-house rooms per day, for the Daily log and Linen. Counts only, no guest details.
-- Run once in Supabase > SQL Editor. Safe to run again.
begin;
alter table occupancy_nights
  add column if not exists arrivals int,       -- Room Status: checked in that day plus still expected
  add column if not exists in_house int,       -- Room Status: occupied rooms in that day's newest report
  add column if not exists fc_arrivals int,    -- 7-day Forecast
  add column if not exists fc_departures int,
  add column if not exists fc_in_house int,
  add column if not exists fc_at timestamptz;  -- when that forecast was sent
create or replace function occupancy_save(p_property text, p_rows jsonb) returns void language sql set search_path = public as $$
  insert into occupancy_nights as o (property_id, night, booked, available, departures, arrivals, in_house)
    select p_property, (r->>'night')::date, (r->>'booked')::int, (r->>'available')::int, (r->>'departures')::int, (r->>'arrivals')::int, (r->>'in_house')::int
    from jsonb_array_elements(p_rows) r
  on conflict (property_id, night) do update set booked = coalesce(excluded.booked, o.booked), available = coalesce(excluded.available, o.available),
    departures = greatest(excluded.departures, o.departures), arrivals = coalesce(excluded.arrivals, o.arrivals), in_house = coalesce(excluded.in_house, o.in_house), updated_at = now();
$$;
-- A newer forecast replaces an older one, never the other way around.
create or replace function forecast_save(p_property text, p_at timestamptz, p_rows jsonb) returns void language sql set search_path = public as $$
  insert into occupancy_nights as o (property_id, night, fc_arrivals, fc_departures, fc_in_house, fc_at)
    select p_property, (r->>'night')::date, (r->>'arrivals')::int, (r->>'departures')::int, (r->>'in_house')::int, p_at from jsonb_array_elements(p_rows) r
  on conflict (property_id, night) do update set fc_arrivals = excluded.fc_arrivals, fc_departures = excluded.fc_departures, fc_in_house = excluded.fc_in_house, fc_at = excluded.fc_at, updated_at = now()
    where o.fc_at is null or o.fc_at <= excluded.fc_at;
$$;
revoke all on function forecast_save(text, timestamptz, jsonb) from public, anon, authenticated;
grant execute on function forecast_save(text, timestamptz, jsonb) to service_role;
notify pgrst, 'reload schema';
commit;
