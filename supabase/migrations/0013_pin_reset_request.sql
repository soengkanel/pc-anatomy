-- A student who forgot their PIN asks for a reset; the teacher sees the request and sets a new PIN.
alter table public.students add column if not exists pin_reset_requested_at timestamptz;
