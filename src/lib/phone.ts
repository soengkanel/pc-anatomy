// Mobile numbers are the student username. Client-safe (forms and API share it).
//
// Accepted: Cambodian mobile numbers written any usual way, e.g.
//   012 345 678 · 012-345-678 · 012345678 · 0123456789 · +855 12 345 678 · 855 12 345 678
// Stored in one canonical form: digits only, starting with 0 (012345678), so the same
// number can't be registered twice by typing it differently.

export const PHONE_HELP = "Enter a Cambodian mobile number like 012 345 678 or +855 12 345 678.";

/** Canonical "0XXXXXXXX" (9–10 digits) or null when it isn't a valid mobile number. */
export function normalizePhone(raw: string): string | null {
  let s = raw.trim();
  if (!/^[+(\d][\d\s().-]*$/.test(s)) return null; // letters etc. → not a phone number
  s = s.replace(/[\s().-]/g, "");
  if (s.startsWith("+855")) s = "0" + s.slice(4);
  else if (s.startsWith("00855")) s = "0" + s.slice(5);
  else if (s.startsWith("855") && s.length >= 11) s = "0" + s.slice(3);
  // 0 + operator digit (1–9) + 7 or 8 more digits
  return /^0[1-9]\d{7,8}$/.test(s) ? s : null;
}

/** "012345678" → "012 345 678" for display. */
export function formatPhone(n: string): string {
  const m = /^(0\d{2})(\d{3})(\d{3,4})$/.exec(n);
  return m ? `${m[1]} ${m[2]} ${m[3]}` : n;
}
