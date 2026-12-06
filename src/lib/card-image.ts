"use client";

// Draws the student's digital ID card to a PNG (same look as <DigitalCard>), so it can be copied
// to the clipboard or saved and pasted into chats. Canvas, no extra libraries.
import { parseClass } from "@/lib/classes";
import { formatPhone } from "@/lib/phone";

const W = 340;
const H = 440;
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
  ctx.fillStyle = "#10131c";
  ctx.fillRect(0, 0, W, H);

  // Header band
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "#3b2a8c");
  g.addColorStop(1, "#6d4fd6");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 62);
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
  ctx.fillStyle = "rgba(255,255,255,.7)";
  ctx.font = `600 10px ${SANS}`;
  ctx.fillText("I D I C", 62, 26);
  ctx.fillStyle = "#fff";
  ctx.font = `700 12.5px ${SANS}`;
  ctx.fillText("STUDENT ID CARD", 62, 43);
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

  // Photo (square frame; saved photos are square, so nothing is cropped)
  const ps = 192;
  const px = (W - ps) / 2;
  const py = 86;
  ctx.save();
  rr(ctx, px, py, ps, ps, 12);
  ctx.clip();
  ctx.fillStyle = "#1b1f2b";
  ctx.fillRect(px, py, ps, ps);
  if (photo) {
    const side = Math.min(photo.width, photo.height);
    ctx.drawImage(photo, (photo.width - side) / 2, (photo.height - side) / 2, side, side, px, py, ps, ps);
  } else {
    ctx.fillStyle = "rgba(196,181,253,.8)";
    ctx.font = `700 76px ${SANS}`;
    ctx.textAlign = "center";
    ctx.fillText((opts.firstName[0] ?? "?").toUpperCase(), W / 2, py + ps / 2 + 27);
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,.28)";
  ctx.lineWidth = 2;
  rr(ctx, px, py, ps, ps, 12);
  ctx.stroke();

  // Name, subtitle, phone
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  const name = `${opts.firstName} ${opts.lastName}`;
  fit(ctx, name, W - 40, 21, "700", SANS);
  ctx.fillText(name, W / 2, 318);
  ctx.fillStyle = "#ddd6fe";
  const sub = "Student · Introduction to Information Technology";
  fit(ctx, sub, W - 32, 12.5, "400", SANS);
  ctx.fillText(sub, W / 2, 340);

  const phone = formatPhone(opts.phone);
  ctx.font = `500 14px ${MONO}`;
  const pw = ctx.measureText(phone).width + 28;
  ctx.fillStyle = "rgba(255,255,255,.06)";
  rr(ctx, (W - pw) / 2, 355, pw, 28, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.12)";
  ctx.lineWidth = 1;
  rr(ctx, (W - pw) / 2, 355, pw, 28, 14);
  ctx.stroke();
  ctx.fillStyle = "#e5e5e5";
  ctx.fillText(phone, W / 2, 374);

  // Footer: dashed tear line + one-line institute name
  ctx.fillStyle = "rgba(255,255,255,.03)";
  ctx.fillRect(0, 398, W, H - 398);
  ctx.strokeStyle = "rgba(255,255,255,.18)";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(0, 398.5);
  ctx.lineTo(W, 398.5);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#737373";
  const foot = "INSTITUTE OF DIGITAL INTELLIGENCE CAMBODIA";
  fit(ctx, foot, W - 24, 9.5, "400", SANS);
  ctx.fillText(foot, W / 2, 423);
  ctx.restore();

  // Outer border
  ctx.strokeStyle = "rgba(255,255,255,.15)";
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
