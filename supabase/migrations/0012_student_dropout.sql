-- A student who has dropped out: can't sign in, hidden from rosters, history kept. Reversible.
alter table public.students add column if not exists dropped_at timestamptz;
