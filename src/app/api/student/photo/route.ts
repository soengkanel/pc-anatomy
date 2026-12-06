// Student: my own profile photo (view, upload, remove).
import { NextResponse } from "next/server";
import { db, err, noDb } from "@/lib/api";
import { studentContext, writableStudent } from "@/lib/auth";
import { MAX_PHOTO_BYTES, isPhoto, photoResponse } from "@/lib/photo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const s = await studentContext();
  if (!s) return err("Please sign in.", 401);
  if (!db) return noDb();
  const r = await db.query<{ photo: Buffer | null }>("select photo from students where id = $1", [s.sid]);
  return photoResponse(r.rows[0]?.photo ?? null, Number(new URL(req.url).searchParams.get("v")) || undefined);
}

export async function PUT(req: Request) {
  const w = await writableStudent();
  if ("error" in w) return err(w.error, w.status);
  if (!db) return noDb();
  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length === 0) return err("No image received.");
  if (buf.length > MAX_PHOTO_BYTES) return err("That photo is too large. Try a smaller one.", 413);
  if (!isPhoto(buf)) return err("Please choose a JPEG or PNG photo.", 415);
  const r = await db.query<{ photo_updated_at: string }>(
    "update students set photo = $2, photo_updated_at = now(), updated_at = now() where id = $1 returning photo_updated_at",
    [w.sid, buf],
  );
  return NextResponse.json({ photoVersion: new Date(r.rows[0].photo_updated_at).getTime() });
}

export async function DELETE() {
  const w = await writableStudent();
  if ("error" in w) return err(w.error, w.status);
  if (!db) return noDb();
  await db.query("update students set photo = null, photo_updated_at = null, updated_at = now() where id = $1", [w.sid]);
  return NextResponse.json({ ok: true });
}
