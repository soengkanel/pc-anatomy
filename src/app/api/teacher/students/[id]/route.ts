import { NextResponse } from "next/server";
import { db, err, noDb, readJson } from "@/lib/api";
import { isOfferedClass, normalizeClass } from "@/lib/classes";
import { getTeacher } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f-]{36}$/i;

/** Reset a forgotten PIN: the student re-registers the same Student ID with a new PIN. */
export async function POST(_: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getTeacher())) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id } = await ctx.params;
  if (!UUID.test(id)) return err("Invalid student.");
  const r = await db.query("update students set pin_hash = null, pin_reset_requested_at = null where id = $1", [id]);
  return r.rowCount ? NextResponse.json({ ok: true }) : err("Student not found.", 404);
}

/** Set a student's class (team + shift, e.g. T2-S1). */
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getTeacher())) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id } = await ctx.params;
  if (!UUID.test(id)) return err("Invalid student.");
  const body = await readJson(req);
  if (typeof body?.dropped === "boolean") {
    const r = await db.query(
      "update students set dropped_at = case when $2 then coalesce(dropped_at, now()) else null end, updated_at = now() where id = $1 returning dropped_at",
      [id, body.dropped],
    );
    return r.rowCount ? NextResponse.json({ droppedAt: r.rows[0].dropped_at }) : err("Student not found.", 404);
  }
  const raw = body?.classSection;
  const classSection = typeof raw === "string" ? normalizeClass(raw) : null;
  if (!classSection) return err("Class must look like T2-S1 (Team 1–2, Shift 1–3).");
  if (!isOfferedClass(classSection)) {
    const cur = await db.query<{ class_section: string }>("select class_section from students where id = $1", [id]);
    if (cur.rows[0]?.class_section !== classSection) return err("Only Team 1 and Team 2 can be chosen.");
  }
  const r = await db.query("update students set class_section = $2, updated_at = now() where id = $1", [id, classSection]);
  return r.rowCount ? NextResponse.json({ classSection }) : err("Student not found.", 404);
}

/**
 * Permanently delete a student with everything they did (submissions, exam attempts, photo).
 * The body must repeat the student's mobile number so it can't happen by a stray request.
 * Dropping out is the reversible alternative.
 */
export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getTeacher())) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id } = await ctx.params;
  if (!UUID.test(id)) return err("Invalid student.");
  const confirm = (await readJson(req))?.confirm;
  const s = await db.query<{ student_id: string }>("select student_id from students where id = $1", [id]);
  if (!s.rows[0]) return err("Student not found.", 404);
  if (confirm !== s.rows[0].student_id) return err("Type the student's mobile number to confirm.", 400);
  const client = await db.connect();
  try {
    await client.query("begin");
    await client.query("delete from submissions where student_id = $1", [id]); // FK is RESTRICT
    await client.query("delete from students where id = $1", [id]); // attempts, sessions, logs cascade
    await client.query("commit");
  } catch (e) {
    await client.query("rollback").catch(() => {});
    console.error("student delete failed:", e);
    return err("Could not delete the student.", 500);
  } finally {
    client.release();
  }
  return NextResponse.json({ ok: true });
}
