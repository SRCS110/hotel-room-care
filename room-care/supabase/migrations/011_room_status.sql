-- Latest room status from Stayntouch, for the In house view. No guest details: there is nowhere here to put one.
-- Only the newest report is kept. Run once in Supabase > SQL Editor. Safe to run again.
begin;
create table if not exists room_status (
  property_id text not null references properties(id),
  number text not null,
  occupied boolean not null,
  front text not null check (front in ('stayover', 'dueout', 'occupied', 'arriving', 'vacant')),
  hk text not null default '' check (hk in ('', 'clean', 'dirty', 'inspected', 'pickup')),
  service text not null default '' check (service in ('', 'ooo', 'oos')),
  service_until date,
  reported_at timestamptz not null,
  primary key (property_id, number)
);
-- Replaces a hotel's rooms in one step. A late, older report is ignored.
create or replace function room_status_save(p_property text, p_at timestamptz, p_rows jsonb) returns boolean language plpgsql set search_path = public as $$
begin
  if exists (select 1 from room_status where property_id = p_property and reported_at > p_at) then return false; end if;
  delete from room_status where property_id = p_property;
  insert into room_status (property_id, number, occupied, front, hk, service, service_until, reported_at)
    select p_property, r->>'number', (r->>'occupied')::boolean, r->>'front', coalesce(r->>'hk', ''), coalesce(r->>'service', ''), (r->>'until')::date, p_at
    from jsonb_array_elements(p_rows) r;
  return true;
end $$;
alter table room_status enable row level security;
revoke all on room_status from public, anon, authenticated;
grant select, insert, update, delete on room_status to service_role;
revoke all on function room_status_save(text, timestamptz, jsonb) from public, anon, authenticated;
grant execute on function room_status_save(text, timestamptz, jsonb) to service_role;
notify pgrst, 'reload schema';
commit;
