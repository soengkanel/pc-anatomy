// SERVER-ONLY exam engine: validation, per-attempt shuffling, grading, and the
// rules for who can take what and when. API routes call these; nothing here
// ever sends an answer key to a student.
import "server-only";
import type { PoolClient } from "pg";
import { db } from "@/lib/db";
import { normalizeClass } from "@/lib/classes";

export type ExamQuestion = { q: string; options: string[]; answer: number };
export type LayoutItem = { q: number; o: number[] };

export type ExamRow = {
  id: string;
  teacher_id: string;
  kind: "quiz" | "exam";
  title: string;
  instructions: string;
  questions: ExamQuestion[];
  points_per_question: number;
  status: "draft" | "open" | "closed";
  opens_at: string | null;
  closes_at: string | null;
  time_limit_minutes: number | null;
  max_attempts: number;
  shuffle: boolean;
  results_mode: "immediate" | "manual";
  review_mode: "none" | "marked" | "answers";
  results_released: boolean;
  created_at: string;
  updated_at: string;
};

export type AttemptRow = {
  id: string;
  exam_id: string;
  student_id: string;
  attempt_no: number;
  layout: LayoutItem[];
  answers: Record<string, number>;
  started_at: string;
  deadline_at: string | null;
  submitted_at: string | null;
  auto_submitted: boolean;
  score: number | null;
  max_score: number | null;
};

/** Saves and submits are still accepted this long after the deadline (clock drift, slow networks). */
export const GRACE_MS = 30_000;

export const MAX_QUESTIONS = 200;
export const ALL_CLASSES = "*";

/** Clean up teacher-supplied questions. Returns an error message for the first bad one. */
export function cleanQuestions(raw: unknown): ExamQuestion[] | string {
  if (!Array.isArray(raw)) return "Questions must be a list.";
  if (raw.length > MAX_QUESTIONS) return `At most ${MAX_QUESTIONS} questions.`;
  const out: ExamQuestion[] = [];
  for (let i = 0; i < raw.length; i++) {
    const x = raw[i] as Record<string, unknown>;
    const n = i + 1;
    const q = typeof x?.q === "string" ? x.q.trim() : "";
    if (!q) return `Question ${n} has no text.`;
    if (q.length > 2000) return `Question ${n} is too long.`;
    if (!Array.isArray(x.options)) return `Question ${n} has no options.`;
    const options = x.options.map((o) => (typeof o === "string" ? o.trim() : ""));
    if (options.length < 2 || options.length > 6) return `Question ${n} needs 2 to 6 options.`;
    if (options.some((o) => !o || o.length > 500)) return `Question ${n} has an empty or too-long option.`;
    const answer = x.answer;
    if (typeof answer !== "number" || !Number.isInteger(answer) || answer < 0 || answer >= options.length) {
      return `Question ${n} needs a correct answer.`;
    }
    out.push({ q, options, answer });
  }
  return out;
}

/** Class codes to hand an exam out to: valid T#-S# codes, or '*' for everyone. */
export function cleanClasses(raw: unknown): string[] | string {
  if (!Array.isArray(raw)) return "Classes must be a list.";
  const set = new Set<string>();
  for (const c of raw) {
    if (c === ALL_CLASSES) {
      set.add(ALL_CLASSES);
      continue;
    }
    const n = typeof c === "string" ? normalizeClass(c) : null;
    if (!n) return `"${String(c)}" is not a class code like T2-S1.`;
    set.add(n);
  }
  return set.has(ALL_CLASSES) ? [ALL_CLASSES] : [...set].sort();
}

function shuffled(n: number, on: boolean): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  if (!on) return a;
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A fresh presentation order for one attempt (questions and options shuffled when the exam says so). */
export function makeLayout(e: Pick<ExamRow, "questions" | "shuffle">): LayoutItem[] {
  return shuffled(e.questions.length, e.shuffle).map((q) => ({
    q,
    o: shuffled(e.questions[q].options.length, e.shuffle),
  }));
}

export function grade(e: Pick<ExamRow, "questions" | "points_per_question">, answers: Record<string, number>) {
  let correct = 0;
  e.questions.forEach((q, i) => {
    if (answers[String(i)] === q.answer) correct++;
  });
  return {
    correct,
    score: correct * e.points_per_question,
    maxScore: e.questions.length * e.points_per_question,
  };
}

/** Deadline for an attempt started now: the time limit or the closing time, whichever comes first. */
export function deadlineFor(e: Pick<ExamRow, "time_limit_minutes" | "closes_at">, start = Date.now()): Date | null {
  const limits: number[] = [];
  if (e.time_limit_minutes) limits.push(start + e.time_limit_minutes * 60_000);
  if (e.closes_at) limits.push(new Date(e.closes_at).getTime());
  return limits.length ? new Date(Math.min(...limits)) : null;
}

/** Why a student can't start right now, or null if they can. */
export function startBlocker(e: ExamRow, used: number, now = Date.now()): string | null {
  if (e.status === "draft") return "This isn't available.";
  if (e.status === "closed") return "Your teacher has closed this.";
  if (e.opens_at && new Date(e.opens_at).getTime() > now) return "It hasn't opened yet.";
  if (e.closes_at && new Date(e.closes_at).getTime() <= now) return "The closing time has passed.";
  if (e.questions.length === 0) return "It has no questions yet.";
  if (used >= e.max_attempts) return e.max_attempts === 1 ? "You've already taken it." : "You've used all your attempts.";
  return null;
}

export const resultsVisible = (e: Pick<ExamRow, "results_mode" | "results_released">) =>
  e.results_mode === "immediate" || e.results_released;

/**
 * May the student open their own submitted paper? Yes whenever review is on: until scores are
 * released they see only what they answered (no marks, no score).
 */
export const reviewAllowed = (e: Pick<ExamRow, "review_mode">) => e.review_mode !== "none";

/**
 * May the paper also show the correct answers? Only once the exam is closed (or its closing time
 * has passed): classes sit the same exam on different days, so the key must not leak earlier.
 */
export const keyRevealed = (
  e: Pick<ExamRow, "results_mode" | "results_released" | "review_mode" | "status" | "closes_at">,
  now = Date.now(),
) =>
  e.review_mode === "answers" &&
  resultsVisible(e) &&
  (e.status === "closed" || (!!e.closes_at && new Date(e.closes_at).getTime() <= now));

/**
 * Submit every unfinished attempt that is past its deadline (plus grace), whose
 * exam closed, or whose closing time passed. Grades the answers saved so far.
 * Pass an exam id to limit the sweep. Safe to call on every read.
 */
export async function finalizeDue(examId?: string, client?: PoolClient): Promise<void> {
  const q = client ?? db;
  if (!q) return;
  const { rows } = await q.query<AttemptRow & { questions: ExamQuestion[]; points_per_question: number }>(
    `select a.*, e.questions, e.points_per_question
       from exam_attempts a join exams e on e.id = a.exam_id
      where a.submitted_at is null
        and ($1::uuid is null or a.exam_id = $1)
        and (e.status = 'closed'
             or (a.deadline_at is not null and a.deadline_at < now() - interval '${GRACE_MS / 1000} seconds')
             or (e.closes_at is not null and e.closes_at < now() - interval '${GRACE_MS / 1000} seconds'))`,
    [examId ?? null],
  );
  for (const a of rows) {
    const g = grade(a, a.answers ?? {});
    await q.query(
      `update exam_attempts set submitted_at = coalesce(least(deadline_at, now()), now()), auto_submitted = true,
              score = $2, max_score = $3
        where id = $1 and submitted_at is null`,
      [a.id, g.score, g.maxScore],
    );
  }
}

/** Is this exam handed out to the student's class? */
export async function assignedTo(examId: string, classSection: string): Promise<boolean> {
  if (!db) return false;
  const r = await db.query(
    "select 1 from exam_classes where exam_id = $1 and (class_code = $2 or class_code = $3)",
    [examId, ALL_CLASSES, classSection],
  );
  return (r.rowCount ?? 0) > 0;
}

export function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
