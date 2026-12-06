/** "sok  kanel" → "Sok Kanel": first letter of each word upper-case (the rest is left as typed; Khmer has no case). */
export function properName(s: string): string {
  return s
    .trim()
    .replace(/\s+/g, " ")
    .replace(/(^|[\s'’-])(\p{Ll})/gu, (_m, sep: string, c: string) => sep + c.toUpperCase());
}
