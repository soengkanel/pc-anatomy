// Teacher: set PINs for many students at once.
//   { mode: "same",   pin: "1234", ids: [...] }  → everyone gets the same PIN
//   { mode: "random", ids: [...] }               → each student gets their own random PIN (returned once)
// PINs are stored hashed, so the only time a teacher can see them is in this response.
import { randomInt, scrypt, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { db, err, noDb, readJson } from "@/lib/api";
import { getTeacher } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_IDS = 1000;

/** Same format as lib/auth hashPin ("salt:hash"), but async so a big class doesn't block the server. */
function hashAsync(pin: string): Promise<string> {
  const salt = randomBytes(16);
  return new Promise((resolve, reject) =>
    scrypt(pin, salt, 32, (e, key) => (e ? reject(e) : resolve(`${salt.toString("hex")}:${key.toString("hex")}`))),
  );
}

export async function POST(req: Request) {
  if (!(await getTeacher())) return err("Teacher sign-in required.", 401);
  if (!db) return noDb();
  const b = (await readJson(req)) ?? {};

  const ids = Array.isArray(b.ids) ? [...new Set(b.ids.filter((x): x is string => typeof x === "string" && UUID.test(x)))] : [];
  if (ids.length === 0) return err("Choose at least one student.");
  if (ids.length > MAX_IDS) return err(`At most ${MAX_IDS} students at a time.`);

  const found = await db.query<{ id: string; student_id: string }>(
    "select id, student_id from students where id = any($1::uuid[])",
    [ids],
  );
  if (!found.rowCount) return err("No matching students.", 404);

  if (b.mode === "same") {
    const pin = typeof b.pin === "string" ? b.pin : "";
    if (!/^[A-Za-z0-9]{4,12}$/.test(pin)) return err("PIN must be 4–12 letters or digits.");
    const hash = await hashAsync(pin); // one hash is enough: same PIN for everyone
    const r = await db.query(
      "update students set pin_hash = $2, registered_at = coalesce(registered_at, now()), updated_at = now(), pin_reset_requested_at = null where id = any($1::uuid[])",
      [found.rows.map((x) => x.id), hash],
    );
    return NextResponse.json({ updated: r.rowCount });
  }

  if (b.mode === "random") {
    // 6 digits, no leading-zero surprises, easy to read out and type.
    const out: { id: string; studentId: string; pin: string }[] = [];
    for (const s of found.rows) out.push({ id: s.id, studentId: s.student_id, pin: String(randomInt(100000, 1000000)) });
    const hashes = await Promise.all(out.map((o) => hashAsync(o.pin)));
    const client = await db.connect();
    try {
      await client.query("begin");
      for (let i = 0; i < out.length; i++) {
        await client.query(
          "update students set pin_hash = $2, registered_at = coalesce(registered_at, now()), updated_at = now(), pin_reset_requested_at = null where id = $1",
          [out[i].id, hashes[i]],
        );
      }
      await client.query("commit");
    } catch (e) {
      await client.query("rollback").catch(() => {});
      console.error("bulk pin failed:", e);
      return err("Could not set the PINs.", 500);
    } finally {
      client.release();
    }
    return NextResponse.json({ updated: out.length, pins: out });
  }

  return err("Choose a mode.");
}
