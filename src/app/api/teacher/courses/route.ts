import { NextResponse } from "next/server";
import { db, err, noDb } from "@/lib/api";
import { getTeacher } from "@/lib/auth";
import { QUESTION_BANK } from "@/lib/question-bank";
import { COURSES, courseOfKey } from "@/lib/courses";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The signed-in teacher's own courses, with live stats. */
export async function GET() {
  const teacher = await getTeacher();
  if (!teacher) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();

  const owned = await db.query<{ slug: string; shared: boolean }>(
    "select slug, shared from courses where teacher_id = $1",
    [teacher.id],
  );
  const mine = new Map(owned.rows.map((r) => [r.slug, r.shared]));

  const content = new Map<string, { chapters: number; questions: number }>();
  for (const ch of QUESTION_BANK) {
    const slug = courseOfKey(ch.key);
    const c = content.get(slug) ?? { chapters: 0, questions: 0 };
    c.chapters++;
    c.questions += ch.questions.length;
    content.set(slug, c);
  }

  // Course is derived from the chapter key (same rule as the lesson pages).
  const [stats, totals, examStudents] = await Promise.all([
    db.query<{ chapter_key: string; student_id: string; kind: string; status: string }>(
      `select s.chapter_key, s.student_id, s.kind, s.status
         from submissions s join courses c on c.id = s.course_id
         join students st on st.id = s.student_id and st.dropped_at is null
        where c.teacher_id = $1`,
      [teacher.id],
    ),
    db.query<{ n: number }>("select count(*)::int n from students where dropped_at is null"),
    // Quizzes and exams live in the exams area now, so anyone who has taken one of mine counts as active too.
    db.query<{ student_id: string }>(
      `select distinct a.student_id from exam_attempts a
         join exams e on e.id = a.exam_id
         join students st on st.id = a.student_id and st.dropped_at is null
        where e.teacher_id = $1`,
      [teacher.id],
    ),
  ]);
  const agg = new Map<string, { students: Set<string>; quizzes: number; homework: number; toGrade: number }>();
  for (const r of stats.rows) {
    const slug = courseOfKey(r.chapter_key);
    const a = agg.get(slug) ?? { students: new Set(), quizzes: 0, homework: 0, toGrade: 0 };
    a.students.add(r.student_id);
    if (r.kind === "quiz") a.quizzes++;
    else {
      a.homework++;
      if (r.status === "submitted") a.toGrade++;
    }
    agg.set(slug, a);
  }

  return NextResponse.json({
    teacher: { username: teacher.username, displayName: teacher.displayName },
    totalStudents: totals.rows[0].n,
    courses: COURSES.filter((c) => mine.has(c.slug)).map((c) => ({
      ...c,
      shared: mine.get(c.slug) === true,
      chapters: content.get(c.slug)?.chapters ?? 0,
      questions: content.get(c.slug)?.questions ?? 0,
      activeStudents: new Set([...(agg.get(c.slug)?.students ?? []), ...examStudents.rows.map((r) => r.student_id)]).size,
      quizSubmissions: agg.get(c.slug)?.quizzes ?? 0,
      homework: agg.get(c.slug)?.homework ?? 0,
      toGrade: agg.get(c.slug)?.toGrade ?? 0,
    })),
  });
}
