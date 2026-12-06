// Teacher: one exam — full detail with answer keys, roster and attempts;
// edit settings / questions / classes / status; delete.
import { NextResponse } from "next/server";
import { db, err, noDb, readJson, str } from "@/lib/api";
import { getTeacher } from "@/lib/auth";
import { ALL_CLASSES, cleanClasses, cleanQuestions, finalizeDue, type ExamRow } from "@/lib/exams";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type P = { params: Promise<{ id: string }> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function own(id: string, teacherId: string): Promise<ExamRow | null> {
  if (!db || !UUID.test(id)) return null;
  const r = await db.query<ExamRow>("select * from exams where id = $1 and teacher_id = $2", [id, teacherId]);
  return r.rows[0] ?? null;
}

export async function GET(_req: Request, { params }: P) {
  const teacher = await getTeacher();
  if (!teacher) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id } = await params;
  await finalizeDue(UUID.test(id) ? id : undefined);
  const exam = await own(id, teacher.id);
  if (!exam) return err("Exam not found.", 404);

  const [classes, attempts] = await Promise.all([
    db.query<{ class_code: string }>("select class_code from exam_classes where exam_id = $1 order by class_code", [id]),
    db.query(
      `select a.id, a.attempt_no, a.started_at, a.deadline_at, a.submitted_at, a.auto_submitted, a.score, a.max_score,
              (select count(*) from jsonb_object_keys(a.answers))::int as answered,
              st.id as student_uuid, st.student_id, st.first_name, st.last_name, st.class_section
         from exam_attempts a join students st on st.id = a.student_id
        where a.exam_id = $1
        order by st.class_section, st.last_name, st.first_name, a.attempt_no`,
      [id],
    ),
  ]);
  const codes = classes.rows.map((r) => r.class_code);
  // Everyone the exam is handed out to, so the teacher sees who hasn't started.
  const roster = codes.length
    ? await db.query(
        `select id as student_uuid, student_id, first_name, last_name, class_section from students
          where ($1 = any($2::text[]) or class_section = any($2::text[])) and dropped_at is null
          order by class_section, last_name, first_name limit 2000`,
        [ALL_CLASSES, codes],
      )
    : { rows: [] };

  return NextResponse.json({ exam, classes: codes, attempts: attempts.rows, roster: roster.rows });
}

export async function PATCH(req: Request, { params }: P) {
  const teacher = await getTeacher();
  if (!teacher) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id } = await params;
  const exam = await own(id, teacher.id);
  if (!exam) return err("Exam not found.", 404);
  const b = (await readJson(req)) ?? {};

  const sets: string[] = [];
  const args: unknown[] = [];
  const set = (col: string, v: unknown) => {
    args.push(v);
    sets.push(`${col} = $${args.length}`);
  };

  if ("title" in b) {
    const t = str(b.title, 200);
    if (!t) return err("Give it a title.");
    set("title", t);
  }
  if ("kind" in b) set("kind", b.kind === "exam" ? "exam" : "quiz");
  if ("instructions" in b) set("instructions", typeof b.instructions === "string" ? b.instructions.slice(0, 4000) : "");
  if ("questions" in b) {
    const started = await db.query("select 1 from exam_attempts where exam_id = $1 limit 1", [id]);
    if (started.rowCount) {
      return err("Students have already started this, so its questions are locked. Duplicate it to make changes.", 409);
    }
    const qs = cleanQuestions(b.questions);
    if (typeof qs === "string") return err(qs);
    set("questions", JSON.stringify(qs));
  }
  if ("pointsPerQuestion" in b) {
    const n = Number(b.pointsPerQuestion);
    if (!Number.isInteger(n) || n < 1 || n > 100) return err("Points per question must be 1–100.");
    set("points_per_question", n);
  }
  if ("timeLimitMinutes" in b) {
    const v = b.timeLimitMinutes;
    if (v === null || v === "" || v === 0) set("time_limit_minutes", null);
    else {
      const n = Number(v);
      if (!Number.isInteger(n) || n < 1 || n > 600) return err("Time limit must be 1–600 minutes.");
      set("time_limit_minutes", n);
    }
  }
  if ("maxAttempts" in b) {
    const n = Number(b.maxAttempts);
    if (!Number.isInteger(n) || n < 1 || n > 20) return err("Attempts must be 1–20.");
    set("max_attempts", n);
  }
  if ("shuffle" in b) set("shuffle", !!b.shuffle);
  if ("resultsMode" in b) set("results_mode", b.resultsMode === "immediate" ? "immediate" : "manual");
  if ("reviewMode" in b) set("review_mode", b.reviewMode === "none" ? "none" : b.reviewMode === "answers" ? "answers" : "marked");
  if ("resultsReleased" in b) set("results_released", !!b.resultsReleased);
  for (const [key, col] of [["opensAt", "opens_at"], ["closesAt", "closes_at"]] as const) {
    if (!(key in b)) continue;
    const v = b[key];
    if (v === null || v === "") set(col, null);
    else if (typeof v === "string" && !isNaN(Date.parse(v))) set(col, new Date(v).toISOString());
    else return err("Invalid date.");
  }
  if ("status" in b) {
    const s = b.status;
    if (s !== "draft" && s !== "open" && s !== "closed") return err("Invalid status.");
    if (s === "open") {
      const qs = "questions" in b ? (b.questions as unknown[]) : exam.questions;
      if (!qs.length) return err("Add at least one question before opening it.");
      const hasClasses =
        "classes" in b
          ? Array.isArray(b.classes) && b.classes.length > 0
          : !!(await db.query("select 1 from exam_classes where exam_id = $1 limit 1", [id])).rowCount;
      if (!hasClasses) return err("Choose which classes get it before opening it.");
    }
    if (s === "draft") {
      const started = await db.query("select 1 from exam_attempts where exam_id = $1 limit 1", [id]);
      if (started.rowCount) return err("Students have already taken this; close it instead.", 409);
    }
    set("status", s);
  }

  let classes: string[] | null = null;
  if ("classes" in b) {
    const c = cleanClasses(b.classes);
    if (typeof c === "string") return err(c);
    classes = c;
  }

  const client = await db.connect();
  try {
    await client.query("begin");
    if (sets.length) {
      args.push(id);
      await client.query(`update exams set ${sets.join(", ")}, updated_at = now() where id = $${args.length}`, args);
    }
    if (classes) {
      await client.query("delete from exam_classes where exam_id = $1", [id]);
      for (const c of classes) await client.query("insert into exam_classes (exam_id, class_code) values ($1, $2)", [id, c]);
      if (!sets.length) await client.query("update exams set updated_at = now() where id = $1", [id]);
    }
    await client.query("commit");
  } catch (e) {
    await client.query("rollback").catch(() => {});
    console.error("exam update failed:", e);
    return err("Could not save.", 500);
  } finally {
    client.release();
  }
  // Closing submits any attempt still in progress, graded on what was saved.
  if (b.status === "closed") await finalizeDue(id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: P) {
  const teacher = await getTeacher();
  if (!teacher) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id } = await params;
  if (!(await own(id, teacher.id))) return err("Exam not found.", 404);
  await db.query("delete from exams where id = $1", [id]);
  return NextResponse.json({ ok: true });
}
