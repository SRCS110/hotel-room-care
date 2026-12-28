-- Daily revenue by category and monthly budgets, for Pace > Budget. Totals only, no guests or payments.
-- Run once in Supabase > SQL Editor. Safe to run again.
begin;
create table if not exists pace_revenue_days (
  hotel_id text not null references pace_hotels,
  stay_date date not null,
  item text not null,                     -- Stayntouch charge group, like 'Parking'
  code text not null,                     -- Stayntouch charge code
  amount numeric(12,2) not null,
  primary key (hotel_id, stay_date, item, code)
);
create table if not exists pace_budget (
  hotel_id text not null references pace_hotels,
  item text not null,                     -- a charge group, or 'Room nights'
  month int not null check (month between 1 and 12),
  amount numeric(12,2) not null check (amount >= 0),
  primary key (hotel_id, item, month)
);
-- Each call replaces one day, or one hotel's whole budget, all or nothing.
create or replace function revenue_save(p_hotel text, p_date date, p_rows jsonb) returns void language plpgsql set search_path = public as $$
begin
  delete from pace_revenue_days where hotel_id = p_hotel and stay_date = p_date;
  insert into pace_revenue_days select p_hotel, p_date, r->>'item', r->>'code', (r->>'amount')::numeric from jsonb_array_elements(p_rows) r;
end $$;
create or replace function budget_save(p_hotel text, p_rows jsonb) returns void language plpgsql set search_path = public as $$
begin
  delete from pace_budget where hotel_id = p_hotel;
  insert into pace_budget select p_hotel, r->>'item', (r->>'month')::int, (r->>'amount')::numeric from jsonb_array_elements(p_rows) r;
end $$;
create or replace function budget_read(p_year int) returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object(
    'budget', coalesce((select jsonb_agg(jsonb_build_array(hotel_id, item, month, amount)) from pace_budget), '[]'),
    'earned', coalesce((select jsonb_agg(jsonb_build_array(hotel_id, item, m, amt)) from (select hotel_id, item, extract(month from stay_date)::int m, sum(amount) amt
      from pace_revenue_days where extract(year from stay_date) = p_year group by 1, 2, 3) x), '[]'),
    'days', coalesce((select jsonb_object_agg(hotel_id, d) from (select hotel_id, jsonb_agg(distinct stay_date) d
      from pace_revenue_days where extract(year from stay_date) = p_year group by 1) y), '{}'))
$$;
do $$ declare t text; begin foreach t in array array['pace_revenue_days', 'pace_budget'] loop
  execute format('alter table %I enable row level security', t);
  execute format('revoke all on %I from public, anon, authenticated', t);
  execute format('grant select, insert, update, delete on %I to service_role', t);
end loop; end $$;
revoke all on function revenue_save(text, date, jsonb), budget_save(text, jsonb), budget_read(int) from public, anon, authenticated;
grant execute on function revenue_save(text, date, jsonb), budget_save(text, jsonb), budget_read(int) to service_role;
notify pgrst, 'reload schema';
commit;
