-- Run ONCE in Supabase > SQL Editor. Safe to re-run.
-- Daily log: one notepad per hotel per day (Front Desk + managers).
create table if not exists daily_notes (
  property_id text not null references properties(id),
  log_date    date not null,
  body        text not null default '',
  updated_by  bigint references staff(id),
  updated_at  timestamptz not null default now(),
  primary key (property_id, log_date)
);
alter table daily_notes disable row level security;
revoke all on daily_notes from anon, authenticated;
grant all on daily_notes to service_role;
