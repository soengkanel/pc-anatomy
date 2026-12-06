"use client";

// Crop a chosen photo to the 4×6 portrait (2:3) used on the ID card. Drag to move, pinch / slider /
// mouse wheel to zoom; what is inside the frame is what gets saved.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, Minus, Plus, RotateCcw, X } from "lucide-react";
import { encodePortrait } from "@/lib/photo-crop";

const W = 240; // frame on screen, px (4 : 6)
const H = 360;
const MAX_ZOOM = 4;

type Pt = { x: number; y: number };

export function PhotoCropper({
  file,
  onCancel,
  onDone,
}: {
  file: File;
  onCancel: () => void;
  /** The cropped, shrunk picture, ready to upload. */
  onDone: (blob: Blob) => void | Promise<void>;
}) {
  const [mounted, setMounted] = useState(false);
  const [bmp, setBmp] = useState<ImageBitmap | null>(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // View state: zoom ≥ 1 over the "cover" size; (ox, oy) = picture's top-left inside the frame.
  const [zoom, setZoom] = useState(1);
  const [off, setOff] = useState<Pt>({ x: 0, y: 0 });
  const frame = useRef<HTMLDivElement>(null);
  const ptrs = useRef(new Map<number, Pt>());
  const pinch = useRef<{ d: number; z: number } | null>(null);

  const s0 = bmp ? Math.max(W / bmp.width, H / bmp.height) : 1; // scale that just covers the frame
  const scale = s0 * zoom;

  const clamp = useCallback(
    (o: Pt, sc: number): Pt =>
      bmp ? { x: Math.min(0, Math.max(W - bmp.width * sc, o.x)), y: Math.min(0, Math.max(H - bmp.height * sc, o.y)) } : o,
    [bmp],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- portal needs the browser
    setMounted(true);
    const key = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onCancel]);

  useEffect(() => {
    let alive = true;
    const u = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the preview URL belongs to this file
    setUrl(u);
    createImageBitmap(file)
      .then((b) => {
        if (!alive) return;
        setBmp(b);
        const sc = Math.max(W / b.width, H / b.height);
        // start centred sideways and biased to the top, so faces are in
        setOff({ x: (W - b.width * sc) / 2, y: (H - b.height * sc) * 0.2 });
      })
      .catch(() => alive && setError("Couldn't open that picture. Please choose a JPEG or PNG photo."));
    return () => {
      alive = false;
      URL.revokeObjectURL(u);
    };
  }, [file]);

  /** Change zoom, keeping the middle of the frame where it is. */
  const zoomTo = useCallback(
    (z: number) => {
      if (!bmp) return;
      const nz = Math.min(MAX_ZOOM, Math.max(1, z));
      setOff((o) => {
        const cx = (W / 2 - o.x) / (s0 * zoom);
        const cy = (H / 2 - o.y) / (s0 * zoom);
        return clamp({ x: W / 2 - cx * s0 * nz, y: H / 2 - cy * s0 * nz }, s0 * nz);
      });
      setZoom(nz);
    },
    [bmp, s0, zoom, clamp],
  );

  // Mouse wheel zoom (a non-passive listener, so the page doesn't scroll at the same time)
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomTo(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [zoom, zoomTo]);

  const down = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()];
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z: zoom };
    }
  };
  const move = (e: React.PointerEvent) => {
    const prev = ptrs.current.get(e.pointerId);
    if (!prev || !bmp) return;
    const cur = { x: e.clientX, y: e.clientY };
    ptrs.current.set(e.pointerId, cur);
    if (ptrs.current.size === 2 && pinch.current) {
      const [a, b] = [...ptrs.current.values()];
      zoomTo(pinch.current.z * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.d));
    } else if (ptrs.current.size === 1) {
      setOff((o) => clamp({ x: o.x + cur.x - prev.x, y: o.y + cur.y - prev.y }, scale));
    }
  };
  const up = (e: React.PointerEvent) => {
    ptrs.current.delete(e.pointerId);
    if (ptrs.current.size < 2) pinch.current = null;
  };

  const reset = () => {
    if (!bmp) return;
    setZoom(1);
    setOff({ x: (W - bmp.width * s0) / 2, y: (H - bmp.height * s0) * 0.2 });
  };

  const done = async () => {
    if (!bmp || busy) return;
    setBusy(true);
    setError(null);
    try {
      const blob = await encodePortrait(bmp, -off.x / scale, -off.y / scale, W / scale, H / scale);
      await onDone(blob);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not use that photo.");
      setBusy(false);
    }
  };

  if (!mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-[400] grid place-items-end bg-black/80 p-0 backdrop-blur-sm sm:place-items-center sm:p-4" onClick={onCancel}>
      <div role="dialog" aria-modal="true" aria-label="Crop photo" onClick={(e) => e.stopPropagation()}
        className="max-h-[96vh] w-full max-w-sm overflow-y-auto rounded-t-2xl border border-white/10 bg-[#0d111a] p-5 shadow-2xl sm:rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-[16px] font-semibold text-white">Crop your photo</h2>
            <p className="text-[12.5px] text-neutral-400">4×6 portrait. Drag to move, pinch or slide to zoom.</p>
          </div>
          <button onClick={onCancel} aria-label="Close" className="rounded-full p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
        </div>

        <div className="mt-4 flex justify-center">
          <div ref={frame} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            style={{ width: W, height: H, touchAction: "none" }}
            className="relative cursor-grab select-none overflow-hidden rounded-lg border border-white/20 bg-[repeating-conic-gradient(#2a2f3b_0%_25%,#1c202a_0%_50%)] bg-[length:16px_16px] active:cursor-grabbing">
            {url && bmp && (
              // eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file
              <img src={url} alt="" draggable={false}
                style={{ position: "absolute", left: 0, top: 0, width: bmp.width * scale, height: bmp.height * scale, maxWidth: "none", transform: `translate(${off.x}px, ${off.y}px)` }} />
            )}
            {!bmp && !error && <Loader2 className="absolute inset-0 m-auto h-6 w-6 animate-spin text-neutral-400" />}
            {/* rule-of-thirds guide */}
            <div className="pointer-events-none absolute inset-0 opacity-40" style={{ backgroundImage: "linear-gradient(to right, transparent 33%, rgba(255,255,255,.5) 33%, rgba(255,255,255,.5) calc(33% + 1px), transparent calc(33% + 1px), transparent 66%, rgba(255,255,255,.5) 66%, rgba(255,255,255,.5) calc(66% + 1px), transparent calc(66% + 1px)), linear-gradient(to bottom, transparent 33%, rgba(255,255,255,.5) 33%, rgba(255,255,255,.5) calc(33% + 1px), transparent calc(33% + 1px), transparent 66%, rgba(255,255,255,.5) 66%, rgba(255,255,255,.5) calc(66% + 1px), transparent calc(66% + 1px))" }} />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button type="button" onClick={() => zoomTo(zoom / 1.2)} aria-label="Zoom out" disabled={!bmp}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/15 text-neutral-200 hover:bg-white/10 disabled:opacity-40"><Minus className="h-4 w-4" /></button>
          <input type="range" min={1} max={MAX_ZOOM} step={0.01} value={zoom} onChange={(e) => zoomTo(Number(e.target.value))} disabled={!bmp}
            aria-label="Zoom" className="h-2 min-w-0 flex-1 accent-[#5f8df0]" />
          <button type="button" onClick={() => zoomTo(zoom * 1.2)} aria-label="Zoom in" disabled={!bmp}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/15 text-neutral-200 hover:bg-white/10 disabled:opacity-40"><Plus className="h-4 w-4" /></button>
          <button type="button" onClick={reset} aria-label="Reset" title="Reset" disabled={!bmp}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/15 text-neutral-200 hover:bg-white/10 disabled:opacity-40"><RotateCcw className="h-4 w-4" /></button>
        </div>

        {error && <p role="alert" className="mt-3 rounded-lg border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-[13px] text-rose-200">{error}</p>}

        <div className="mt-4 flex gap-2">
          <button onClick={onCancel} className="h-12 flex-1 rounded-xl border border-white/15 text-[14px] text-neutral-200 hover:bg-white/10">Cancel</button>
          <button onClick={() => void done()} disabled={!bmp || busy}
            className="inline-flex h-12 flex-[1.4] items-center justify-center gap-2 rounded-xl border border-brand-400/60 bg-brand-500/40 text-[15px] font-semibold text-white hover:bg-brand-500/55 disabled:opacity-50">
            {busy && <Loader2 className="h-5 w-5 animate-spin" />} Use this photo
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
