// The student's digital ID card. Pure presentation, used on the student's Profile and on the public
// share page, so what they preview is exactly what people with the link see (no mobile number on it).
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
  return (
    <article className="mx-auto w-full max-w-[340px] overflow-hidden rounded-2xl border border-white/15 bg-[#10131c] shadow-xl shadow-black/40">
      <header className="flex items-center gap-2.5 bg-gradient-to-r from-[#3b2a8c] to-[#6d4fd6] px-4 py-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
        <img src="/idic-logo.jpg" alt="" className="h-9 w-9 rounded-full border border-white/40 object-cover" />
        <div className="min-w-0 flex-1 leading-tight">
          <div className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/70">IDIC</div>
          <div className="truncate text-[12.5px] font-bold uppercase tracking-wider text-white">Student ID card</div>
        </div>
        {c && <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-[11.5px] font-bold text-white">{classSection}</span>}
      </header>

      <div className="flex flex-col items-center px-5 pb-5 pt-6">
        <div className="relative h-48 w-48 overflow-hidden rounded-xl border-2 border-white/25 bg-white/[0.06]">
          <span className="grid h-full w-full place-items-center bg-gradient-to-b from-white/[0.07] to-white/[0.02] text-6xl font-bold text-violet-300/80">
            {(firstName[0] ?? "?").toUpperCase()}
          </span>
          {photoSrc && (
            // eslint-disable-next-line @next/next/no-img-element -- authenticated/tokenised image; falls back to the initial if it can't load
            <img src={photoSrc} alt={`${firstName} ${lastName}`} className="absolute inset-0 h-full w-full object-cover" />
          )}
        </div>
        <h2 className="mt-4 text-center text-[20px] font-bold leading-tight text-white">{firstName} {lastName}</h2>
        <p className="mt-1 text-center text-[13px] text-violet-200">Student · Introduction to Information Technology</p>
        <p className="mt-3 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 font-mono text-[13px] tracking-wide text-neutral-200">
          {formatPhone(phone)}
        </p>
      </div>
      <footer className="border-t border-dashed border-white/15 bg-white/[0.03] px-4 py-2 whitespace-nowrap text-center text-[9px] uppercase tracking-[0.12em] text-neutral-500 sm:text-[10px]">
        Institute of Digital Intelligence Cambodia
      </footer>
    </article>
  );
}
