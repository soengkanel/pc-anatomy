// Teacher: every attempt on the teacher's quizzes and exams, newest first.
import { NextResponse } from "next/server";
import { db, err, noDb } from "@/lib/api";
import { getTeacher } from "@/lib/auth";
import { ALL_CLASSES, finalizeDue } from "@/lib/exams";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const teacher = await getTeacher();
  if (!teacher) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  await finalizeDue();
  const u = new URL(req.url).searchParams;
  const where = ["e.teacher_id = $1"];
  const args: unknown[] = [teacher.id];
  const add = (sql: string, v: unknown) => {
    args.push(v);
    where.push(sql.replace("?", `$${args.length}`));
  };
  const exam = u.get("exam");
  if (exam && /^[0-9a-f-]{36}$/i.test(exam)) add("a.exam_id = ?", exam);
  const cls = u.get("class");
  if (cls) add("st.class_section = ?", cls);
  const status = u.get("status");
  if (status === "submitted") where.push("a.submitted_at is not null");
  if (status === "progress") where.push("a.submitted_at is null");
  const q = u.get("q")?.trim();
  if (q) {
    args.push(`%${q}%`);
    const n = `$${args.length}`;
    where.push(`(st.student_id ilike ${n} or st.first_name ilike ${n} or st.last_name ilike ${n} or e.title ilike ${n})`);
  }
  const { rows } = await db.query(
    `select a.id, a.exam_id, a.attempt_no, a.started_at, a.submitted_at, a.auto_submitted, a.score, a.max_score,
            e.title, e.kind, st.student_id, st.first_name, st.last_name, st.class_section
       from exam_attempts a
       join exams e on e.id = a.exam_id
       join students st on st.id = a.student_id
      where ${where.join(" and ")}
      order by coalesce(a.submitted_at, a.started_at) desc
      limit 500`,
    args,
  );
  // Counters: one row per (student, quiz/exam) the exam is handed out to, under the same
  // exam / class / search filters (the status filter is ignored so the cards show the full breakdown).
  const cArgs: unknown[] = [teacher.id, ALL_CLASSES];
  const cWhere = ["e.teacher_id = $1", "e.status <> 'draft'", "st.dropped_at is null"];
  if (exam && /^[0-9a-f-]{36}$/i.test(exam)) { cArgs.push(exam); cWhere.push(`e.id = $${cArgs.length}`); }
  if (cls) { cArgs.push(cls); cWhere.push(`st.class_section = $${cArgs.length}`); }
  if (q) {
    cArgs.push(`%${q}%`);
    const n = `$${cArgs.length}`;
    cWhere.push(`(st.student_id ilike ${n} or st.first_name ilike ${n} or st.last_name ilike ${n} or e.title ilike ${n})`);
  }
  const counts = await db.query<{ total: number; submitted: number; in_progress: number }>(
    `with pairs as (
       select e.id as exam_id, st.id as sid
         from exams e cross join students st
        where ${cWhere.join(" and ")}
          and (exists (select 1 from exam_classes c where c.exam_id = e.id and (c.class_code = $2 or c.class_code = st.class_section))
               or exists (select 1 from exam_attempts a where a.exam_id = e.id and a.student_id = st.id))),
     state as (
       select p.exam_id, p.sid,
              exists (select 1 from exam_attempts a where a.exam_id = p.exam_id and a.student_id = p.sid and a.submitted_at is not null) as done,
              exists (select 1 from exam_attempts a where a.exam_id = p.exam_id and a.student_id = p.sid and a.submitted_at is null) as running
         from pairs p)
     select count(*)::int as total,
            count(*) filter (where done)::int as submitted,
            count(*) filter (where not done and running)::int as in_progress
       from state`,
    cArgs,
  );
  const c = counts.rows[0] ?? { total: 0, submitted: 0, in_progress: 0 };
  const [exams, classes] = await Promise.all([
    db.query("select id, title from exams where teacher_id = $1 and exists (select 1 from exam_attempts a where a.exam_id = exams.id) order by title", [teacher.id]),
    db.query<{ class_section: string }>("select distinct class_section from students order by 1"),
  ]);
  return NextResponse.json({
    counts: { total: c.total, submitted: c.submitted, inProgress: c.in_progress, notTaken: c.total - c.submitted - c.in_progress },
    attempts: rows, exams: exams.rows, classes: classes.rows.map((r) => r.class_section) });
}
