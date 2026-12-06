// Teacher: CSV of an exam's results (every assigned student, taken or not).
import { db, err, noDb } from "@/lib/api";
import { getTeacher } from "@/lib/auth";
import { ALL_CLASSES, csvCell, finalizeDue } from "@/lib/exams";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const teacher = await getTeacher();
  if (!teacher) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id } = await params;
  if (!UUID.test(id)) return err("Exam not found.", 404);
  const e = await db.query<{ title: string }>("select title from exams where id = $1 and teacher_id = $2", [id, teacher.id]);
  if (!e.rows[0]) return err("Exam not found.", 404);
  await finalizeDue(id);

  // Best submitted attempt per student, plus everyone assigned who never submitted.
  const { rows } = await db.query(
    `with assigned as (
       select st.* from students st
        where exists (select 1 from exam_classes c where c.exam_id = $1 and (c.class_code = $2 or c.class_code = st.class_section))
           or exists (select 1 from exam_attempts a where a.exam_id = $1 and a.student_id = st.id)),
     best as (
       select distinct on (student_id) student_id, score, max_score, submitted_at, auto_submitted
         from exam_attempts where exam_id = $1 and submitted_at is not null
        order by student_id, score desc, submitted_at)
     select s.student_id, s.first_name, s.last_name, s.class_section,
            b.score, b.max_score, b.submitted_at, b.auto_submitted,
            (select count(*) from exam_attempts a where a.exam_id = $1 and a.student_id = s.id)::int as attempts
       from assigned s left join best b on b.student_id = s.id
      order by s.class_section, s.last_name, s.first_name`,
    [id, ALL_CLASSES],
  );
  const head = ["student_id", "first_name", "last_name", "class", "score", "max_score", "percent", "attempts", "submitted_at", "auto_submitted"];
  const lines = [head.join(",")].concat(
    rows.map((r) =>
      [
        r.student_id, r.first_name, r.last_name, r.class_section,
        r.score ?? "", r.max_score ?? "",
        r.max_score ? Math.round((100 * r.score) / r.max_score) : "",
        r.attempts, r.submitted_at ? new Date(r.submitted_at).toISOString() : "", r.submitted_at ? (r.auto_submitted ? "yes" : "no") : "",
      ].map(csvCell).join(","),
    ),
  );
  const name = e.rows[0].title.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 60) || "exam";
  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}-results.csv"`,
    },
  });
}
