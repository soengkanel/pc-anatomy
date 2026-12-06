"use client";

// Prepare a chosen photo for upload: crop to a 4×6 portrait (2:3), keeping the upper part (faces),
// and shrink it. Photos with see-through areas (cut-out PNGs) stay PNG so the transparency survives;
// everything else becomes a small JPEG.

const R = 2 / 3;
const JPEG_MAX = 140_000;
const PNG_MAX = 280_000;

/** Encode a region of the picture (source pixels) as the 4×6 portrait to upload. */
export async function encodePortrait(bmp: ImageBitmap, sx: number, sy: number, sw: number, sh: number): Promise<Blob> {
  const draw = (w: number) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = Math.round(w * 1.5);
    c.getContext("2d", { willReadFrequently: true })!.drawImage(bmp, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c;
  };
  const toBlob = (c: HTMLCanvasElement, type: string, q?: number) => new Promise<Blob | null>((res) => c.toBlob(res, type, q));

  const widest = Math.max(80, Math.min(320, Math.round(sw)));
  const first = draw(widest);
  const px = first.getContext("2d")!.getImageData(0, 0, first.width, first.height).data;
  let transparent = false;
  for (let i = 3; i < px.length; i += 4) {
    if (px[i] < 250) {
      transparent = true;
      break;
    }
  }

  if (transparent) {
    for (const w of [widest, 280, 240, 200, 160]) {
      if (w > widest) continue;
      const blob = await toBlob(w === widest ? first : draw(w), "image/png");
      if (blob && blob.size <= PNG_MAX) return blob;
    }
    throw new Error("That photo is too big even after shrinking. Try another one.");
  }
  for (const q of [0.85, 0.7, 0.55, 0.4]) {
    const blob = await toBlob(first, "image/jpeg", q);
    if (blob && blob.size <= JPEG_MAX) return blob;
  }
  throw new Error("That photo is too big even after shrinking. Try another one.");
}

/** Automatic crop (centre, keeping the upper part). The cropper lets people choose the crop themselves. */
export async function cropPortrait(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  let sw = bmp.width, sh = bmp.height, sx = 0, sy = 0;
  if (bmp.width / bmp.height > R) {
    sw = Math.round(bmp.height * R);
    sx = Math.round((bmp.width - sw) / 2);
  } else {
    sh = Math.round(bmp.width / R);
    sy = Math.round((bmp.height - sh) * 0.2);
  }
  return encodePortrait(bmp, sx, sy, sw, sh);
}
