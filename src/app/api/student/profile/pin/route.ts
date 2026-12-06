// Student: change my own PIN (needs the current one). A teacher acting as the student doesn't need it.
import { NextResponse } from "next/server";
import { db, err, noDb, readJson, clientIp } from "@/lib/api";
import { clearFailures, hashPin, noteFailure, throttled, verifyPin, writableStudent } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const w = await writableStudent();
  if ("error" in w) return err(w.error, w.status);
  if (!db) return noDb();
  const b = (await readJson(req)) ?? {};
  const current = typeof b.currentPin === "string" ? b.currentPin : "";
  const next = typeof b.newPin === "string" ? b.newPin : "";
  if (!/^[A-Za-z0-9]{4,12}$/.test(next)) return err("The new PIN must be 4–12 letters or digits.");
  if (!w.viaTeacher && next === current) return err("The new PIN is the same as the old one.");
  if (w.viaTeacher) {
    await db.query("update students set pin_hash = $2, pin_reset_requested_at = null, updated_at = now() where id = $1", [w.sid, hashPin(next)]);
    return NextResponse.json({ ok: true });
  }

  const key = `pin:${clientIp(req)}:${w.sid}`;
  if (throttled(key)) return err("Too many wrong tries. Wait a few minutes.", 429);
  const r = await db.query<{ pin_hash: string | null }>("select pin_hash from students where id = $1", [w.sid]);
  const hash = r.rows[0]?.pin_hash;
  if (!hash || !verifyPin(current, hash)) {
    noteFailure(key);
    return err("Your current PIN is wrong.", 401);
  }
  clearFailures(key);
  await db.query("update students set pin_hash = $2, updated_at = now() where id = $1", [w.sid, hashPin(next)]);
  return NextResponse.json({ ok: true });
}
