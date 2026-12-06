// Student: turn my shareable digital card link on / off / replace it.
// The link carries an unguessable token; no token = not shared.
import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { db, err, noDb, readJson } from "@/lib/api";
import { studentContext, writableStudent } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const newToken = () => randomBytes(18).toString("base64url"); // 144 bits

export async function GET() {
  const s = await studentContext();
  if (!s) return err("Please sign in.", 401);
  if (!db) return noDb();
  const r = await db.query<{ card_token: string | null }>("select card_token from students where id = $1", [s.sid]);
  return NextResponse.json({ token: r.rows[0]?.card_token ?? null });
}

/** Turn sharing on (keeps the existing link), or `{regenerate:true}` to replace it: the old link stops working. */
export async function POST(req: Request) {
  const w = await writableStudent();
  if ("error" in w) return err(w.error, w.status);
  if (!db) return noDb();
  const regenerate = (await readJson(req))?.regenerate === true;
  const r = await db.query<{ card_token: string }>(
    regenerate
      ? "update students set card_token = $2, updated_at = now() where id = $1 returning card_token"
      : "update students set card_token = coalesce(card_token, $2), updated_at = now() where id = $1 returning card_token",
    [w.sid, newToken()],
  );
  return NextResponse.json({ token: r.rows[0].card_token });
}

/** Stop sharing: the link no longer works. */
export async function DELETE() {
  const w = await writableStudent();
  if ("error" in w) return err(w.error, w.status);
  if (!db) return noDb();
  await db.query("update students set card_token = null, updated_at = now() where id = $1", [w.sid]);
  return NextResponse.json({ token: null });
}
