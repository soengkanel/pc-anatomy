// Teacher: reset one student's attempt (deletes it, so they can take it again).
import { NextResponse } from "next/server";
import { db, err, noDb } from "@/lib/api";
import { getTeacher } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** One attempt in full: the exam with its answer key, what the student chose, and who they are. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; attemptId: string }> }) {
  const teacher = await getTeacher();
  if (!teacher) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id, attemptId } = await params;
  if (!UUID.test(id) || !UUID.test(attemptId)) return err("Not found.", 404);
  const r = await db.query(
    `select a.id, a.attempt_no, a.answers, a.started_at, a.submitted_at, a.auto_submitted, a.score, a.max_score,
            e.id as exam_id, e.title, e.kind, e.questions, e.points_per_question, e.time_limit_minutes, e.instructions,
            st.student_id, st.first_name, st.last_name, st.class_section
       from exam_attempts a
       join exams e on e.id = a.exam_id
       join students st on st.id = a.student_id
      where a.id = $1 and a.exam_id = $2 and e.teacher_id = $3`,
    [attemptId, id, teacher.id],
  );
  return r.rows[0] ? NextResponse.json(r.rows[0]) : err("Not found.", 404);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string; attemptId: string }> }) {
  const teacher = await getTeacher();
  if (!teacher) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id, attemptId } = await params;
  if (!UUID.test(id) || !UUID.test(attemptId)) return err("Not found.", 404);
  const r = await db.query(
    `delete from exam_attempts a using exams e
      where a.id = $1 and a.exam_id = $2 and e.id = a.exam_id and e.teacher_id = $3`,
    [attemptId, id, teacher.id],
  );
  if (!r.rowCount) return err("Not found.", 404);
  return NextResponse.json({ ok: true });
}
