// Teacher: a student's profile photo (for the students list).
import { db, err, noDb } from "@/lib/api";
import { getTeacher } from "@/lib/auth";
import { photoResponse } from "@/lib/photo";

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
