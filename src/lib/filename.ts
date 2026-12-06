// Export file names: IDIC-{quiz_name}-{class}-{Student_name}. Client-safe.
// Words are joined with "_" (letters and digits only, Khmer included); parts with "-".

/** Class codes like T2-S3 keep their hyphen. */
const CLASS = /^T[1-9]-S[1-3]$/i;
const clean = (s: string) => (CLASS.test(s.trim()) ? s.trim().toUpperCase() : s.normalize("NFC").replace(/[^\p{L}\p{N}\p{M}]+/gu, "_").replace(/^_+|_+$/g, ""));

/** exportName("Chapter 4 - Quiz", "T2-S3", "Sok Dara") → "IDIC-Chapter_4_Quiz-T2-S3-Sok_Dara" (no extension). */
export function exportName(...parts: (string | null | undefined)[]): string {
  const rest = parts.map((p) => clean(p ?? "")).filter(Boolean);
  return ["IDIC", ...rest].join("-").slice(0, 150);
}

/** Content-Disposition for a download, with a plain-ASCII fallback plus the real UTF-8 name. */
export function downloadHeader(name: string, ext: string): string {
  const ascii = name.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
  return `attachment; filename="${ascii}.${ext}"; filename*=UTF-8''${encodeURIComponent(`${name}.${ext}`)}`;
}
