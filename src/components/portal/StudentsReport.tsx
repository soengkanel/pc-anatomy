"use client";

// Teacher → Students → "Export PDF": a print-ready student list (logo header, team groups,
// summary, footer with page numbers). Uses the browser's Print → Save as PDF, like the exam paper.
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Printer, X } from "lucide-react";
import { describeClass, parseClass } from "@/lib/classes";
import { formatPhone } from "@/lib/phone";
import { exportName } from "@/lib/filename";
import { usePrintTitle } from "@/lib/use-print-title";

export type ReportStudent = {
  id: string;
  has_photo?: boolean;
  photo_v?: number | null;
  student_id: string;
  first_name: string;
  last_name: string;
  class_section: string;
  dropped_at: string | null;
  last_activity: string | null;
};

const SUBJECT = "Introduction to Information Technology";

export function StudentsReport({
  students,
  filterLabel,
  fileParts = [],
  teacherName,
  onClose,
}: {
  students: ReportStudent[];
  /** What the list is filtered to, e.g. "Active · All classes". */
  filterLabel: string;
  /** Parts for the saved file name after "IDIC-Students", e.g. the class. */
  fileParts?: string[];
  teacherName?: string;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [printedAt, setPrintedAt] = useState("");
  usePrintTitle(exportName("Students", ...fileParts));
  const stamp = () => new Date().toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- portal needs the browser; stamp the time once on mount
    setMounted(true);
    setPrintedAt(stamp());
    const before = () => setPrintedAt(stamp());
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("beforeprint", before);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("keydown", key);
    };
  }, [onClose]);

  const groups = useMemo(() => {
    const by = new Map<number, ReportStudent[]>();
    for (const s of students) {
      const t = parseClass(s.class_section)?.team ?? 0;
      by.set(t, [...(by.get(t) ?? []), s]);
    }
    return [...by.entries()]
      .sort(([a], [b]) => (a || 99) - (b || 99))
      .map(([team, items]) => ({
        team,
        items: [...items].sort(
          (x, y) => x.class_section.localeCompare(y.class_section) || x.last_name.localeCompare(y.last_name) || x.first_name.localeCompare(y.first_name),
        ),
      }));
  }, [students]);

  const classCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of students) m.set(s.class_section, (m.get(s.class_section) ?? 0) + 1);
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [students]);

  // Photos are lazy/async; make sure they have all loaded so none print blank.
  const printWhenReady = async () => {
    const imgs = [...document.querySelectorAll<HTMLImageElement>(".rpt-sheet img[data-photo]")];
    await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((res) => { i.onload = i.onerror = () => res(null); }))));
    window.print();
  };

  if (!mounted) return null;
  let n = 0;

  return createPortal(
    <div className="exam-print-portal fixed inset-0 z-[300] flex flex-col bg-neutral-900/95 backdrop-blur-sm">
      <style>{`
        @page { size: A4; margin: 16mm 14mm 18mm; @bottom-center { content: "Page " counter(page) " of " counter(pages); font: 9pt sans-serif; color: #444; } }
        @media print {
          body > *:not(.exam-print-portal) { display: none !important; }
          .exam-print-portal { position: static !important; background: #fff !important; display: block !important; }
          .exam-noprint { display: none !important; }
          .exam-scroll { overflow: visible !important; padding: 0 !important; }
          .rpt-sheet { box-shadow: none !important; margin: 0 !important; width: auto !important; min-height: 0 !important; padding: 0 !important; }
          .rpt-footer { position: fixed; bottom: -13mm; left: 0; right: 0; }
          .rpt-head { position: static; }
        }
        .rpt-sheet { font-family: var(--font-noto-khmer), "Khmer OS Siemreap", "Noto Sans Khmer", Helvetica, Arial, sans-serif; }
        .rpt-sheet thead { display: table-header-group; }
        .rpt-sheet tr { break-inside: avoid; }
        .rpt-team { break-after: avoid; }
      `}</style>

      <div className="exam-noprint border-b border-white/10 bg-[#0d111a] px-4 py-3">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] uppercase tracking-widest text-neutral-500">Export student list</div>
            <div className="truncate text-[14px] font-semibold text-white">{students.length} student{students.length === 1 ? "" : "s"} · {filterLabel}</div>
          </div>
          <button onClick={printWhenReady}
            className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/60 bg-violet-500/30 px-4 py-2 text-[13px] font-semibold text-white hover:bg-violet-500/45">
            <Printer className="h-4 w-4" /> Print / Save as PDF
          </button>
          <button onClick={onClose} className="rounded-full border border-white/15 p-2 text-neutral-300 hover:bg-white/10" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="exam-scroll flex-1 overflow-y-auto px-2 py-3 sm:px-4 sm:py-6">
        <article className="rpt-sheet relative mx-auto w-full max-w-[210mm] bg-white px-4 pb-[22mm] pt-6 text-[10pt] leading-snug text-black shadow-2xl sm:min-h-[297mm] sm:w-[210mm] sm:px-[14mm] sm:pt-[12mm]">
          {/* Letterhead */}
          <header className="rpt-head flex items-center gap-4 border-b-[3px] border-[#3b2a8c] pb-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- plain <img> so it prints reliably */}
            <img src="/idic-logo.jpg" alt="IDIC logo" className="h-[20mm] w-[20mm] shrink-0 object-contain" />
            <div className="min-w-0 flex-1">
              <div className="text-[9pt] font-semibold uppercase tracking-[0.2em] text-[#3b2a8c]">Student List</div>
              <div className="text-[16pt] font-bold leading-tight">{SUBJECT}</div>
            </div>
            <div className="shrink-0 text-right text-[9pt] text-neutral-600">
              <div>Generated</div>
              <div className="font-semibold text-black">{printedAt}</div>
              {teacherName && <div className="mt-1">By {teacherName}</div>}
            </div>
          </header>

          {/* Summary */}
          <section className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 rounded border border-neutral-300 bg-neutral-50 px-3 py-2 text-[9.5pt]">
            <div className="text-neutral-500">Showing</div>
            <div className="font-semibold">{filterLabel}</div>
            <div className="text-neutral-500">Total</div>
            <div className="font-semibold">{students.length} student{students.length === 1 ? "" : "s"}</div>
            {classCounts.length > 0 && (
              <>
                <div className="text-neutral-500">By class</div>
                <div>{classCounts.map(([c, k]) => <span key={c} className="mr-3 inline-block whitespace-nowrap"><b>{c}</b> {k}</span>)}</div>
              </>
            )}
          </section>

          {/* Table per team */}
          {groups.map((g) => (
            <section key={g.team} className="mt-4">
              <h2 className="rpt-team mb-1 flex items-baseline justify-between border-b border-[#3b2a8c] pb-0.5 text-[11pt] font-bold text-[#3b2a8c]">
                <span>{g.team ? `Team ${g.team}` : "No team yet"}</span>
                <span className="text-[9pt] font-normal text-neutral-600">{g.items.length} student{g.items.length === 1 ? "" : "s"}</span>
              </h2>
              <table className="w-full border-collapse text-[9.5pt]">
                <thead>
                  <tr className="bg-[#3b2a8c] text-left text-[8.5pt] uppercase tracking-wider text-white">
                    <th className="w-[9mm] px-2 py-1 text-center">No.</th>
                    <th className="w-[19mm] px-2 py-1 text-center">Photo</th>
                    <th className="px-2 py-1">Name</th>
                    <th className="px-2 py-1">Mobile number</th>
                    <th className="px-2 py-1">Class</th>
                    <th className="px-2 py-1">Last active</th>
                  </tr>
                </thead>
                <tbody>
                  {g.items.map((s, i) => {
                    n++;
                    return (
                      <tr key={s.student_id} className={i % 2 ? "bg-neutral-100" : ""}>
                        <td className="px-2 py-1 text-center text-neutral-500">{n}</td>
                        <td className="px-2 py-1 text-center">
                          <span className="relative mx-auto grid h-[20mm] w-[15mm] place-items-center overflow-hidden rounded-sm border border-neutral-400 bg-neutral-200 text-[12pt] font-bold text-neutral-500">
                            {(s.first_name[0] ?? "?").toUpperCase()}
                            {s.has_photo && (
                              // eslint-disable-next-line @next/next/no-img-element -- plain <img> so it prints reliably
                              <img data-photo src={`/api/teacher/students/${s.id}/photo?v=${s.photo_v ?? 0}`} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }}
                                className="absolute inset-0 h-full w-full object-cover" />
                            )}
                          </span>
                        </td>
                        <td className="px-2 py-1 font-semibold">
                          {s.first_name} {s.last_name}
                          {s.dropped_at && <span className="ml-2 rounded border border-red-700 px-1 text-[7.5pt] font-bold uppercase text-red-700">Dropped out</span>}
                        </td>
                        <td className="whitespace-nowrap px-2 py-1 font-mono">{formatPhone(s.student_id)}</td>
                        <td className="whitespace-nowrap px-2 py-1" title={describeClass(s.class_section) ?? ""}>{s.class_section}</td>
                        <td className="whitespace-nowrap px-2 py-1 text-neutral-600">{s.last_activity ? new Date(s.last_activity).toLocaleDateString(undefined, { dateStyle: "medium" }) : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>
          ))}
          {students.length === 0 && <p className="py-10 text-center text-neutral-500">No students match the current filters.</p>}

          {/* Footer: on every printed page; pinned to the sheet bottom on screen */}
          <footer className="rpt-footer absolute inset-x-4 bottom-[8mm] flex items-center justify-between gap-3 border-t border-neutral-400 pt-1 text-[8pt] text-neutral-600 sm:inset-x-[14mm]">
            <span>IDIC · Student list</span>
            <span className="hidden sm:inline">Confidential — for teaching staff only</span>
            <span>Printed {printedAt}</span>
          </footer>
        </article>
      </div>
    </div>,
    document.body,
  );
}
