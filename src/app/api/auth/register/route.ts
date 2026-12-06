import { NextResponse } from "next/server";
import { db, err, noDb, readJson, str, publicStudent, type StudentRow } from "@/lib/api";
import { hashPin, setSession } from "@/lib/auth";
import { isOfferedClass, normalizeClass } from "@/lib/classes";
import { properName } from "@/lib/names";
import { PHONE_HELP, normalizePhone } from "@/lib/phone";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!db) return noDb();
  const b = await readJson(req);
  const rawId = str(b?.studentId);
  const firstName = properName(str(b?.firstName) ?? "");
  const lastName = properName(str(b?.lastName) ?? "");
  const classSection = normalizeClass(str(b?.classSection) ?? "");
  const pin = typeof b?.pin === "string" ? b.pin : "";
  if (!rawId || !firstName || !lastName) return err("All fields are required.");
  if (!classSection || !isOfferedClass(classSection)) return err("Choose Team 1 or Team 2 and your shift, e.g. T2-S1.");
  // The mobile number is the username. A student the teacher reset before this change
  // (an old-style ID, PIN cleared) may still re-register with that same ID.
  let studentId = normalizePhone(rawId);
  if (!studentId) {
    const legacy = await db.query("select 1 from students where student_id = $1 and pin_hash is null", [rawId]);
    if (!legacy.rowCount) return err(PHONE_HELP);
    studentId = rawId;
  }
  const reserved = await db.query("select 1 from teachers where lower(username) = lower($1)", [studentId]);
  if (reserved.rowCount) return err("That number can't be used. Contact your teacher.");
  if (!/^[A-Za-z0-9]{4,12}$/.test(pin)) {
    return err("PIN must be 4–12 letters or digits.");
  }

  const existing = await db.query<{ id: string; pin_hash: string | null; dropped_at: string | null }>(
    "select id, pin_hash, dropped_at from students where student_id = $1",
    [studentId],
  );
  if (existing.rows[0]?.dropped_at) return err("This account is no longer active. Please contact your teacher.", 403);
  if (existing.rows[0]?.pin_hash) {
    return err("This mobile number is already registered. Please sign in instead.", 409);
  }

  const pinHash = hashPin(pin);
  let rows: StudentRow[];
  try {
    ({ rows } = await db.query<StudentRow>(
    `insert into students (student_id, first_name, last_name, class_section, pin_hash, registered_at)
     values ($1,$2,$3,$4,$5, now())
     on conflict (student_id) do update
       set first_name=$2, last_name=$3, class_section=$4, pin_hash=$5,
           registered_at=now(), updated_at=now()
       where students.pin_hash is null
     returning id, student_id, first_name, last_name, class_section`,
    [studentId, firstName, lastName, classSection, pinHash],
    ));
  } catch (e) {
    // Two people submitting the same number at once: the unique index decides.
    if ((e as { code?: string }).code === "23505") return err("This mobile number is already registered. Please sign in instead.", 409);
    throw e;
  }
  if (!rows[0]) return err("This mobile number is already registered. Please sign in instead.", 409);

  if (!(await setSession({ role: "student", sid: rows[0].id }))) {
    return err("Server auth is not configured.", 503);
  }
  return NextResponse.json({ student: publicStudent(rows[0]) });
}
