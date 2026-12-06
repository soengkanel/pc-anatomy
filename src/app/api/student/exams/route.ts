// Student: the quizzes and exams handed out to my class, with my status on each.
import { NextResponse } from "next/server";
import { db, err, noDb } from "@/lib/api";
import { studentContext } from "@/lib/auth";
import { ALL_CLASSES, finalizeDue, resultsVisible, startBlocker, type ExamRow } from "@/lib/exams";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = await studentContext();
  if (!s) return err("Please sign in.", 401);
  if (!db) return noDb();
  await finalizeDue();
  const me = await db.query<{ class_section: string }>("select class_section from students where id = $1", [s.sid]);
  const cls = me.rows[0]?.class_section ?? "";

  const exams = await db.query<ExamRow>(
    `select e.* from exams e
      where e.status <> 'draft'
        and (exists (select 1 from exam_classes c where c.exam_id = e.id and (c.class_code = $2 or c.class_code = $3))
             or exists (select 1 from exam_attempts a where a.exam_id = e.id and a.student_id = $1))
      order by coalesce(e.opens_at, e.created_at) desc`,
    [s.sid, ALL_CLASSES, cls],
  );
  const attempts = await db.query<{ exam_id: string; submitted_at: string | null; score: number | null; max_score: number | null }>(
    "select exam_id, submitted_at, score, max_score from exam_attempts where student_id = $1",
    [s.sid],
  );

  const now = Date.now();
  const list = exams.rows.map((e) => {
    const mine = attempts.rows.filter((a) => a.exam_id === e.id);
    const done = mine.filter((a) => a.submitted_at);
    const show = resultsVisible(e);
    const best = show && done.length ? Math.max(...done.map((a) => a.score ?? 0)) : null;
    return {
      id: e.id,
      kind: e.kind,
      title: e.title,
      status: e.status,
      opensAt: e.opens_at,
      closesAt: e.closes_at,
      timeLimitMinutes: e.time_limit_minutes,
      maxAttempts: e.max_attempts,
      questionCount: e.questions.length,
      used: mine.length,
      inProgress: mine.some((a) => !a.submitted_at),
      submitted: done.length,
      best,
      maxScore: e.questions.length * e.points_per_question,
      resultsPending: done.length > 0 && !show,
      blocker: mine.some((a) => !a.submitted_at) ? null : startBlocker(e, mine.length, now),
    };
  });
  return NextResponse.json({ exams: list });
}
