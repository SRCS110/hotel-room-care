-- Log of pace reports that arrive by email. Run once in Supabase > SQL Editor. Safe to run again.
begin;
create table if not exists pace_imports (
  email_id text primary key,                   -- Resend's id, so a repeated delivery isn't imported twice
  received_at timestamptz not null default now(),
  hotel_id text references pace_hotels,
  report_date date,
  status text not null check (status in ('saved', 'held')),
  note text not null default ''
);
create index if not exists pace_imports_received on pace_imports (received_at desc);
alter table pace_imports enable row level security;
revoke all on pace_imports from public, anon, authenticated;
grant select, insert, update, delete on pace_imports to service_role;
notify pgrst, 'reload schema';
commit;
