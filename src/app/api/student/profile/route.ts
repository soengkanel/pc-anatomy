// Student: read and edit my own profile (name and class). Student ID is the username and
// stays fixed because scores and exams are filed under it; the teacher can change it.
import { NextResponse } from "next/server";
import { db, err, noDb, readJson, str } from "@/lib/api";
import { studentContext, writableStudent } from "@/lib/auth";
import { isOfferedClass, normalizeClass } from "@/lib/classes";
import { properName } from "@/lib/names";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function mine(sid: string) {
  const r = await db!.query(
    `select student_id, first_name, last_name, class_section,
            (photo is not null) as has_photo, photo_updated_at
       from students where id = $1`,
    [sid],
  );
  const x = r.rows[0];
  return (
    x && {
      studentId: x.student_id as string,
      firstName: x.first_name as string,
      lastName: x.last_name as string,
      classSection: x.class_section as string,
      hasPhoto: x.has_photo as boolean,
      photoVersion: x.photo_updated_at ? new Date(x.photo_updated_at).getTime() : 0,
    }
  );
}

export async function GET() {
  const s = await studentContext();
  if (!s) return err("Please sign in.", 401);
  if (!db) return noDb();
  const p = await mine(s.sid);
  return p ? NextResponse.json({ profile: p, readOnly: s.readOnly, asTeacher: !!s.viewer }) : err("Not found.", 404);
}

export async function PATCH(req: Request) {
  const w = await writableStudent();
  if ("error" in w) return err(w.error, w.status);
  if (!db) return noDb();
  const b = (await readJson(req)) ?? {};
  const sets: string[] = [];
  const args: unknown[] = [w.sid];
  const set = (col: string, v: unknown) => {
    args.push(v);
    sets.push(`${col} = $${args.length}`);
  };
  if ("firstName" in b) {
    const v = properName(str(b.firstName, 60) ?? "");
    if (!v) return err("First name is required.");
    set("first_name", v);
  }
  if ("lastName" in b) {
    const v = properName(str(b.lastName, 60) ?? "");
    if (!v) return err("Last name is required.");
    set("last_name", v);
  }
  if ("classSection" in b) {
    const v = typeof b.classSection === "string" ? normalizeClass(b.classSection) : null;
    if (!v) return err("Pick your team and shift, like T2-S1.");
    // New choices must be Team 1 or 2; a student already in an older team may keep it.
    if (!isOfferedClass(v)) {
      const cur = await db.query<{ class_section: string }>("select class_section from students where id = $1", [w.sid]);
      if (cur.rows[0]?.class_section !== v) return err("Choose Team 1 or Team 2.");
    }
    set("class_section", v);
  }
  if (!sets.length) return err("Nothing to change.");
  await db.query(`update students set ${sets.join(", ")}, updated_at = now() where id = $1`, args);
  return NextResponse.json({ profile: await mine(w.sid) });
}
