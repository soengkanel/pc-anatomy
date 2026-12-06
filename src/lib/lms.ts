// Shared types used by both the /api/lms/* routes and the client-side
// components. Nothing here imports Supabase — the API routes bring their
// own server-only client.

export type StudentIdentity = {
  studentId: string;
  firstName: string;
  lastName: string;
  classSection: string;
};

/** Validates a StudentIdentity — throws with a specific message on failure. */
export function validateStudent(s: unknown): asserts s is StudentIdentity {
  if (!s || typeof s !== "object") throw new Error("Missing student info.");
  const rec = s as Record<string, unknown>;
  const fields: (keyof StudentIdentity)[] = ["studentId", "firstName", "lastName", "classSection"];
  for (const f of fields) {
    if (typeof rec[f] !== "string" || (rec[f] as string).trim().length === 0) {
      throw new Error(`Missing or invalid: ${f}`);
    }
    if ((rec[f] as string).length > 120) {
      throw new Error(`Value too long: ${f}`);
    }
  }
}
