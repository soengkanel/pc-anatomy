// SERVER-ONLY: one exam's results (best attempt per student + everyone assigned who hasn't
// taken it). Feeds the CSV, Excel and PDF exports so they always agree.
import "server-only";
import { db } from "@/lib/db";
import { ALL_CLASSES, finalizeDue } from "@/lib/exams";

export type ResultRow = {
  student_id: string;
  first_name: string;
  last_name: string;
  class_section: string;
  score: number | null;
  max_score: number | null;
  percent: number | null;
  attempts: number;
  submitted_at: string | null;
  auto_submitted: boolean;
};

export type Results = {
  exam: { id: string; title: string; kind: "quiz" | "exam"; questionCount: number; maxScore: number; timeLimit: number | null };
  classFilter: string | null;
  rows: ResultRow[];
  stats: { assigned: number; submitted: number; notTaken: number; average: number | null; highest: number | null; lowest: number | null };
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function loadResults(examId: string, teacherId: string, classFilter?: string | null): Promise<Results | null> {
  if (!db || !UUID.test(examId)) return null;
  const e = await db.query<{ id: string; title: string; kind: "quiz" | "exam"; questions: unknown[]; points_per_question: number; time_limit_minutes: number | null }>(
    "select id, title, kind, questions, points_per_question, time_limit_minutes from exams where id = $1 and teacher_id = $2",
    [examId, teacherId],
  );
  const ex = e.rows[0];
  if (!ex) return null;
  await finalizeDue(examId);

  const cls = classFilter?.trim() || null;
  const { rows } = await db.query(
    `with assigned as (
       select st.* from students st
        where st.dropped_at is null
          and (exists (select 1 from exam_classes c where c.exam_id = $1 and (c.class_code = $2 or c.class_code = st.class_section))
               or exists (select 1 from exam_attempts a where a.exam_id = $1 and a.student_id = st.id))),
     best as (
       select distinct on (student_id) student_id, score, max_score, submitted_at, auto_submitted
         from exam_attempts where exam_id = $1 and submitted_at is not null
        order by student_id, score desc, submitted_at)
     select s.student_id, s.first_name, s.last_name, s.class_section,
            b.score, b.max_score, b.submitted_at, b.auto_submitted,
            (select count(*) from exam_attempts a where a.exam_id = $1 and a.student_id = s.id)::int as attempts
       from assigned s left join best b on b.student_id = s.id
      where ($3::text is null or s.class_section = $3)
      order by s.class_section, s.last_name, s.first_name`,
    [examId, ALL_CLASSES, cls],
  );
  const out: ResultRow[] = rows.map((r) => ({
    ...r,
    percent: r.max_score ? Math.round((1000 * r.score) / r.max_score) / 10 : null,
    submitted_at: r.submitted_at ? new Date(r.submitted_at).toISOString() : null,
  }));
  const scored = out.filter((r) => r.score !== null).map((r) => r.score as number);
  const maxScore = ex.questions.length * ex.points_per_question;
  return {
    exam: { id: ex.id, title: ex.title, kind: ex.kind, questionCount: ex.questions.length, maxScore, timeLimit: ex.time_limit_minutes },
    classFilter: cls,
    rows: out,
    stats: {
      assigned: out.length,
      submitted: scored.length,
      notTaken: out.length - scored.length,
      average: scored.length ? Math.round((10 * scored.reduce((a, b) => a + b, 0)) / scored.length) / 10 : null,
      highest: scored.length ? Math.max(...scored) : null,
      lowest: scored.length ? Math.min(...scored) : null,
    },
  };
}
