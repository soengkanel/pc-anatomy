-- A student's shareable digital ID card: an unguessable link token. NULL = sharing is off.
alter table public.students add column if not exists card_token text;
create unique index if not exists students_card_token_idx on public.students (card_token) where card_token is not null;
