-- Exam management: quizzes and exams live apart from the lessons. A teacher
-- writes (or copies from the chapter question bank) a set of multiple-choice
-- questions, assigns it to classes, and controls when and how students take it.
-- Grading happens on the server; answer keys never leave it.

create table if not exists public.exams (
  id                  uuid primary key default gen_random_uuid(),
  teacher_id          uuid not null references public.teachers(id) on delete cascade,
  kind                text not null default 'quiz' check (kind in ('quiz', 'exam')),
  title               text not null,
  instructions        text not null default '',
  -- [{ "q": "...", "options": ["..",".."], "answer": 1 }]
  questions           jsonb not null default '[]'::jsonb,
  points_per_question integer not null default 2 check (points_per_question between 1 and 100),
  status              text not null default 'draft' check (status in ('draft', 'open', 'closed')),
  opens_at            timestamptz,
  closes_at           timestamptz,
  time_limit_minutes  integer check (time_limit_minutes between 1 and 600),
  max_attempts        integer not null default 1 check (max_attempts between 1 and 20),
  shuffle             boolean not null default true,
  -- 'immediate': students see their score as soon as they submit.
  -- 'manual': hidden until the teacher releases results.
  results_mode        text not null default 'manual' check (results_mode in ('immediate', 'manual')),
  results_released    boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists exams_teacher_idx on public.exams (teacher_id, created_at desc);

-- Who an exam is handed out to: a class code (T2-S1) or '*' for every student.
create table if not exists public.exam_classes (
  exam_id     uuid not null references public.exams(id) on delete cascade,
  class_code  text not null,
  primary key (exam_id, class_code)
);

create table if not exists public.exam_attempts (
  id              uuid primary key default gen_random_uuid(),
  exam_id         uuid not null references public.exams(id) on delete cascade,
  student_id      uuid not null references public.students(id) on delete cascade,
  attempt_no      integer not null default 1,
  -- Per-attempt presentation order: [{ "q": originalIndex, "o": [originalOptionIndex, ...] }]
  layout          jsonb not null,
  -- Answers by ORIGINAL question index: { "3": 1 } (original option index).
  answers         jsonb not null default '{}'::jsonb,
  started_at      timestamptz not null default now(),
  deadline_at     timestamptz,
  submitted_at    timestamptz,
  auto_submitted  boolean not null default false,
  score           integer,
  max_score       integer,
  unique (exam_id, student_id, attempt_no)
);
create index if not exists exam_attempts_exam_idx on public.exam_attempts (exam_id);
create index if not exists exam_attempts_student_idx on public.exam_attempts (student_id);

alter table public.exams         enable row level security;
alter table public.exam_classes  enable row level security;
alter table public.exam_attempts enable row level security;
