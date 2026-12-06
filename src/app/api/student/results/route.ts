import { NextResponse } from "next/server";
import { db, err, noDb } from "@/lib/api";
import { studentContext } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!db) return noDb();
  const s = await studentContext();
  if (!s) return err("Please sign in.", 401);

  const [exams, homework] = await Promise.all([
    // Exam scores the teacher has let students see (immediate, or released).
    db.query(
      `select e.id, e.title, e.kind, max(a.score)::int as best, max(a.max_score)::int as max,
              count(*)::int as attempts, max(a.submitted_at) as last
         from exam_attempts a join exams e on e.id = a.exam_id
        where a.student_id = $1 and a.submitted_at is not null
          and (e.results_mode = 'immediate' or e.results_released)
        group by e.id order by last desc`,
      [s.sid],
    ),
    db.query(
      `select s.id, s.chapter_title as title, c.slug as course, s.submitted_at, s.status,
              case when s.status = 'released' then s.teacher_score end as teacher_score,
              case when s.status = 'released' then s.teacher_notes end as teacher_notes
         from submissions s join courses c on c.id = s.course_id
        where s.student_id = $1 and s.kind = 'homework' order by s.submitted_at desc limit 50`,
      [s.sid],
    ),
  ]);
  return NextResponse.json({ exams: exams.rows, homework: homework.rows });
}
