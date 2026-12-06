// Teacher: list own exams, create a new one (blank or a copy).
import { NextResponse } from "next/server";
import { db, err, noDb, readJson, str } from "@/lib/api";
import { getTeacher } from "@/lib/auth";
import { finalizeDue } from "@/lib/exams";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const teacher = await getTeacher();
  if (!teacher) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  await finalizeDue();
  const { rows } = await db.query(
    `select e.id, e.kind, e.title, e.status, e.opens_at, e.closes_at, e.time_limit_minutes,
            e.results_mode, e.results_released, e.updated_at,
            jsonb_array_length(e.questions)::int as question_count,
            e.points_per_question * jsonb_array_length(e.questions) as max_score,
            coalesce((select array_agg(class_code order by class_code) from exam_classes where exam_id = e.id), '{}') as classes,
            (select count(*) from exam_attempts a where a.exam_id = e.id and a.submitted_at is not null)::int as submitted,
            (select count(*) from exam_attempts a where a.exam_id = e.id and a.submitted_at is null)::int as in_progress,
            (select round(avg(score)::numeric, 1) from exam_attempts a where a.exam_id = e.id and a.submitted_at is not null) as avg_score
       from exams e where e.teacher_id = $1
      order by e.updated_at desc`,
    [teacher.id],
  );
  return NextResponse.json({ exams: rows });
}

export async function POST(req: Request) {
  const teacher = await getTeacher();
  if (!teacher) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const b = (await readJson(req)) ?? {};

  if (typeof b.duplicateOf === "string") {
    const r = await db.query<{ id: string }>(
      `insert into exams (teacher_id, kind, title, instructions, questions, points_per_question,
                          time_limit_minutes, max_attempts, shuffle, results_mode)
       select teacher_id, kind, left(title || ' (copy)', 200), instructions, questions, points_per_question,
              time_limit_minutes, max_attempts, shuffle, results_mode
         from exams where id = $1 and teacher_id = $2
       returning id`,
      [b.duplicateOf, teacher.id],
    ).catch(() => null);
    if (!r?.rows[0]) return err("Exam not found.", 404);
    return NextResponse.json({ id: r.rows[0].id });
  }

  const title = str(b.title, 200);
  if (!title) return err("Give it a title.");
  const kind = b.kind === "exam" ? "exam" : "quiz";
  // Sensible defaults: exams are timed and one attempt; quizzes are untimed.
  const r = await db.query<{ id: string }>(
    `insert into exams (teacher_id, kind, title, time_limit_minutes) values ($1, $2, $3, $4) returning id`,
    [teacher.id, kind, title, kind === "exam" ? 60 : null],
  );
  return NextResponse.json({ id: r.rows[0].id });
}
