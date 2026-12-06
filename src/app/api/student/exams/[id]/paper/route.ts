// Student: open one of my own submitted papers (?attempt=N), marked.
// Only when the teacher lets students see results AND review (exam setting), and only my own
// attempts. The answer key is included ONLY when keyRevealed() says so; otherwise the paper is
// marked right/wrong server-side and the key never leaves the server.
import { NextResponse } from "next/server";
import { db, err, noDb } from "@/lib/api";
import { studentContext } from "@/lib/auth";
import { finalizeDue, keyRevealed, resultsVisible, reviewAllowed, type AttemptRow, type ExamRow } from "@/lib/exams";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await studentContext();
  if (!s) return err("Please sign in.", 401);
  if (!db) return noDb();
  const { id } = await params;
  const no = Number(new URL(req.url).searchParams.get("attempt"));
  if (!UUID.test(id) || !Number.isInteger(no) || no < 1) return err("Not found.", 404);
  await finalizeDue(id);

  const e = await db.query<ExamRow>("select * from exams where id = $1 and status <> 'draft'", [id]);
  const exam = e.rows[0];
  if (!exam) return err("Not found.", 404);
  const a = await db.query<AttemptRow>(
    "select * from exam_attempts where exam_id = $1 and student_id = $2 and attempt_no = $3 and submitted_at is not null",
    [id, s.sid, no],
  );
  const attempt = a.rows[0];
  if (!attempt) return err("Not found.", 404);
  if (!reviewAllowed(exam)) return err("Your teacher hasn't opened papers for review.", 403);

  const me = await db.query<{ student_id: string; first_name: string; last_name: string; class_section: string }>(
    "select student_id, first_name, last_name, class_section from students where id = $1",
    [s.sid],
  );
  const st = me.rows[0];
  const marked = resultsVisible(exam);
  const reveal = marked && keyRevealed(exam);
  const answers = attempt.answers ?? {};
  // Until scores are released, nothing about right/wrong leaves the server.
  const correct: Record<string, boolean> = {};
  if (marked) {
    exam.questions.forEach((q, i) => {
      correct[String(i)] = answers[String(i)] === q.answer;
    });
  }

  return NextResponse.json({
    title: exam.title,
    kind: exam.kind,
    points: exam.points_per_question,
    timeLimit: exam.time_limit_minutes,
    instructions: exam.instructions,
    questions: exam.questions.map((q) => ({ q: q.q, options: q.options, answer: reveal ? q.answer : -1 })),
    revealKey: reveal,
    unmarked: !marked,
    correct,
    student: { id: st?.student_id ?? "", name: `${st?.first_name ?? ""} ${st?.last_name ?? ""}`.trim(), className: st?.class_section ?? "" },
    attempt: {
      attemptNo: attempt.attempt_no,
      answers,
      startedAt: attempt.started_at,
      submittedAt: attempt.submitted_at,
      auto: attempt.auto_submitted,
      score: marked ? attempt.score : null,
      maxScore: marked ? attempt.max_score : null,
    },
  });
}
