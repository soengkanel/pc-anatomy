-- What a student may look at once their score is visible:
--   none    → the score only
--   marked  → their own paper, each answer marked right/wrong (the answer key stays hidden)
--   answers → their own paper with the correct answers too (only after the exam is closed)
alter table public.exams add column if not exists review_mode text not null default 'marked'
  check (review_mode in ('none', 'marked', 'answers'));
