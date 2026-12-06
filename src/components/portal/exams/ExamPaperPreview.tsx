"use client";

// Paper preview of a quiz/exam in a Cambodian exam-sheet layout: national
// header (ព្រះរាជាណាចក្រកម្ពុជា / ជាតិ សាសនា ព្រះមហាក្សត្រ), school and subject block,
// student fields, numbered questions, and a footer with page numbers.
// It prints through the browser, so Khmer text renders with real fonts.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Printer, X } from "lucide-react";
import { inputCls } from "./examUi";
import { exportName } from "@/lib/filename";
import { usePrintTitle } from "@/lib/use-print-title";

type Q = { q: string; options: string[]; answer: number };

type Settings = {
  subject: string;
  date: string;
  year: string;
  className: string;
  labels: "khmer" | "latin";
  answerKey: boolean;
};

const DEFAULTS: Settings = {
  subject: "",
  date: "",
  year: "",
  className: "",
  labels: "khmer",
  answerKey: false,
};

const KEY = "idic.paper.settings";
/** There is one course, so every paper's subject is set for you; the field stays editable. */
const AUTO_SUBJECT = "Introduction to Information Technology";
const KH_LETTERS = ["ក", "ខ", "គ", "ឃ", "ង", "ច"];
const KH_DIGITS = "០១២៣៤៥៦៧៨៩";
const khNum = (n: number) => String(n).replace(/\d/g, (d) => KH_DIGITS[Number(d)]);

/** A student's attempt: switches the paper to "marked" mode (their name, their answers, right/wrong). */
export type Answered = {
  studentName: string;
  studentId: string;
  className: string;
  /** Chosen option by ORIGINAL question index. */
  answers: Record<string, number>;
  startedAt: string;
  submittedAt: string | null;
  auto: boolean;
  score: number | null;
  maxScore: number | null;
  attemptNo: number;
  /** Server-marked right/wrong by original question index (used when the answer key is withheld). */
  correct?: Record<string, boolean>;
  /** False when the student may see their marks but not the correct answers. */
  revealKey?: boolean;
  /** True when the student is looking at their own paper. */
  self?: boolean;
  /** Scores not released yet: show what was answered, with no marks or score. */
  unmarked?: boolean;
};

export function ExamPaperPreview({
  title, kind, questions, points, timeLimit, instructions, defaultClass, onClose, answered,
}: {
  title: string;
  kind: "quiz" | "exam";
  questions: Q[];
  points: number;
  timeLimit: number | null;
  instructions: string;
  defaultClass: string;
  onClose: () => void;
  answered?: Answered;
}) {
  const [s, setS] = useState<Settings>({ ...DEFAULTS, subject: AUTO_SUBJECT, answerKey: !!answered && answered.revealKey !== false });
  const [printedAt, setPrintedAt] = useState(() => new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Remember the date/year/letters between sessions (this browser only). Subject is auto, class is per exam.
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Settings>;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore saved settings once on mount
      setS({ ...DEFAULTS, ...saved, subject: AUTO_SUBJECT, className: "", answerKey: !!answered && answered.revealKey !== false });
    } catch {}
    setMounted(true);
  }, [answered]);
  useEffect(() => {
    if (mounted) localStorage.setItem(KEY, JSON.stringify({ ...s, className: undefined, subject: undefined, answerKey: undefined }));
  }, [s, mounted]);

  // The "printed" time is the moment of printing, not of opening the preview.
  useEffect(() => {
    const stamp = () => setPrintedAt(new Date());
    window.addEventListener("beforeprint", stamp);
    return () => window.removeEventListener("beforeprint", stamp);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((x) => ({ ...x, [k]: v }));
  const total = questions.length * points;
  const letter = (i: number) => (s.labels === "khmer" ? KH_LETTERS[i] : "ABCDEF"[i]);
  const cls = answered ? answered.className : s.className || defaultClass;
  // Saved PDF name: IDIC-{quiz}-{class}-{student} (no student on the blank paper).
  usePrintTitle(exportName(title || "Paper", cls, answered?.studentName));
  // Marking summary for an answered paper.
  const chosenOf = (i: number) => answered?.answers[String(i)];
  const isRight = (i: number) =>
    answered?.correct ? !!answered.correct[String(i)] : chosenOf(i) !== undefined && chosenOf(i) === questions[i]?.answer;
  const correctN = answered ? questions.filter((_, i) => isRight(i)).length : 0;
  const blankN = answered ? questions.filter((_, i) => chosenOf(i) === undefined).length : 0;
  const wrongN = questions.length - correctN - blankN;
  const taken = answered?.submittedAt ? Math.max(0, Math.round((new Date(answered.submittedAt).getTime() - new Date(answered.startedAt).getTime()) / 60000)) : null;
  const fmt = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  const subject = s.subject.trim() || AUTO_SUBJECT;
  const printed = printedAt.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  const kindKm = kind === "exam" ? "ប្រឡង" : "សំណួរតេស្ត";
  const kindEn = kind === "exam" ? "EXAMINATION" : "QUIZ";

  if (!mounted) return null;

  return createPortal(
    <div className="exam-print-portal fixed inset-0 z-[300] flex flex-col bg-neutral-900/95 backdrop-blur-sm">
      {/* Print rules: show only this portal, A4, repeat the footer on every page, number the pages. */}
      <style>{`
        @page { size: A4; margin: 14mm 14mm 18mm; @bottom-center { content: counter(page) " / " counter(pages); font: 9pt sans-serif; color: #444; } }
        @media print {
          body > *:not(.exam-print-portal) { display: none !important; }
          .exam-print-portal { position: static !important; background: #fff !important; display: block !important; }
          .exam-noprint { display: none !important; }
          .exam-scroll { overflow: visible !important; padding: 0 !important; }
          .exam-sheet { box-shadow: none !important; margin: 0 !important; width: auto !important; min-height: 0 !important; padding: 0 !important; }
          .exam-footer { position: fixed; bottom: -12mm; left: 0; right: 0; }
        }
        .exam-sheet { font-family: var(--font-noto-khmer), "Khmer OS Siemreap", "Noto Sans Khmer", "Times New Roman", serif; }
        .exam-q { break-inside: avoid; }
      `}</style>

      {/* Toolbar (not printed) */}
      <div className="exam-noprint border-b border-white/10 bg-[#0d111a] px-4 py-3">
        <div className="mx-auto flex max-w-5xl flex-wrap items-end gap-3">
          {answered && (
            <div className="min-w-[200px] pb-1">
              <div className="text-[11px] uppercase tracking-widest text-neutral-500">{answered.self ? "Your paper" : "Student\u2019s paper"} · attempt {answered.attemptNo}</div>
              <div className="text-[14px] font-semibold text-white">{answered.studentName} <span className="font-mono text-[12px] text-neutral-400">{answered.studentId}</span></div>
            </div>
          )}
          {!answered && <><Field label="Subject (auto)"><input value={s.subject} onChange={(e) => set("subject", e.target.value)} placeholder={AUTO_SUBJECT} className={inputCls} /></Field>
          <Field label="Class"><input value={s.className} onChange={(e) => set("className", e.target.value)} placeholder={defaultClass || "T2-S1"} className={inputCls} /></Field>
          <Field label="Date"><input value={s.date} onChange={(e) => set("date", e.target.value)} placeholder="__ / __ / ____" className={inputCls} /></Field>
          <Field label="Academic year"><input value={s.year} onChange={(e) => set("year", e.target.value)} placeholder="2026–2027" className={inputCls} /></Field></>}
          <Field label="Answer letters">
            <select value={s.labels} onChange={(e) => set("labels", e.target.value as Settings["labels"])} className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-[13px] text-white">
              <option value="khmer">ក ខ គ ឃ</option>
              <option value="latin">A B C D</option>
            </select>
          </Field>
          <label className={`flex items-center gap-2 pb-2 text-[12.5px] text-neutral-200 ${answered && answered.revealKey === false ? "hidden" : ""}`}>
            <input type="checkbox" checked={s.answerKey} onChange={(e) => set("answerKey", e.target.checked)} /> {answered ? "Show correct answers" : "Answer key (teacher copy)"}
          </label>
          <span className="flex-1" />
          <button onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/60 bg-violet-500/30 px-4 py-2 text-[13px] font-semibold text-white hover:bg-violet-500/45">
            <Printer className="h-4 w-4" /> Print / Save as PDF
          </button>
          <button onClick={onClose} className="rounded-full border border-white/15 p-2 text-neutral-300 hover:bg-white/10" aria-label="Close preview"><X className="h-4 w-4" /></button>
        </div>
      </div>

      {/* The sheet */}
      <div className="exam-scroll flex-1 overflow-y-auto px-2 py-3 sm:px-4 sm:py-6">
        <article className="exam-sheet relative mx-auto w-full max-w-[210mm] bg-white px-4 pb-[22mm] pt-6 text-[11pt] sm:min-h-[297mm] sm:w-[210mm] sm:px-[14mm] sm:pt-[12mm] sm:text-[11.5pt] leading-relaxed text-black shadow-2xl">
          {/* National header */}
          <header className="text-center">
            <div className="text-[14pt] font-bold">ព្រះរាជាណាចក្រកម្ពុជា</div>
            <div className="text-[12pt] font-bold">ជាតិ សាសនា ព្រះមហាក្សត្រ</div>
            <div className="mt-0.5 text-[16pt] leading-none tracking-[0.3em]" aria-hidden="true">〰〰〰</div>
          </header>

          <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
            <div className="text-[11pt]">{cls && <div>ថ្នាក់ / Class: <b>{cls}</b></div>}</div>
            {/* eslint-disable-next-line @next/next/no-img-element -- plain <img> so it prints reliably */}
            <img src="/idic-logo.jpg" alt="IDIC logo" className="h-[18mm] w-[18mm] object-contain sm:h-[26mm] sm:w-[26mm]" />
            <div className="text-right text-[10.5pt]">
              {s.year && <div>ឆ្នាំសិក្សា / Year: <b>{s.year}</b></div>}
              {(answered?.submittedAt ? new Date(answered.submittedAt).toLocaleDateString(undefined, { dateStyle: "medium" }) : s.date) && <div>កាលបរិច្ឆេទ / Date: <b>{answered?.submittedAt ? new Date(answered.submittedAt).toLocaleDateString(undefined, { dateStyle: "medium" }) : s.date}</b></div>}
            </div>
          </div>

          {/* Title block */}
          <div className="mt-3 border-y-2 border-black py-2 text-center">
            <div className="text-[15pt] font-bold">{kindKm} · {kindEn}</div>
            <div className="text-[13pt] font-semibold">{title || "Untitled"}</div>
          </div>
          <table className="mt-2 w-full border-collapse text-[10.5pt]">
            <tbody>
              <tr>
                <Cell k="មុខវិជ្ជា / Subject" v={subject} wide />
                <Cell k="រយៈពេល / Duration" v={timeLimit ? `${timeLimit} នាទី / min` : "—"} />
                <Cell k="ពិន្ទុសរុប / Total" v={`${total}`} />
              </tr>
            </tbody>
          </table>

          {/* Student fields */}
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10.5pt] sm:grid-cols-[1.6fr_1fr_0.7fr_0.7fr]">
            <Blank label="ឈ្មោះ / Name" value={answered?.studentName} className="col-span-2 sm:col-span-1" />
            <Blank label="អត្តលេខ / ID" value={answered?.studentId} />
            <Blank label="ភេទ / Sex" />
            <div className="col-span-2 border-2 border-black px-2 py-0.5 text-center sm:col-span-1">
              <div className="text-[9pt]">ពិន្ទុ / Score</div>
              <div className="text-[14pt] leading-tight">{answered ? (answered.score ?? "—") : <>&nbsp;</>} / {total}</div>
            </div>
          </div>

          {instructions.trim() && (
            <p className="mt-3 whitespace-pre-line border border-black px-3 py-1.5 text-[10pt]">
              <b>ការណែនាំ / Instructions: </b>{instructions}
            </p>
          )}
          <p className="mt-3 text-[10pt]">
            <b>សូមជ្រើសរើសចម្លើយតែមួយគត់ក្នុងមួយសំណួរ។</b> Choose ONE answer per question.
            {" "}({points} {points === 1 ? "ពិន្ទុ / point" : "ពិន្ទុ / points"} each)
          </p>

          {/* Questions */}
          <ol className="mt-3 space-y-3">
            {questions.map((q, i) => (
              <li key={i} className="exam-q">
                <div className="flex gap-2">
                  <span className="shrink-0 font-bold">{s.labels === "khmer" ? khNum(i + 1) : i + 1}.</span>
                  <span className="flex-1">{q.q || <i className="text-neutral-400">(no question text)</i>}</span>
                  {answered && !answered.unmarked && (
                    <span className={`shrink-0 font-bold ${isRight(i) ? "text-green-700" : "text-red-700"}`}>
                      {isRight(i) ? `✓ +${points}` : chosenOf(i) === undefined ? "— 0" : "✗ 0"}
                    </span>
                  )}
                </div>
                <div className={`mt-1 grid gap-x-4 gap-y-0.5 pl-6 ${q.options.every((o) => o.length < 28) ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
                  {q.options.map((o, oi) => {
                    const right = s.answerKey && q.answer === oi;
                    const picked = answered && chosenOf(i) === oi;
                    const pickedWrong = picked && !answered?.unmarked && !isRight(i);
                    return (
                      <div key={oi} className={`flex gap-2 ${right ? "font-bold underline decoration-2" : ""} ${picked ? (answered?.unmarked ? "font-bold" : pickedWrong ? "font-bold text-red-700" : "font-bold text-green-700") : ""}`}>
                        {answered && <span className="shrink-0 w-3 text-center">{picked ? "●" : "○"}</span>}
                        <span className="shrink-0">{letter(oi)}.</span>
                        <span>{o || <i className="text-neutral-400">(empty)</i>}</span>
                        {answered && pickedWrong && <span className="shrink-0">✗</span>}
                        {answered && right && <span className="shrink-0 text-green-700">✓</span>}
                      </div>
                    );
                  })}
                </div>
              </li>
            ))}
            {questions.length === 0 && <li className="py-8 text-center text-neutral-400">No questions yet.</li>}
          </ol>

          <p className="mt-6 text-center text-[10pt] tracking-widest">— ចប់ / END —</p>

          {answered && (
            <table className="exam-q mt-4 w-full border-collapse text-[10pt]">
              <tbody>
                {answered.unmarked ? (
                  <tr>
                    <Cell k="បានឆ្លើយ / Answered" v={`${questions.length - blankN} / ${questions.length}`} />
                    <Cell k="ពិន្ទុ / Score" v="Not released yet" />
                  </tr>
                ) : (
                  <tr>
                    <Cell k="ត្រឹមត្រូវ / Correct" v={`${correctN}`} />
                    <Cell k="ខុស / Wrong" v={`${wrongN}`} />
                    <Cell k="មិនបានឆ្លើយ / Blank" v={`${blankN}`} />
                    <Cell k="ពិន្ទុ / Score" v={`${answered.score ?? "—"} / ${answered.maxScore ?? total}`} />
                  </tr>
                )}
                <tr>
                  <td colSpan={answered.unmarked ? 2 : 4} className="border border-black px-2 py-1 text-[9.5pt]">
                    {answered.submittedAt
                      ? <>បានប្រគល់ / Handed in: <b>{fmt(answered.submittedAt)}</b>{taken !== null && <> · រយៈពេល / Time taken: <b>{taken} min</b></>}{answered.auto && <> · <b>handed in automatically (time ran out or closed)</b></>}</>
                      : <b>Not handed in yet — still in progress.</b>}
                  </td>
                </tr>
              </tbody>
            </table>
          )}

          {/* Footer: fixed on every printed page, pinned to the sheet bottom on screen */}
          <footer className="exam-footer absolute inset-x-4 bottom-[8mm] sm:inset-x-[14mm] flex items-center justify-between gap-3 border-t border-black pt-1 text-[8.5pt] text-neutral-700">
            <span className="hidden sm:inline">{subject}</span>
            <span className="min-w-0 truncate">{title} · {kindEn} · {questions.length} សំណួរ / questions · {total} pts</span>
            <span>បោះពុម្ព / Printed: {printed}</span>
          </footer>
        </article>
      </div>
    </div>,
    document.body,
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block min-w-[130px] flex-1 text-[11px] font-medium text-neutral-400">{label}<div className="mt-1">{children}</div></label>;
}

function Cell({ k, v, wide }: { k: string; v: string; wide?: boolean }) {
  return (
    <td className={`border border-black px-2 py-1 ${wide ? "w-[52%]" : ""}`}>
      <span className="text-[9pt]">{k}: </span><b>{v}</b>
    </td>
  );
}

function Blank({ label, value, className = "" }: { label: string; value?: string; className?: string }) {
  return (
    <div className={`flex items-end gap-1 ${className}`}>
      <span className="shrink-0">{label}:</span>
      <span className="mb-0.5 block flex-1 border-b border-dotted border-black font-bold">{value ?? <>&nbsp;</>}</span>
    </div>
  );
}
