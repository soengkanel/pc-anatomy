// Public: the photo on a shared digital card. Only works while the student's link is on.
import { db, err, noDb } from "@/lib/api";
import { photoResponse } from "@/lib/photo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const CARD_TOKEN = /^[A-Za-z0-9_-]{20,40}$/;

export async function GET(_: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  if (!CARD_TOKEN.test(token)) return err("Not found.", 404);
  if (!db) return noDb();
  const r = await db.query<{ photo: Buffer | null }>("select photo from students where card_token = $1 and dropped_at is null", [token]);
  return photoResponse(r.rows[0]?.photo ?? null);
}
