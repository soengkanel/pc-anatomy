"use client";

import { useCallback, useEffect, useState } from "react";
import { useKickOut } from "./PortalShell";
import { Download, Eye, EyeOff, Loader2, X } from "lucide-react";
import { ExamPaperPreview, type Answered } from "./exams/ExamPaperPreview";
import { KindPill, fmtDate } from "./exams/examUi";
import { ResultsExport } from "./exams/ResultsExport";
import { useHash } from "@/lib/use-hash";

type Row = {
  id: string; kind: "quiz" | "homework"; status: string; chapter_title: string; course: string;
  submitted_at: string; score: number | null; max_score: number | null; teacher_score: number | null;
  student_number: string; first_name: string; last_name: string; class_section: string;
};
type Detail = Row & { code_content: string | null; code_language: string | null; notes: string | null; teacher_notes: string | null; time_spent_seconds: number | null };

/** Scores stay hidden as "**​/40" until revealed one by one, or all at once (safe to show on a projector). */
function Counter({ label, value, tone = "text-white", bar, active, onClick, className = "" }: {
  label: string; value: number | string; tone?: string; bar?: number; active?: boolean; onClick?: () => void; className?: string;
}) {
  const body = (
    <>
      <div className="text-[11px] uppercase tracking-wider text-neutral-500">{label}</div>
      <div className={`mt-0.5 text-2xl font-bold tabular-nums ${tone}`}>{value}</div>
      {bar !== undefined && (
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-violet-400 transition-all" style={{ width: `${Math.round(bar * 100)}%` }} />
        </div>
      )}
    </>
  );
  const cls = `rounded-xl border px-3 py-2.5 text-left ${active ? "border-violet-400/60 bg-violet-500/15" : "border-white/10 bg-white/[0.03]"} ${className}`;
  return onClick ? (
    <button onClick={onClick} aria-pressed={active} title="Click to filter the list" className={`${cls} transition-colors hover:bg-white/[0.07]`}>{body}</button>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function useReveal() {
  const [all, setAll] = useState(false);
  const [ids, setIds] = useState<Set<string>>(new Set());
  return {
    all,
    toggleAll: () => { setAll((v) => !v); setIds(new Set()); },
    shown: (id: string) => all || ids.has(id),
    toggle: (id: string) => setIds((cur) => { const n = new Set(cur); if (n.has(id)) n.delete(id); else n.add(id); return n; }),
  };
}

function RevealAllButton({ all, onClick }: { all: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} title={all ? "Hide all scores" : "Show all scores"}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-[12px] text-neutral-200 hover:bg-white/10">
      {all ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} {all ? "Hide scores" : "Show scores"}
    </button>
  );
}

function ScoreCell({ score, max, shown, onToggle }: { score: number | null; max: number | null; shown: boolean; onToggle: () => void }) {
  return (
    <span className="inline-flex items-center justify-end gap-1.5">
      <span className="text-violet-200">
        {shown ? score : <span className="tracking-widest">**</span>}<span className="text-neutral-500">/{max}</span>
      </span>
      <button onClick={(e) => { e.stopPropagation(); onToggle(); }} aria-label={shown ? "Hide score" : "Reveal score"} title={shown ? "Hide score" : "Reveal score"}
        className="rounded p-1 text-neutral-500 hover:bg-white/10 hover:text-white">
        {shown ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
      </button>
    </span>
  );
}

function EarlierSubmissions() {
  const onUnauthorized = useKickOut();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [classes, setClasses] = useState<string[]>([]);
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");
  const [cls, setCls] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const rev = useReveal();

  const load = useCallback(async () => {
    const p = new URLSearchParams();
    if (kind) p.set("kind", kind);
    if (status) p.set("status", status);
    if (cls) p.set("class", cls);
    if (q.trim()) p.set("q", q.trim());
    const r = await fetch(`/api/teacher/submissions?${p}`, { cache: "no-store" });
    if (r.status === 401) return onUnauthorized();
    const j = await r.json();
    setRows(j.submissions ?? []);
    setClasses(j.classes ?? []);
  }, [kind, status, cls, q, onUnauthorized]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 250);
    return () => clearTimeout(t);
  }, [load]);

  const sel = "rounded-md border border-white/10 bg-black/40 px-3 py-2 text-[13px] text-white";
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search student or chapter…"
          className="min-w-[180px] flex-1 rounded-md border border-white/10 bg-black/30 px-3 py-2 text-[13px] text-white outline-none focus:border-violet-400/60" />
        <select className={sel} value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="">Quiz + homework</option><option value="quiz">Quizzes</option><option value="homework">Homework</option>
        </select>
        <select className={sel} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Any status</option><option value="submitted">Needs grading</option><option value="released">Graded</option>
        </select>
        <select className={sel} value={cls} onChange={(e) => setCls(e.target.value)}>
          <option value="">All classes</option>{classes.map((c) => <option key={c}>{c}</option>)}
        </select>
        <RevealAllButton all={rev.all} onClick={rev.toggleAll} />
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- file download, not page navigation */}
        <a href="/api/teacher/export?type=submissions"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-[12px] text-neutral-200 hover:bg-white/10">
          <Download className="h-3.5 w-3.5" /> CSV
        </a>
      </div>

      {!rows ? (
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[640px] text-[13px]">
            <thead className="bg-white/[0.04] text-left text-[11px] uppercase tracking-widest text-neutral-500">
              <tr><th className="px-3 py-2.5">Student</th><th className="px-3 py-2.5">Chapter</th><th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5 text-right">Score</th><th className="px-3 py-2.5">When</th></tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((r) => (
                <tr key={r.id} onClick={() => r.kind === "homework" && setOpen(r.id)}
                  className={`bg-white/[0.015] ${r.kind === "homework" ? "cursor-pointer hover:bg-white/[0.05]" : ""}`}>
                  <td className="px-3 py-2 text-white">{r.first_name} {r.last_name}
                    <span className="ml-2 text-[11.5px] text-neutral-500">{r.class_section}</span></td>
                  <td className="px-3 py-2 text-neutral-300">{r.chapter_title}<span className="ml-2 text-[11px] text-neutral-500">{r.course}</span></td>
                  <td className="px-3 py-2 text-neutral-400">{r.kind}</td>
                  <td className="px-3 py-2 text-right font-mono">
                    {r.kind === "quiz" ? <ScoreCell score={r.score} max={r.max_score} shown={rev.shown(r.id)} onToggle={() => rev.toggle(r.id)} />
                      : r.status === "released" ? <span className="text-emerald-300">{r.teacher_score}</span>
                      : <span className="rounded bg-amber-400/15 px-1.5 py-0.5 text-[11px] text-amber-300">Grade</span>}
                  </td>
                  <td className="px-3 py-2 text-[12px] text-neutral-500">{new Date(r.submitted_at).toLocaleString()}</td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-neutral-500">No submissions match.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {open && <GradeDialog id={open} onClose={() => setOpen(null)} onSaved={() => { setOpen(null); void load(); }} />}
    </>
  );
}

function GradeDialog({ id, onClose, onSaved }: { id: string; onClose: () => void; onSaved: () => void }) {
  const [d, setD] = useState<Detail | null>(null);
  const [score, setScore] = useState("");
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`/api/teacher/submissions/${id}`).then((r) => r.json()).then((j: Detail) => {
      if (!alive) return;
      setD(j);
      setScore(j.teacher_score?.toString() ?? "");
      setNotes(j.teacher_notes ?? "");
    });
    return () => { alive = false; };
  }, [id]);

  const save = async () => {
    setBusy(true); setErr(null);
    const r = await fetch(`/api/teacher/submissions/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score: Number(score), notes }),
    });
    setBusy(false);
    if (r.ok) onSaved(); else setErr((await r.json().catch(() => ({}))).error ?? "Could not save.");
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#0d111a] p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[15px] font-semibold text-white">{d ? `${d.first_name} ${d.last_name}` : "Loading…"}</h3>
            {d && <p className="text-[12px] text-neutral-500">{d.chapter_title} · {d.student_number} · {new Date(d.submitted_at).toLocaleString()}</p>}
          </div>
          <button onClick={onClose} className="text-neutral-400 hover:text-white"><X className="h-4 w-4" /></button>
        </div>
        {!d ? <Loader2 className="h-5 w-5 animate-spin text-neutral-400" /> : (
          <div className="space-y-3">
            {d.notes && <p className="rounded-md border border-white/10 bg-black/20 px-3 py-2 text-[12.5px] text-neutral-300">Student note: {d.notes}</p>}
            <pre className="max-h-72 overflow-auto rounded-md border border-white/10 bg-black/40 p-3 text-[12px] leading-relaxed text-neutral-200">{d.code_content}</pre>
            <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
              <label className="text-[12px] text-neutral-300">Score
                <input type="number" min={0} max={1000} value={score} onChange={(e) => setScore(e.target.value)}
                  className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-[13px] text-white" /></label>
              <label className="text-[12px] text-neutral-300">Feedback (student will see this)
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-[13px] text-white" /></label>
            </div>
            {err && <p className="text-[13px] text-rose-300">{err}</p>}
            <button onClick={save} disabled={busy || score === ""}
              className="rounded-full border border-violet-400/50 bg-violet-500/25 px-4 py-2 text-[13px] font-semibold text-violet-100 hover:bg-violet-500/35 disabled:opacity-50">
              {busy ? "Saving…" : "Save & release to student"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Quizzes & exams: every attempt, opening as the student's marked paper ───────── */

type Attempt = {
  id: string; exam_id: string; attempt_no: number; started_at: string; submitted_at: string | null; auto_submitted: boolean;
  score: number | null; max_score: number | null; title: string; kind: "quiz" | "exam";
  student_id: string; first_name: string; last_name: string; class_section: string;
};
type AttemptDetail = {
  id: string; attempt_no: number; answers: Record<string, number>; started_at: string; submitted_at: string | null;
  auto_submitted: boolean; score: number | null; max_score: number | null; title: string; kind: "quiz" | "exam";
  questions: { q: string; options: string[]; answer: number }[]; points_per_question: number; time_limit_minutes: number | null;
  instructions: string; student_id: string; first_name: string; last_name: string; class_section: string;
};

function ExamAttempts() {
  const onUnauthorized = useKickOut();
  const [rows, setRows] = useState<Attempt[] | null>(null);
  const [exams, setExams] = useState<{ id: string; title: string }[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [counts, setCounts] = useState<{ total: number; submitted: number; inProgress: number; notTaken: number } | null>(null);
  const [exam, setExam] = useState("");
  const [cls, setCls] = useState("");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [paper, setPaper] = useState<AttemptDetail | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rev = useReveal();

  const load = useCallback(async () => {
    const p = new URLSearchParams();
    if (exam) p.set("exam", exam);
    if (cls) p.set("class", cls);
    if (status) p.set("status", status);
    if (q.trim()) p.set("q", q.trim());
    const r = await fetch(`/api/teacher/exam-attempts?${p}`, { cache: "no-store" });
    if (r.status === 401) return onUnauthorized();
    const j = await r.json();
    setRows(j.attempts ?? []);
    setExams(j.exams ?? []);
    setClasses(j.classes ?? []);
    setCounts(j.counts ?? null);
  }, [exam, cls, status, q, onUnauthorized]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 250);
    return () => clearTimeout(t);
  }, [load]);

  const openPaper = async (a: Attempt) => {
    setOpening(a.id);
    setError(null);
    const r = await fetch(`/api/teacher/exams/${a.exam_id}/attempts/${a.id}`, { cache: "no-store" });
    setOpening(null);
    if (r.status === 401) return onUnauthorized();
    if (!r.ok) return setError("Could not open that paper.");
    setPaper(await r.json());
  };

  const sel = "rounded-md border border-white/10 bg-black/40 px-3 py-2 text-[13px] text-white";
  const answered: Answered | undefined = paper ? {
    studentName: `${paper.first_name} ${paper.last_name}`, studentId: paper.student_id, className: paper.class_section,
    answers: paper.answers ?? {}, startedAt: paper.started_at, submittedAt: paper.submitted_at, auto: paper.auto_submitted,
    score: rev.shown(paper.id) ? paper.score : null, maxScore: paper.max_score, attemptNo: paper.attempt_no,
  } : undefined;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search student or exam…"
          className="min-w-[180px] flex-1 rounded-md border border-white/10 bg-black/30 px-3 py-2 text-[13px] text-white outline-none focus:border-violet-400/60" />
        <select className={sel} value={exam} onChange={(e) => setExam(e.target.value)}>
          <option value="">All quizzes &amp; exams</option>{exams.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
        </select>
        <select className={sel} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Any status</option><option value="submitted">Handed in</option><option value="progress">In progress</option>
        </select>
        <select className={sel} value={cls} onChange={(e) => setCls(e.target.value)}>
          <option value="">All classes</option>{classes.map((c) => <option key={c}>{c}</option>)}
        </select>
        <RevealAllButton all={rev.all} onClick={rev.toggleAll} />
        {exam && <ResultsExport examId={exam} cls={cls || undefined} hidden={!rev.all} />}
      </div>
      {counts && (
        <div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            <Counter label={exam ? "Total students" : "Total (students × exams)"} value={counts.total} />
            <Counter label="Submitted" value={counts.submitted} tone="text-emerald-300" active={status === "submitted"} onClick={() => setStatus(status === "submitted" ? "" : "submitted")} />
            <Counter label="Not taken" value={counts.notTaken} tone="text-amber-300" />
            <Counter label="In progress" value={counts.inProgress} tone="text-sky-300" active={status === "progress"} onClick={() => setStatus(status === "progress" ? "" : "progress")} />
            <Counter label="Progress" value={counts.total ? `${Math.round((100 * counts.submitted) / counts.total)}%` : "—"} tone="text-violet-200"
              bar={counts.total ? counts.submitted / counts.total : 0} className="col-span-2 sm:col-span-1" />
          </div>
          <p className="mt-1.5 text-[11.5px] text-neutral-500">
            Based on the {exam ? "selected quiz/exam" : "quizzes & exams"}{cls ? `, class ${cls}` : ""}{q.trim() ? `, matching “${q.trim()}”` : ""}. Dropped-out students aren&rsquo;t counted.
          </p>
        </div>
      )}
      {error && <p className="text-[12.5px] text-rose-300">{error}</p>}
      {!rows ? (
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[680px] text-[13px]">
            <thead className="bg-white/[0.04] text-left text-[11px] uppercase tracking-widest text-neutral-500">
              <tr><th className="px-3 py-2.5">Student</th><th className="px-3 py-2.5">Quiz / exam</th><th className="px-3 py-2.5">Attempt</th>
                <th className="px-3 py-2.5 text-right">Score</th><th className="px-3 py-2.5">When</th><th className="px-3 py-2.5" /></tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((r) => (
                <tr key={r.id} onClick={() => openPaper(r)} className="cursor-pointer bg-white/[0.015] hover:bg-white/[0.05]">
                  <td className="px-3 py-2 text-white">{r.first_name} {r.last_name}
                    <span className="ml-2 font-mono text-[11px] text-neutral-500">{r.student_id}</span>
                    <span className="ml-2 font-mono text-[11px] text-neutral-500">{r.class_section}</span></td>
                  <td className="px-3 py-2 text-neutral-300"><KindPill kind={r.kind} /> <span className="ml-1">{r.title}</span></td>
                  <td className="px-3 py-2 text-neutral-400">#{r.attempt_no}</td>
                  <td className="px-3 py-2 text-right font-mono">
                    {r.submitted_at ? <ScoreCell score={r.score} max={r.max_score} shown={rev.shown(r.id)} onToggle={() => rev.toggle(r.id)} />
                      : <span className="rounded bg-amber-400/15 px-1.5 py-0.5 text-[11px] text-amber-300">In progress</span>}
                  </td>
                  <td className="px-3 py-2 text-[12px] text-neutral-500">{fmtDate(r.submitted_at ?? r.started_at)}{r.auto_submitted ? " · auto" : ""}</td>
                  <td className="px-3 py-2 text-right text-[12px] text-violet-300">{opening === r.id ? <Loader2 className="ml-auto h-3.5 w-3.5 animate-spin" /> : "View paper →"}</td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-neutral-500">No attempts yet. They appear here once students start a quiz or exam.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {paper && answered && (
        <ExamPaperPreview
          title={paper.title} kind={paper.kind} questions={paper.questions} points={paper.points_per_question}
          timeLimit={paper.time_limit_minutes} instructions={paper.instructions} defaultClass={paper.class_section}
          answered={answered} onClose={() => setPaper(null)}
        />
      )}
    </>
  );
}

export function TeacherSubmissionsTab() {
  const [view, setView] = useHash(["exams", "earlier"] as const, "exams"); // #exams · #earlier
  return (
    <>
      <div className="flex gap-1.5">
        {([["exams", "Quizzes & exams"], ["earlier", "Earlier quizzes & homework"]] as const).map(([v, label]) => (
          <button key={v} onClick={() => setView(v)}
            className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium ${view === v ? "border-violet-400/50 bg-violet-500/20 text-white" : "border-white/10 text-neutral-400 hover:text-white"}`}>
            {label}
          </button>
        ))}
      </div>
      {view === "exams" ? <ExamAttempts /> : <EarlierSubmissions />}
    </>
  );
}
