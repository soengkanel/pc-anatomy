// Student: take one quiz/exam.
//   GET  → the exam, my attempts, and (if one is running) its questions in my order.
//   POST { action: "start" }                    → start an attempt (or resume the running one)
//   POST { action: "save",   answers: [...] }   → autosave; answers[i] = chosen option for displayed question i (or null)
//   POST { action: "submit", answers: [...] }   → save and hand in
// Questions go out without answer keys; grading happens here. The server keeps
// the deadline: late saves are refused and overdue attempts are handed in for the student.
import { NextResponse } from "next/server";
import { db, err, noDb, readJson } from "@/lib/api";
import { studentContext, writableStudent } from "@/lib/auth";
import {
  GRACE_MS,
  assignedTo,
  reviewAllowed,
  deadlineFor,
  finalizeDue,
  grade,
  makeLayout,
  resultsVisible,
  startBlocker,
  type AttemptRow,
  type ExamRow,
} from "@/lib/exams";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type P = { params: Promise<{ id: string }> };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function load(id: string, sid: string) {
  if (!db || !UUID.test(id)) return null;
  await finalizeDue(id);
  const e = await db.query<ExamRow>("select * from exams where id = $1 and status <> 'draft'", [id]);
  const exam = e.rows[0];
  if (!exam) return null;
  const me = await db.query<{ class_section: string }>("select class_section from students where id = $1", [sid]);
  const attempts = await db.query<AttemptRow>(
    "select * from exam_attempts where exam_id = $1 and student_id = $2 order by attempt_no",
    [id, sid],
  );
  // Visible if it's handed out to my class, or I've already taken it.
  if (!attempts.rows.length && !(await assignedTo(id, me.rows[0]?.class_section ?? ""))) return null;
  return { exam, attempts: attempts.rows };
}

function view(exam: ExamRow, attempts: AttemptRow[]) {
  const show = resultsVisible(exam);
  const active = attempts.find((a) => !a.submitted_at) ?? null;
  return {
    exam: {
      id: exam.id,
      kind: exam.kind,
      title: exam.title,
      instructions: exam.instructions,
      status: exam.status,
      opensAt: exam.opens_at,
      closesAt: exam.closes_at,
      timeLimitMinutes: exam.time_limit_minutes,
      maxAttempts: exam.max_attempts,
      questionCount: exam.questions.length,
      pointsPerQuestion: exam.points_per_question,
      maxScore: exam.questions.length * exam.points_per_question,
    },
    attempts: attempts
      .filter((a) => a.submitted_at)
      .map((a) => ({
        attemptNo: a.attempt_no,
        submittedAt: a.submitted_at,
        autoSubmitted: a.auto_submitted,
        reviewable: reviewAllowed(exam),
        score: show ? a.score : null,
        maxScore: show ? a.max_score : null,
      })),
    resultsPending: !show && attempts.some((a) => a.submitted_at),
    blocker: active ? null : startBlocker(exam, attempts.length),
    serverNow: new Date().toISOString(),
    active: active && {
      attemptNo: active.attempt_no,
      startedAt: active.started_at,
      deadlineAt: active.deadline_at,
      questions: active.layout.map((l) => ({
        q: exam.questions[l.q].q,
        options: l.o.map((o) => exam.questions[l.q].options[o]),
      })),
      answers: active.layout.map((l) => {
        const orig = active.answers?.[String(l.q)];
        const shown = orig === undefined ? -1 : l.o.indexOf(orig);
        return shown >= 0 ? shown : null;
      }),
    },
  };
}

export async function GET(_req: Request, { params }: P) {
  const s = await studentContext();
  if (!s) return err("Please sign in.", 401);
  if (!db) return noDb();
  const { id } = await params;
  const got = await load(id, s.sid);
  if (!got) return err("Not found.", 404);
  return NextResponse.json(view(got.exam, got.attempts));
}

/** Displayed answers → { originalQuestionIndex: originalOptionIndex }. */
function toOriginal(a: AttemptRow, raw: unknown): Record<string, number> | null {
  if (!Array.isArray(raw) || raw.length > a.layout.length) return null;
  const out: Record<string, number> = {};
  for (let i = 0; i < raw.length; i++) {
    const v = raw[i];
    if (v === null || v === undefined) continue;
    if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v >= a.layout[i].o.length) return null;
    out[String(a.layout[i].q)] = a.layout[i].o[v];
  }
  return out;
}

export async function POST(req: Request, { params }: P) {
  const w = await writableStudent();
  if ("error" in w) return err(w.error, w.status);
  if (!db) return noDb();
  const { id } = await params;
  const b = (await readJson(req)) ?? {};
  const got = await load(id, w.sid);
  if (!got) return err("Not found.", 404);
  const { exam } = got;
  let attempts = got.attempts;
  const active = attempts.find((a) => !a.submitted_at);

  if (b.action === "start") {
    if (!active) {
      const why = startBlocker(exam, attempts.length);
      if (why) return err(why, 403);
      const next = Math.max(0, ...attempts.map((a) => a.attempt_no)) + 1;
      await db.query(
        `insert into exam_attempts (exam_id, student_id, attempt_no, layout, deadline_at)
         values ($1, $2, $3, $4, $5) on conflict do nothing`,
        [id, w.sid, next, JSON.stringify(makeLayout(exam)), deadlineFor(exam)?.toISOString() ?? null],
      );
      attempts = (await load(id, w.sid))?.attempts ?? attempts;
    }
    return NextResponse.json(view(exam, attempts));
  }

  if (b.action !== "save" && b.action !== "submit") return err("Unknown action.");
  if (!active) return err("Nothing in progress — it may already have been handed in.", 409);
  if (active.deadline_at && new Date(active.deadline_at).getTime() + GRACE_MS < Date.now()) {
    await finalizeDue(id);
    return err("Time is up. Your saved answers were handed in.", 409);
  }
  const answers = toOriginal(active, b.answers);
  if (!answers) return err("Invalid answers.");

  if (b.action === "save") {
    await db.query("update exam_attempts set answers = $2 where id = $1 and submitted_at is null", [
      active.id,
      JSON.stringify(answers),
    ]);
    return NextResponse.json({ ok: true, savedAt: new Date().toISOString() });
  }

  const g = grade(exam, answers);
  await db.query(
    `update exam_attempts set answers = $2, submitted_at = now(), score = $3, max_score = $4
      where id = $1 and submitted_at is null`,
    [active.id, JSON.stringify(answers), g.score, g.maxScore],
  );
  const after = await load(id, w.sid);
  return NextResponse.json(view(exam, after?.attempts ?? attempts));
}
