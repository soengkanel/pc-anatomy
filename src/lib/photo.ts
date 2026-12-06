// SERVER-ONLY helpers for student profile photos (small JPEGs kept in the database).
import "server-only";

export const MAX_PHOTO_BYTES = 300_000;

/** A real JPEG starts FF D8 FF; never trust the Content-Type header alone. */
export const isJpeg = (b: Buffer) => b.length > 4 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
/** PNG signature. Cut-out photos keep their transparent background as PNG. */
export const isPng = (b: Buffer) => b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
export const isPhoto = (b: Buffer) => isJpeg(b) || isPng(b);

export function photoResponse(data: Buffer | null, version?: number) {
  if (!data) return new Response("No photo", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": isPng(data) ? "image/png" : "image/jpeg",
      "Content-Length": String(data.length),
      // Private: it's a student's face. The ?v= version in the URL busts the cache on change.
      "Cache-Control": version ? "private, max-age=86400" : "private, no-cache",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
