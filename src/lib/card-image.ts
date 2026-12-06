"use client";

// Draws the student's digital ID card to a PNG (same look as <DigitalCard>), so it can be copied
// to the clipboard or saved and pasted into chats. Canvas, no extra libraries.
import { parseClass } from "@/lib/classes";
import { formatPhone } from "@/lib/phone";

const W = 340;
const H = 590;
const SCALE = 3; // 1020 × 1320 px: sharp on phones

async function loadImage(src: string): Promise<ImageBitmap | null> {
  try {
    const r = await fetch(src, { cache: "force-cache" });
    if (!r.ok) return null;
    return await createImageBitmap(await r.blob());
  } catch {
    return null;
  }
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Shrinks the font until the text fits the width. */
function fit(ctx: CanvasRenderingContext2D, text: string, maxW: number, size: number, weight: string, family: string) {
  let s = size;
  for (; s > 8; s -= 0.5) {
    ctx.font = `${weight} ${s}px ${family}`;
    if (ctx.measureText(text).width <= maxW) break;
  }
  return s;
}

const SANS = `system-ui, -apple-system, "Segoe UI", "Noto Sans Khmer", "Khmer OS Siemreap", Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

export async function cardImage(opts: {
  firstName: string;
  lastName: string;
  classSection: string;
  phone: string;
  photoSrc: string | null;
}): Promise<Blob> {
  const [logo, photo] = await Promise.all([loadImage("/idic-logo.jpg"), opts.photoSrc ? loadImage(opts.photoSrc) : Promise.resolve(null)]);
  const c = document.createElement("canvas");
  c.width = W * SCALE;
  c.height = H * SCALE;
  const ctx = c.getContext("2d")!;
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = "alphabetic";

  // Card body
  ctx.save();
  rr(ctx, 0, 0, W, H, 18);
  ctx.clip();
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Header band
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "#0c2454");
  g.addColorStop(1, "#2b4fb8");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 62);
  ctx.fillStyle = "#b40c3c"; // crimson accent line
  ctx.fillRect(0, 62, W, 3);
  if (logo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(34, 31, 18, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(logo, 16, 13, 36, 36);
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(34, 31, 18, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff";
  ctx.font = `700 13.5px ${SANS}`;
  ctx.fillText("STUDENT ID CARD", 62, 36);
  if (parseClass(opts.classSection)) {
    ctx.font = `700 11.5px ${MONO}`;
    const tw = ctx.measureText(opts.classSection).width;
    ctx.fillStyle = "rgba(255,255,255,.18)";
    rr(ctx, W - 16 - tw - 16, 20, tw + 16, 22, 5);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.fillText(opts.classSection, W - 16 - (tw + 16) / 2, 35.5);
  }

  // Photo: standard 4×6 portrait (2:3), centred. Photos that aren't 2:3 (older square ones) are shown whole.
  const bw = 0; // no border
  const fw = 240;
  const fh = 360;
  const fx = (W - fw) / 2;
  const fy = 65 + 12;
  const px = fx + bw;
  const py = fy + bw;
  const pw2 = fw - 2 * bw;
  const ph = fh - 2 * bw;
  ctx.save();
  rr(ctx, px, py, pw2, ph, 6);
  ctx.clip();
  if (photo) {
    const ratio = photo.width / photo.height;
    if (Math.abs(ratio - 2 / 3) < 0.06) {
      // 4×6: fill the frame
      const r = pw2 / ph;
      let sw = photo.width, sh = photo.height;
      if (ratio > r) sw = photo.height * r;
      else sh = photo.width / r;
      ctx.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) / 2, sw, sh, px, py, pw2, ph);
    } else {
      // anything else: fit the whole picture inside the frame
      const k = Math.min(pw2 / photo.width, ph / photo.height);
      const dw = photo.width * k;
      const dh = photo.height * k;
      ctx.drawImage(photo, px + (pw2 - dw) / 2, py + (ph - dh) / 2, dw, dh);
    }
  } else {
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(px, py, pw2, ph);
    ctx.fillStyle = "rgba(43,79,184,.7)";
    ctx.font = `700 120px ${SANS}`;
    ctx.textAlign = "center";
    ctx.fillText((opts.firstName[0] ?? "?").toUpperCase(), W / 2, py + ph / 2 + 42);
  }
  ctx.restore();

  // Name, subtitle, phone
  ctx.textAlign = "center";
  ctx.fillStyle = "#0c2454";
  const name = `${opts.firstName} ${opts.lastName}`;
  fit(ctx, name, W - 40, 21, "700", SANS);
  ctx.fillText(name, W / 2, 481);
  ctx.fillStyle = "#2b4fb8";
  const sub = "Student · Introduction to Information Technology";
  fit(ctx, sub, W - 32, 12.5, "400", SANS);
  ctx.fillText(sub, W / 2, 503);

  const phone = formatPhone(opts.phone);
  ctx.font = `500 14px ${MONO}`;
  const pw = ctx.measureText(phone).width + 28;
  ctx.fillStyle = "#f8fafc";
  rr(ctx, (W - pw) / 2, 517, pw, 28, 14);
  ctx.fill();
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  rr(ctx, (W - pw) / 2, 517, pw, 28, 14);
  ctx.stroke();
  ctx.fillStyle = "#334155";
  ctx.fillText(phone, W / 2, 536);

  // Footer: dashed tear line + one-line institute name
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 560, W, H - 560);
  ctx.strokeStyle = "#cbd5e1";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(0, 560.5);
  ctx.lineTo(W, 560.5);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#64748b";
  const foot = "INSTITUTE OF DIGITAL INTELLIGENCE CAMBODIA";
  fit(ctx, foot, W - 24, 9.5, "400", SANS);
  ctx.fillText(foot, W / 2, 585);
  ctx.restore();

  // Outer border
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  rr(ctx, 0.5, 0.5, W - 1, H - 1, 18);
  ctx.stroke();

  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Could not make the image."))), "image/png"));
}

export function downloadBlob(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
