-- Student profile photo: a small (about 320x320) JPEG the student uploads themselves.
alter table public.students add column if not exists photo bytea;
alter table public.students add column if not exists photo_updated_at timestamptz;
