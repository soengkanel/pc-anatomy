// Teacher: a student's profile photo (for the students list).
import { NextResponse } from "next/server";
import { db, err, noDb } from "@/lib/api";
import { getTeacher } from "@/lib/auth";
import { MAX_PHOTO_BYTES, isPhoto, photoResponse } from "@/lib/photo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getTeacher())) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id } = await ctx.params;
  if (!UUID.test(id)) return err("Not found.", 404);
  const r = await db.query<{ photo: Buffer | null }>("select photo from students where id = $1", [id]);
  return photoResponse(r.rows[0]?.photo ?? null, Number(new URL(req.url).searchParams.get("v")) || undefined);
}

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getTeacher())) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id } = await ctx.params;
  if (!UUID.test(id)) return err("Not found.", 404);
  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length === 0) return err("No image received.");
  if (buf.length > MAX_PHOTO_BYTES) return err("That photo is too large. Try a smaller one.", 413);
  if (!isPhoto(buf)) return err("Please choose a JPEG or PNG photo.", 415);
  const r = await db.query<{ photo_updated_at: string }>(
    "update students set photo = $2, photo_updated_at = now(), updated_at = now() where id = $1 returning photo_updated_at",
    [id, buf],
  );
  if (!r.rowCount) return err("Student not found.", 404);
  return NextResponse.json({ photoVersion: new Date(r.rows[0].photo_updated_at).getTime() });
}

export async function DELETE(_: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await getTeacher())) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const { id } = await ctx.params;
  if (!UUID.test(id)) return err("Not found.", 404);
  await db.query("update students set photo = null, photo_updated_at = null, updated_at = now() where id = $1", [id]);
  return NextResponse.json({ ok: true });
}
