-- Arrivals and in-house counts per day, for the Daily log. Counts only, no guest details.
-- Run once in Supabase > SQL Editor. Safe to run again.
begin;
alter table occupancy_nights add column if not exists arrivals int; -- checked in that day plus still expected (Room Status)
alter table occupancy_nights add column if not exists in_house int; -- occupied rooms in that day's newest Room Status
create or replace function occupancy_save(p_property text, p_rows jsonb) returns void language sql set search_path = public as $$
  insert into occupancy_nights as o (property_id, night, booked, available, departures, arrivals, in_house)
    select p_property, (r->>'night')::date, (r->>'booked')::int, (r->>'available')::int, (r->>'departures')::int, (r->>'arrivals')::int, (r->>'in_house')::int
    from jsonb_array_elements(p_rows) r
  on conflict (property_id, night) do update set booked = coalesce(excluded.booked, o.booked), available = coalesce(excluded.available, o.available),
    departures = greatest(excluded.departures, o.departures), arrivals = coalesce(excluded.arrivals, o.arrivals), in_house = coalesce(excluded.in_house, o.in_house), updated_at = now();
$$;
notify pgrst, 'reload schema';
commit;
