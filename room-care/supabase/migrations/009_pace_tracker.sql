-- Pace tracker (managers only): tables, functions and access rules.
-- Run in Supabase > SQL Editor, then run the separate 02_data.sql (kept out of this repo). Safe to run again.
-- Every name starts with pace_ so nothing collides with existing Room Care tables.

begin;

create table if not exists pace_hotels (
  id text primary key,                         -- 'arthouse', 'hotele'
  name text not null,
  rooms int not null check (rooms > 0)
);
insert into pace_hotels (id, name, rooms) values ('arthouse', 'Art House', 36), ('hotele', 'Hotel E', 39)
on conflict (id) do nothing;

-- One row per saved Business on the Books report
create table if not exists pace_snapshots (
  hotel_id text not null references pace_hotels,
  report_date date not null,
  has_blocks boolean not null default true,    -- false when the report was saved without group block detail
  saved_at timestamptz not null default now(),
  primary key (hotel_id, report_date)
);
-- Nights with rooms or revenue in that report. Nights with nothing booked have no row.
create table if not exists pace_snapshot_days (
  hotel_id text not null,
  report_date date not null,
  stay_date date not null,
  rooms int not null default 0,
  revenue numeric(12,2) not null default 0,
  unsold_block_rooms int not null default 0,
  unsold_block_revenue numeric(12,2) not null default 0,
  primary key (hotel_id, report_date, stay_date),
  foreign key (hotel_id, report_date) references pace_snapshots on delete cascade
);

-- Last year's reservations, used for "same time last year". No guest names.
create table if not exists pace_last_year (
  hotel_id text not null references pace_hotels,
  confirm_no text not null,
  booked_on date not null,
  arrival date not null,
  nights int not null,
  rate numeric(12,2) not null,
  cancelled boolean not null default false,
  primary key (hotel_id, confirm_no)
);
create table if not exists pace_last_year_through (
  hotel_id text primary key references pace_hotels,
  through date not null                        -- bookings are loaded up to this date
);

create table if not exists pace_month_finals (
  hotel_id text not null references pace_hotels,
  month int not null check (month between 1 and 12),   -- months of 2026
  room_nights int not null,
  revenue numeric(12,2) not null,
  primary key (hotel_id, month)
);

-- Test bookings the tracker leaves out of the totals
create table if not exists pace_test_nights (
  hotel_id text not null references pace_hotels,
  stay_date date not null,
  rooms int not null,
  revenue numeric(12,2) not null,
  booked_on date not null,
  primary key (hotel_id, stay_date, booked_on)
);

-- Rooms sold each night of 2026, for the "both hotels over 90%" notes
create table if not exists pace_daily_rooms (
  hotel_id text not null references pace_hotels,
  stay_date date not null,
  rooms int not null,
  primary key (hotel_id, stay_date)
);

-- Local events and holidays entered by hand
create table if not exists pace_events (
  id text primary key,
  name text not null,
  starts_on date not null,
  ends_on date not null,
  kind text not null default 'event' check (kind in ('event', 'holiday')),
  note text not null default '',
  unconfirmed boolean not null default false,
  check (ends_on >= starts_on)
);
-- Meetings and parties from the Tripleseat calendar
create table if not exists pace_tripleseat_events (
  id text primary key,
  name text not null,                          -- 'Hotel E: Physicians Day'
  starts_on date not null,
  ends_on date not null,
  details text not null default '',            -- time, space, guests and status
  url text not null default '',
  unconfirmed boolean not null default false,
  gone boolean not null default false,         -- no longer in Tripleseat, waiting for review
  booking_name text,
  actual numeric(12,2)
);
create table if not exists pace_groups (
  id text primary key,
  hotel_id text not null references pace_hotels,
  name text not null,
  arrives_on date not null,
  departs_on date not null,
  status text not null check (status in ('Prospect', 'Tentative', 'Definite')),
  agreed int, blocked int, forecast int,       -- room nights
  held int,                                    -- room nights held in Stayntouch, when it differs from blocked
  rooms_by_night int[],
  note text not null default ''
);
create table if not exists pace_sync (
  source text primary key,                     -- 'tripleseat', 'groups'
  synced_on date not null
);

-- ---------------------------------------------------------------- read everything
create or replace function pace_read() returns jsonb language sql stable set search_path = public as $$
select jsonb_build_object(
 'snapshots', coalesce((select jsonb_object_agg(s.hotel_id || '_' || s.report_date, jsonb_build_object(
     'hotel', s.hotel_id, 'date', s.report_date, 'blocks', s.has_blocks,
     'days', coalesce((select jsonb_object_agg(d.stay_date, jsonb_build_array(d.rooms, d.revenue, d.unsold_block_rooms, d.unsold_block_revenue))
                       from pace_snapshot_days d where d.hotel_id = s.hotel_id and d.report_date = s.report_date), '{}'))) from pace_snapshots s), '{}'),
 'lastyear', coalesce((select jsonb_object_agg(t.hotel_id, jsonb_build_object('through', t.through,
     'rows', coalesce((select jsonb_agg(jsonb_build_array(r.confirm_no, r.booked_on, r.arrival, r.nights, r.rate, r.cancelled::int) order by r.confirm_no)
                       from pace_last_year r where r.hotel_id = t.hotel_id), '[]'))) from pace_last_year_through t), '{}'),
 'finals', coalesce((select jsonb_object_agg(h.id, jsonb_build_object('months',
     (select jsonb_agg(case when f.month is null then 'null'::jsonb else jsonb_build_array(f.room_nights, f.revenue) end order by m)
      from generate_series(1, 12) m left join pace_month_finals f on f.hotel_id = h.id and f.month = m))) from pace_hotels h), '{}'),
 'settings', coalesce((select jsonb_object_agg(hotel_id, jsonb_build_object('tests', tests)) from (select hotel_id,
     jsonb_agg(jsonb_build_object('day', stay_date, 'rn', rooms, 'rev', revenue, 'from', booked_on) order by stay_date) tests from pace_test_nights group by hotel_id) x), '{}'),
 'calendar', jsonb_build_object(
   '2027', jsonb_build_object('items', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'from', starts_on, 'to', ends_on,
       'kind', kind, 'note', note, 'check', unconfirmed::int) order by starts_on, id) from pace_events), '[]')),
   'tripleseat', jsonb_build_object('synced', coalesce((select synced_on::text from pace_sync where source = 'tripleseat'), ''),
     'items', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'from', starts_on, 'to', ends_on, 'kind', 'hotel',
       'note', details, 'url', url, 'check', unconfirmed::int) || case when gone then '{"gone":1}'::jsonb else '{}' end order by starts_on, id) from pace_tripleseat_events), '[]')),
   'groups', jsonb_build_object('synced', coalesce((select synced_on::text from pace_sync where source = 'groups'), ''),
     'parents', coalesce((select jsonb_object_agg(id, jsonb_build_array(booking_name, coalesce(actual, 0))) from pace_tripleseat_events where booking_name is not null), '{}'),
     'items', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', h.name || ': ' || g.name, 'hotel', g.hotel_id, 'from', g.arrives_on, 'to', g.departs_on,
       'kind', 'group', 'status', g.status, 'check', (g.status <> 'Definite')::int, 'agreed', g.agreed, 'blocked', g.blocked, 'forecast', g.forecast,
       'rooms', to_jsonb(g.rooms_by_night), 'note', g.note) || case when g.held is null then '{}'::jsonb else jsonb_build_object('held', g.held) end order by g.arrives_on, g.id)
       from pace_groups g join pace_hotels h on h.id = g.hotel_id), '[]'))
 ) || coalesce((select jsonb_object_agg('occ_' || hotel_id, jsonb_build_object('rooms', r)) from
       (select hotel_id, jsonb_object_agg(stay_date, rooms) r from pace_daily_rooms group by hotel_id) x), '{}')
) $$;

-- ---------------------------------------------------------------- save one document (all or nothing)
create or replace function pace_save(p_path text, p_doc jsonb) returns void language plpgsql set search_path = public as $$
declare c text := split_part(p_path, '/', 1); k text := split_part(p_path, '/', 2); h text; d date;
begin
  if c = 'snapshots' then
    h := p_doc->>'hotel'; d := (p_doc->>'date')::date;
    if k <> h || '_' || d then raise exception 'path does not match the report'; end if;
    delete from pace_snapshots where hotel_id = h and report_date = d;
    insert into pace_snapshots (hotel_id, report_date, has_blocks) values (h, d, coalesce((p_doc->>'blocks')::boolean, true));
    insert into pace_snapshot_days select h, d, e.key::date, (e.value->>0)::numeric::int, (e.value->>1)::numeric,
      coalesce((e.value->>2)::numeric::int, 0), coalesce((e.value->>3)::numeric, 0) from jsonb_each(p_doc->'days') e;
  elsif c = 'lastyear' then
    delete from pace_last_year where hotel_id = k;
    insert into pace_last_year select k, r->>0, (r->>1)::date, (r->>2)::date, (r->>3)::numeric::int, (r->>4)::numeric, (r->>5)::int = 1 from jsonb_array_elements(p_doc->'rows') r;
    insert into pace_last_year_through values (k, (p_doc->>'through')::date) on conflict (hotel_id) do update set through = excluded.through;
  elsif c = 'finals' then
    delete from pace_month_finals where hotel_id = k;
    insert into pace_month_finals select k, m.n, (m.v->>0)::numeric::int, (m.v->>1)::numeric from jsonb_array_elements(p_doc->'months') with ordinality m(v, n) where jsonb_typeof(m.v) = 'array';
  elsif c = 'settings' then
    delete from pace_test_nights where hotel_id = k;
    insert into pace_test_nights select k, (t->>'day')::date, (t->>'rn')::int, (t->>'rev')::numeric, (t->>'from')::date from jsonb_array_elements(p_doc->'tests') t;
  elsif p_path = 'calendar/2027' then
    delete from pace_events where true;
    insert into pace_events select e->>'id', e->>'name', (e->>'from')::date, (e->>'to')::date, coalesce(e->>'kind', 'event'), coalesce(e->>'note', ''), coalesce((e->>'check')::int, 0) = 1 from jsonb_array_elements(p_doc->'items') e;
  elsif p_path = 'calendar/tripleseat' then
    delete from pace_tripleseat_events where id not in (select e->>'id' from jsonb_array_elements(p_doc->'items') e);
    insert into pace_tripleseat_events (id, name, starts_on, ends_on, details, url, unconfirmed, gone)
      select e->>'id', e->>'name', (e->>'from')::date, (e->>'to')::date, coalesce(e->>'note', ''), coalesce(e->>'url', ''), coalesce((e->>'check')::int, 0) = 1, coalesce((e->>'gone')::int, 0) = 1 from jsonb_array_elements(p_doc->'items') e
      on conflict (id) do update set name = excluded.name, starts_on = excluded.starts_on, ends_on = excluded.ends_on, details = excluded.details, url = excluded.url, unconfirmed = excluded.unconfirmed, gone = excluded.gone;
    if coalesce(p_doc->>'synced', '') <> '' then
      insert into pace_sync values ('tripleseat', (p_doc->>'synced')::date) on conflict (source) do update set synced_on = excluded.synced_on; end if;
  elsif p_path = 'calendar/groups' then
    delete from pace_groups where true;
    insert into pace_groups select e->>'id', e->>'hotel', regexp_replace(e->>'name', '^(Art House|Hotel E): ', ''), (e->>'from')::date, (e->>'to')::date, e->>'status',
      (e->>'agreed')::int, (e->>'blocked')::int, (e->>'forecast')::int, (e->>'held')::int,
      case when jsonb_typeof(e->'rooms') = 'array' then array(select x::int from jsonb_array_elements_text(e->'rooms') x) end, coalesce(e->>'note', '') from jsonb_array_elements(p_doc->'items') e;
    update pace_tripleseat_events t set booking_name = p.value->>0, actual = nullif((p.value->>1)::numeric, 0) from jsonb_each(coalesce(p_doc->'parents', '{}')) p where p.key = t.id;
    if coalesce(p_doc->>'synced', '') <> '' then
      insert into pace_sync values ('groups', (p_doc->>'synced')::date) on conflict (source) do update set synced_on = excluded.synced_on; end if;
  elsif c = 'calendar' and k like 'occ\_%' then
    h := substr(k, 5);
    delete from pace_daily_rooms where hotel_id = h;
    insert into pace_daily_rooms select h, e.key::date, e.value::numeric::int from jsonb_each_text(p_doc->'rooms') e;
  else raise exception 'unknown path %', p_path; end if;
end $$;

create or replace function pace_remove(p_path text) returns void language plpgsql set search_path = public as $$
begin
  if p_path !~ '^snapshots/[a-z]+_\d{4}-\d\d-\d\d$' then raise exception 'only saved reports can be removed'; end if;
  delete from pace_snapshots where hotel_id || '_' || report_date = split_part(p_path, '/', 2);
end $$;

-- ---------------------------------------------------------------- access
-- Row level security is ON with no policies, and the public roles get nothing. Only the server key can read or write,
-- so revenue never reaches a browser that hasn't signed in. Leave this on even if other Room Care tables have it off.
do $$ declare t text; begin
  foreach t in array array['pace_hotels','pace_snapshots','pace_snapshot_days','pace_last_year','pace_last_year_through','pace_month_finals',
    'pace_test_nights','pace_daily_rooms','pace_events','pace_tripleseat_events','pace_groups','pace_sync'] loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on %I to service_role', t);
  end loop;
end $$;
revoke all on function pace_read(), pace_save(text, jsonb), pace_remove(text) from public, anon, authenticated;
grant execute on function pace_read(), pace_save(text, jsonb), pace_remove(text) to service_role;

commit;
