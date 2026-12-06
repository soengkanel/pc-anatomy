// Student: "I forgot my PIN" → flags the account so the teacher sees a reset request.
// Nothing is changed for the student, and the answer is the same whether or not the number
// exists (so this can't be used to find out who is registered).
import { NextResponse } from "next/server";
import { db, err, noDb, readJson, str, clientIp } from "@/lib/api";
import { throttled, noteFailure } from "@/lib/auth";
import { PHONE_HELP, normalizePhone } from "@/lib/phone";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!db) return noDb();
  const b = await readJson(req);
  const raw = str(b?.studentId);
  const phone = raw ? normalizePhone(raw) : null;
  if (!phone) return err(PHONE_HELP);

  const key = `forgot:${clientIp(req)}`;
  if (throttled(key, 5)) return err("Too many requests. Please try again in a few minutes.", 429);
  noteFailure(key); // counts every request, not only failures

  await db.query(
    `update students set pin_reset_requested_at = coalesce(pin_reset_requested_at, now())
      where student_id = $1 and dropped_at is null`,
    [phone],
  );
  return NextResponse.json({ ok: true });
}
