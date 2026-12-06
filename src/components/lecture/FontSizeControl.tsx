"use client";

// Text-size control for the course pages. Self-contained in the same way as
// ThemeToggle: it owns its own state, persists to localStorage under
// `idic-font-scale`, and applies the scale itself — so it can live in the
// shared clock bar without any page threading props down to it.

import { useEffect, useLayoutEffect, useState } from "react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "idic-font-scale";

// Discrete presets. Default is 100%; students can scale up to 300% for
// classroom display.
export const FONT_SCALE_OPTIONS = [1, 1.5, 2, 3] as const;

// useLayoutEffect is a no-op on the server; fall back to useEffect there to
// silence React's dev warning without changing client behavior.
const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function readStoredScale(): number {
  try {
    const v = Number(window.localStorage.getItem(STORAGE_KEY));
    return (FONT_SCALE_OPTIONS as readonly number[]).includes(v) ? v : 1;
  } catch {
    return 1;
  }
}

// Apply zoom to <html> so BOTH sidebar and content (including fixed-width
// animation canvases) scale proportionally. Applying it to <main> alone
// would clip the visuals because main's flex slot stays a fixed logical
// width.
function applyScale(next: number) {
  document.documentElement.style.zoom = next === 1 ? "" : String(next);
}

/* Course pages listen for this to collapse their sidebar above 100%, where
 * the lecture content needs the whole width. `detail` is the new scale. */
export const FONT_SCALE_EVENT = "idic:font-scale";

function announce(scale: number) {
  window.dispatchEvent(new CustomEvent(FONT_SCALE_EVENT, { detail: scale }));
}

/* Zooming relayouts the page, so the reader's place would otherwise jump.
 * Before changing scale we note which anchored element sits at the reading
 * line and how far down the viewport it is; afterwards we scroll by however
 * much it moved, putting it back under the same point on screen. */
const READING_LINE = 80; // px below the viewport top, clear of the fixed bars

type Anchor = { el: Element; top: number };

function captureAnchor(): Anchor | null {
  const els = document.querySelectorAll("main [id]");
  let best: Anchor | null = null;
  for (const el of els) {
    const top = el.getBoundingClientRect().top;
    // The last anchor to have passed the reading line is what's being read.
    if (top <= READING_LINE && (!best || top > best.top)) best = { el, top };
  }
  if (!best && els.length > 0) {
    const el = els[0];
    best = { el, top: el.getBoundingClientRect().top };
  }
  return best;
}

function restoreAnchor(anchor: Anchor | null) {
  if (!anchor || !anchor.el.isConnected) return;
  const delta = anchor.el.getBoundingClientRect().top - anchor.top;
  if (delta) window.scrollBy(0, delta);
}

export function FontSizeControl({ className }: { className?: string }) {
  const [scale, setScale] = useState(1);

  useIsoLayoutEffect(() => {
    const stored = readStoredScale();
    setScale(stored);
    applyScale(stored);
    // Announce on the next frame, not inline: effects run child-first, so the
    // pages' listeners aren't registered yet at this point.
    const raf = window.requestAnimationFrame(() => announce(stored));
    return () => {
      window.cancelAnimationFrame(raf);
      document.documentElement.style.zoom = "";
    };
  }, []);

  const change = (next: number) => {
    const anchor = captureAnchor();

    setScale(next);
    applyScale(next);
    announce(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      /* localStorage may be unavailable (private mode) — silent no-op */
    }

    // Two frames: the first lets React commit the sidebar collapse that
    // `announce` triggers, the second measures the settled layout.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => restoreAnchor(anchor));
    });
  };

  return (
    <label
      className={cn(
        "flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1",
        className
      )}
    >
      <span className="hidden font-mono text-[10px] uppercase tracking-widest text-neutral-500 sm:inline">
        Text
      </span>
      <select
        aria-label="Text size"
        value={scale}
        onChange={(e) => change(Number(e.target.value))}
        className="cursor-pointer rounded-md border border-white/10 bg-white/[0.04] px-1 py-0.5 text-[11.5px] font-medium text-neutral-200 outline-none transition-colors hover:border-accent/40 hover:text-accent-bright focus:border-accent/50"
      >
        {FONT_SCALE_OPTIONS.map((v) => (
          <option key={v} value={v}>
            {Math.round(v * 100)}%
          </option>
        ))}
      </select>
    </label>
  );
}
