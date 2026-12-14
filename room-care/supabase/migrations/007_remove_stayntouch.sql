-- Run ONCE in Supabase > SQL Editor. Safe to re-run.
-- Removes the retired Stayntouch webhook inbox and everything stored in it. This cannot be undone.
drop table if exists stayntouch_events cascade;
