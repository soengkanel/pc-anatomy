"use client";

// Export buttons for one exam's results: PDF (print-ready report), Excel, CSV.
// Used on the exam's Results panel and on Submissions (when one exam is selected).
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Download, FileSpreadsheet, FileText, Loader2, Printer, X } from "lucide-react";
import { formatPhone } from "@/lib/phone";
import { exportName } from "@/lib/filename";
import { usePrintTitle } from "@/lib/use-print-title";

type Data = {
  exam: { id: string; title: string; kind: "quiz" | "exam"; questionCount: number; maxScore: number; timeLimit: number | null };
  classFilter: string | null;
  teacher: string;
  rows: { student_id: string; first_name: string; last_name: string; class_section: string; score: number | null; max_score: number | null; percent: number | null; attempts: number; submitted_at: string | null; auto_submitted: boolean }[];
  stats: { assigned: number; submitted: number; notTaken: number; average: number | null; highest: number | null; lowest: number | null };
};

const SUBJECT = "Introduction to Information Technology";
const pill = "inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[12px] text-neutral-200 hover:bg-white/10 disabled:opacity-50";

/** `hidden`: scores and percents are written as ** (mirrors the on-screen hide/show). */
export function ResultsExport({ examId, cls, hidden = false }: { examId: string; cls?: string; hidden?: boolean }) {
  const [open, setOpen] = useState(false);
  const q = (cls ? `&class=${encodeURIComponent(cls)}` : "") + (hidden ? "&hide=1" : "");
  return (
    <>
      <button onClick={() => setOpen(true)} className={`${pill} border-violet-400/50 bg-violet-500/20 text-violet-100`}>
        <FileText className="h-3.5 w-3.5" /> PDF
      </button>
      <a href={`/api/teacher/exams/${examId}/export?format=xlsx${q}`} className={pill}><FileSpreadsheet className="h-3.5 w-3.5" /> Excel</a>
      <a href={`/api/teacher/exams/${examId}/export?format=csv${q}`} className={pill}><Download className="h-3.5 w-3.5" /> CSV</a>
      {open && <ResultsReport examId={examId} cls={cls} hidden={hidden} onClose={() => setOpen(false)} />}
    </>
  );
}

function ResultsReport({ examId, cls, hidden, onClose }: { examId: string; cls?: string; hidden: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [printedAt, setPrintedAt] = useState("");
  usePrintTitle(data ? exportName(data.exam.title, data.classFilter ?? "All_classes") : null);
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

  useEffect(() => {
    let alive = true;
    fetch(`/api/teacher/exams/${examId}/export?format=json${cls ? `&class=${encodeURIComponent(cls)}` : ""}`, { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!alive) return;
        if (!r.ok) setError(j.error ?? "Could not load the results.");
        else setData(j);
      })
      .catch(() => alive && setError("Could not load the results."));
    return () => {
      alive = false;
    };
  }, [examId, cls]);

  if (!mounted) return null;
  const st = data?.stats;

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
        }
        .rpt-sheet { font-family: var(--font-noto-khmer), "Khmer OS Siemreap", "Noto Sans Khmer", Helvetica, Arial, sans-serif; }
        .rpt-sheet thead { display: table-header-group; }
        .rpt-sheet tr { break-inside: avoid; }
      `}</style>

      <div className="exam-noprint border-b border-white/10 bg-[#0d111a] px-4 py-3">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] uppercase tracking-widest text-neutral-500">Results report</div>
            <div className="truncate text-[14px] font-semibold text-white">{data ? `${data.exam.title} · ${data.classFilter ?? "All classes"}${hidden ? " · scores hidden" : ""}` : "Loading…"}</div>
          </div>
          <button onClick={() => window.print()} disabled={!data}
            className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/60 bg-violet-500/30 px-4 py-2 text-[13px] font-semibold text-white hover:bg-violet-500/45 disabled:opacity-50">
            <Printer className="h-4 w-4" /> Print / Save as PDF
          </button>
          <button onClick={onClose} className="rounded-full border border-white/15 p-2 text-neutral-300 hover:bg-white/10" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
      </div>

      <div className="exam-scroll flex-1 overflow-y-auto px-2 py-3 sm:px-4 sm:py-6">
        {error && <p className="text-center text-[13px] text-rose-300">{error}</p>}
        {!data && !error && <Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />}
        {data && st && (
          <article className="rpt-sheet relative mx-auto w-full max-w-[210mm] bg-white px-4 pb-[22mm] pt-6 text-[10pt] leading-snug text-black shadow-2xl sm:min-h-[297mm] sm:w-[210mm] sm:px-[14mm] sm:pt-[12mm]">
            <header className="flex items-center gap-4 border-b-[3px] border-[#3b2a8c] pb-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- plain <img> so it prints reliably */}
              <img src="/idic-logo.jpg" alt="IDIC logo" className="h-[20mm] w-[20mm] shrink-0 object-contain" />
              <div className="min-w-0 flex-1">
                <div className="text-[9pt] font-semibold uppercase tracking-[0.2em] text-[#3b2a8c]">{data.exam.kind === "exam" ? "Examination results" : "Quiz results"}</div>
                <div className="text-[16pt] font-bold leading-tight">{data.exam.title}</div>
                <div className="text-[9.5pt] text-neutral-600">{SUBJECT}</div>
              </div>
              <div className="shrink-0 text-right text-[9pt] text-neutral-600">
                <div>Generated</div>
                <div className="font-semibold text-black">{printedAt}</div>
                <div className="mt-1">By {data.teacher}</div>
              </div>
            </header>

            <section className="mt-3 grid grid-cols-3 gap-2 text-center sm:grid-cols-6">
              {([["Assigned", st.assigned], ["Handed in", st.submitted], ["Not taken", st.notTaken], ["Average", hidden ? "**" : st.average ?? "—"], ["Highest", hidden ? "**" : st.highest ?? "—"], ["Lowest", hidden ? "**" : st.lowest ?? "—"]] as const).map(([k, v]) => (
                <div key={k} className="rounded border border-neutral-300 bg-neutral-50 px-2 py-1.5">
                  <div className="text-[8pt] uppercase tracking-wider text-neutral-500">{k}</div>
                  <div className="text-[14pt] font-bold text-[#3b2a8c]">{v}</div>
                </div>
              ))}
            </section>
            <p className="mt-1.5 text-[8.5pt] text-neutral-600">
              Class: <b>{data.classFilter ?? "All classes"}</b> · Maximum score <b>{data.exam.maxScore}</b> · {data.exam.questionCount} questions{data.exam.timeLimit ? ` · ${data.exam.timeLimit} min` : ""} · best attempt per student
            </p>

            <table className="mt-3 w-full border-collapse text-[9.5pt]">
              <thead>
                <tr className="bg-[#3b2a8c] text-left text-[8.5pt] uppercase tracking-wider text-white">
                  <th className="w-[9mm] px-2 py-1 text-center">No.</th>
                  <th className="px-2 py-1">Name</th>
                  <th className="px-2 py-1">Mobile number</th>
                  <th className="px-2 py-1">Class</th>
                  <th className="px-2 py-1 text-center">Score</th>
                  <th className="px-2 py-1 text-center">%</th>
                  <th className="px-2 py-1">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((r, i) => (
                  <tr key={r.student_id} className={i % 2 ? "bg-neutral-100" : ""}>
                    <td className="px-2 py-1 text-center text-neutral-500">{i + 1}</td>
                    <td className="px-2 py-1 font-semibold">{r.first_name} {r.last_name}</td>
                    <td className="whitespace-nowrap px-2 py-1 font-mono">{formatPhone(r.student_id)}</td>
                    <td className="whitespace-nowrap px-2 py-1">{r.class_section}</td>
                    <td className="whitespace-nowrap px-2 py-1 text-center font-semibold">{r.score === null ? "—" : `${hidden ? "**" : r.score} / ${r.max_score}`}</td>
                    <td className="px-2 py-1 text-center">{r.percent === null ? "—" : hidden ? "**" : `${Math.round(r.percent)}%`}</td>
                    <td className="whitespace-nowrap px-2 py-1 text-neutral-700">
                      {r.submitted_at ? (r.auto_submitted ? "Handed in (auto)" : "Handed in") : r.attempts ? "In progress" : <span className="text-amber-700">Not taken</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.rows.length === 0 && <p className="py-10 text-center text-neutral-500">No students to show.</p>}

            <footer className="rpt-footer absolute inset-x-4 bottom-[8mm] flex items-center justify-between gap-3 border-t border-neutral-400 pt-1 text-[8pt] text-neutral-600 sm:inset-x-[14mm]">
              <span className="min-w-0 truncate">IDIC · {data.exam.title}</span>
              <span className="hidden sm:inline">Confidential — for teaching staff only</span>
              <span>Printed {printedAt}</span>
            </footer>
          </article>
        )}
      </div>
    </div>,
    document.body,
  );
}
