import { NextResponse } from "next/server";
import { db, err, noDb, readJson } from "@/lib/api";
import { isOfferedClass, normalizeClass } from "@/lib/classes";
import { getTeacher } from "@/lib/auth";
import { normalizePhone } from "@/lib/phone";
import { properName } from "@/lib/names";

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
  if (body?.edit && typeof body.edit === "object") {
    // Teachers can correct anything about a student except the PIN (use Reset PIN) and the photo (own endpoint).
    const e = body.edit as Record<string, unknown>;
    const first = properName(typeof e.firstName === "string" ? e.firstName.trim().slice(0, 60) : "");
    const last = properName(typeof e.lastName === "string" ? e.lastName.trim().slice(0, 60) : "");
    if (!first || !last) return err("Enter the first and last name.");
    const phone = normalizePhone(typeof e.studentId === "string" ? e.studentId : "");
    if (!phone) return err("Enter a valid mobile number, e.g. 012 345 678.");
    const cls = typeof e.classSection === "string" ? normalizeClass(e.classSection) : null;
    if (!cls) return err("Class must look like T2-S1 (Team 1–9, Shift 1–3).");
    try {
      const r = await db.query(
        "update students set first_name = $2, last_name = $3, student_id = $4, class_section = $5, updated_at = now() where id = $1 returning first_name, last_name, student_id, class_section",
        [id, first, last, phone, cls],
      );
      if (!r.rowCount) return err("Student not found.", 404);
      const x = r.rows[0];
      return NextResponse.json({ firstName: x.first_name, lastName: x.last_name, studentId: x.student_id, classSection: x.class_section });
    } catch (ex) {
      if ((ex as { code?: string }).code === "23505") return err("Another student already has that mobile number.", 409);
      throw ex;
    }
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
