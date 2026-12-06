"use client";

// The student's digital ID card. Pure presentation, used on the student's Profile and on the public
// share page, so what they preview is exactly what people with the link see (no mobile number on it).
import { useEffect, useRef, useState } from "react";
import { parseClass } from "@/lib/classes";
import { formatPhone } from "@/lib/phone";

export function DigitalCard({
  firstName,
  lastName,
  classSection,
  phone,
  photoSrc,
}: {
  firstName: string;
  lastName: string;
  classSection: string;
  /** Mobile number (digits). */
  phone: string;
  /** URL of the photo, or null for the initial placeholder. */
  photoSrc: string | null;
}) {
  const c = parseClass(classSection);
  const [fit, setFit] = useState<"cover" | "contain">("cover");
  const [shown, setShown] = useState(false); // photo loaded: the placeholder must not show through transparent areas
  const img = useRef<HTMLImageElement>(null);
  const measure = (el: HTMLImageElement | null) => {
    if (el && el.naturalWidth > 0) setShown(true);
    if (el && el.naturalWidth > 0) setFit(Math.abs(el.naturalWidth / el.naturalHeight - 2 / 3) < 0.06 ? "cover" : "contain");
  };
  // The photo may finish loading before React attaches onLoad (server-rendered page), so also check on mount.
  useEffect(() => {
    measure(img.current);
  }, [photoSrc]);
  return (
    <article className="mx-auto w-full max-w-[340px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-black/30">
      <header className="flex items-center gap-2.5 border-b-[3px] border-[#b40c3c] bg-gradient-to-r from-[#0c2454] to-[#2b4fb8] px-4 py-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
        <img src="/idic-logo.jpg" alt="" className="h-9 w-9 rounded-full border border-white/40 object-cover" />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[13.5px] font-bold uppercase tracking-wider text-white">Student ID card</div>
        </div>
        {c && <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-[11.5px] font-bold text-white">{classSection}</span>}
      </header>

      {/* Photo: standard 4×6 portrait (2:3). Photos that aren't 2:3 (older square ones) are shown whole. */}
      <div className="flex justify-center p-3">
        <div className="relative aspect-[2/3] w-[71%] overflow-hidden rounded-md">
          {!shown && (
            <span className="grid h-full w-full place-items-center bg-slate-100 text-8xl font-bold text-[#2b4fb8]/70">
              {(firstName[0] ?? "?").toUpperCase()}
            </span>
          )}
          {photoSrc && (
            // eslint-disable-next-line @next/next/no-img-element -- authenticated/tokenised image; falls back to the initial if it can't load
            <img ref={img} src={photoSrc} alt={`${firstName} ${lastName}`}
              onLoad={(e) => measure(e.currentTarget)}
              onError={(e) => { e.currentTarget.style.display = "none"; setShown(false); }}
              className={`absolute inset-0 h-full w-full ${fit === "cover" ? "object-cover" : "object-contain"}`} />
          )}
        </div>
      </div>
      <div className="flex flex-col items-center px-5 pb-5 pt-1">
        <h2 className="text-center text-[20px] font-bold leading-tight text-[#0c2454]">{firstName} {lastName}</h2>
        <p className="mt-1 text-center text-[13px] text-[#2b4fb8]">Student · Introduction to Information Technology</p>
        <p className="mt-3 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 font-mono text-[13px] tracking-wide text-slate-700">
          {formatPhone(phone)}
        </p>
      </div>
      <footer className="border-t border-dashed border-slate-300 bg-slate-50 px-4 py-2 whitespace-nowrap text-center text-[9px] uppercase tracking-[0.12em] text-slate-500 sm:text-[10px]">
        Institute of Digital Intelligence Cambodia
      </footer>
    </article>
  );
}
