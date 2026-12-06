"use client";

// Teacher portal → one quiz/exam: write the questions, hand it out to classes,
// control when and how it can be taken, then watch the results come in.
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, BookOpen, Check, Copy, Eye, EyeOff, FileText, Loader2, Lock, Play, Plus, RotateCcw, Square, Trash2, Unlock, X,
} from "lucide-react";
import { SHIFTS, TEAMS, classCode } from "@/lib/classes";
import { useKickOut } from "../PortalShell";
import { ResultsExport } from "./ResultsExport";
import { ExamPaperPreview } from "./ExamPaperPreview";
import { Card, KindPill, StatusPill, fmtDate, fromLocalInput, inputCls, toLocalInput, type ExamStatus } from "./examUi";

type Q = { q: string; options: string[]; answer: number };
type Exam = {
  id: string; kind: "quiz" | "exam"; title: string; instructions: string; questions: Q[];
  points_per_question: number; status: ExamStatus; opens_at: string | null; closes_at: string | null;
  time_limit_minutes: number | null; max_attempts: number; shuffle: boolean;
  results_mode: "immediate" | "manual"; review_mode: "none" | "marked" | "answers"; results_released: boolean;
};
type Attempt = {
  id: string; attempt_no: number; started_at: string; deadline_at: string | null; submitted_at: string | null;
  auto_submitted: boolean; score: number | null; max_score: number | null; answered: number;
  student_uuid: string; student_id: string; first_name: string; last_name: string; class_section: string;
};
type Person = { student_uuid: string; student_id: string; first_name: string; last_name: string; class_section: string };
type Detail = { exam: Exam; classes: string[]; attempts: Attempt[]; roster: Person[] };

type Form = {
  title: string; kind: "quiz" | "exam"; instructions: string; points: number; timeLimit: string; maxAttempts: number;
  shuffle: boolean; resultsMode: "immediate" | "manual"; reviewMode: "none" | "marked" | "answers"; opensAt: string; closesAt: string;
  classes: string[]; questions: Q[];
};

const toForm = (d: Detail): Form => ({
  title: d.exam.title, kind: d.exam.kind, instructions: d.exam.instructions, points: d.exam.points_per_question,
  timeLimit: d.exam.time_limit_minutes ? String(d.exam.time_limit_minutes) : "", maxAttempts: d.exam.max_attempts,
  shuffle: d.exam.shuffle, resultsMode: d.exam.results_mode, reviewMode: d.exam.review_mode ?? "marked", opensAt: toLocalInput(d.exam.opens_at),
  closesAt: toLocalInput(d.exam.closes_at), classes: d.classes, questions: d.exam.questions,
});

const blankQ = (): Q => ({ q: "", options: ["", "", "", ""], answer: 0 });

export function TeacherExamEditor({ id, base }: { id: string; base: string }) {
  const kick = useKickOut();
  const router = useRouter();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [savedJson, setSavedJson] = useState("");
  const [showScores, setShowScores] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [bankOpen, setBankOpen] = useState(false);
  const [badQ, setBadQ] = useState<number | null>(null);
  const [paperOpen, setPaperOpen] = useState(false);
  const [classCounts, setClassCounts] = useState<Record<string, number>>({});

  const load = useCallback(async (initial: boolean) => {
    const r = await fetch(`/api/teacher/exams/${id}`, { cache: "no-store" });
    if (r.status === 401) return kick();
    if (!r.ok) return setMsg({ ok: false, text: "Could not load this exam." });
    const d: Detail = await r.json();
    setDetail(d);
    if (initial) {
      const f = toForm(d);
      setForm(f);
      setSavedJson(JSON.stringify(f));
    }
  }, [id, kick]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
    load(true);
    fetch("/api/teacher/students", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { students: [] }))
      .then((j: { students: { class_section: string }[] }) => {
        const c: Record<string, number> = {};
        for (const s of j.students ?? []) c[s.class_section] = (c[s.class_section] ?? 0) + 1;
        setClassCounts(c);
      })
      .catch(() => {});
  }, [load]);

  // Live results while students are taking it.
  const open = detail?.exam.status === "open";
  useEffect(() => {
    if (!open) return;
    const t = setInterval(() => !document.hidden && load(false), 10_000);
    return () => clearInterval(t);
  }, [open, load]);

  const dirty = !!form && JSON.stringify(form) !== savedJson;
  const hasAttempts = (detail?.attempts.length ?? 0) > 0;
  const locked = hasAttempts; // questions can't change once a student has started

  const payload = (f: Form, includeQuestions: boolean) => ({
    title: f.title, kind: f.kind, instructions: f.instructions, pointsPerQuestion: f.points,
    timeLimitMinutes: f.timeLimit === "" ? null : Number(f.timeLimit), maxAttempts: f.maxAttempts,
    shuffle: f.shuffle, resultsMode: f.resultsMode, reviewMode: f.reviewMode, opensAt: fromLocalInput(f.opensAt),
    closesAt: fromLocalInput(f.closesAt), classes: f.classes,
    ...(includeQuestions ? { questions: f.questions } : {}),
  });

  const patch = async (body: Record<string, unknown>, okText?: string): Promise<boolean> => {
    setBusy(true);
    setMsg(null);
    const r = await fetch(`/api/teacher/exams/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.status === 401) { kick(); return false; }
    if (!r.ok) { setMsg({ ok: false, text: j.error ?? "Could not save." }); return false; }
    if (okText) setMsg({ ok: true, text: okText });
    return true;
  };

  /** Questions the server would refuse, found here first so we can point at them. */
  const checkQuestions = (f: Form): { questions: Q[]; bad: number | null; why: string } => {
    // A question with nothing filled in at all is just a leftover placeholder: drop it.
    const kept = locked ? f.questions : f.questions.filter((q) => q.q.trim() || q.options.some((o) => o.trim()));
    for (let i = 0; i < kept.length; i++) {
      const q = kept[i];
      if (!q.q.trim()) return { questions: kept, bad: i, why: `Question ${i + 1} has no text. Type the question, or remove it.` };
      if (q.options.some((o) => !o.trim())) return { questions: kept, bad: i, why: `Question ${i + 1} has an empty answer choice. Fill it in or remove it (the ✕ next to it).` };
    }
    return { questions: kept, bad: null, why: "" };
  };

  const save = async () => {
    if (!form || !dirty) return true;
    const c = checkQuestions(form);
    setBadQ(c.bad);
    if (c.bad !== null) {
      setMsg({ ok: false, text: c.why });
      document.getElementById(`exam-q-${c.bad}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    const next = { ...form, questions: c.questions };
    if (!(await patch(payload(next, !locked), c.questions.length < form.questions.length ? "Saved. Empty questions were removed." : "Saved."))) return false;
    setForm(next);
    setSavedJson(JSON.stringify(next));
    await load(false);
    return true;
  };

  const setStatus = async (status: ExamStatus, okText: string) => {
    if (form && dirty && !(await save())) return;
    if (await patch({ status }, okText)) await load(false);
  };

  const upd = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const setQ = (i: number, fn: (q: Q) => Q) => setForm((f) => f && { ...f, questions: f.questions.map((q, j) => (j === i ? fn(q) : q)) });

  const duplicate = async () => {
    const r = await fetch("/api/teacher/exams", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ duplicateOf: id }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) router.push(`${base}/exams/${j.id}`);
    else setMsg({ ok: false, text: j.error ?? "Could not duplicate." });
  };

  const remove = async () => {
    const n = detail?.attempts.length ?? 0;
    if (!confirm(`Delete “${detail?.exam.title}”?${n ? `\n\nThis also deletes ${n} student attempt${n === 1 ? "" : "s"} and their scores.` : ""}\n\nThis can't be undone.`)) return;
    const r = await fetch(`/api/teacher/exams/${id}`, { method: "DELETE" });
    if (r.ok) router.push(`${base}/exams`);
    else setMsg({ ok: false, text: "Could not delete." });
  };

  const resetAttempt = async (a: Attempt) => {
    if (!confirm(`Reset ${a.first_name} ${a.last_name}'s attempt${a.submitted_at ? ` (score ${a.score}/${a.max_score})` : ""}?\n\nIt's deleted and they can take it again.`)) return;
    const r = await fetch(`/api/teacher/exams/${id}/attempts/${a.id}`, { method: "DELETE" });
    if (r.ok) { setMsg({ ok: true, text: "Attempt reset." }); await load(false); }
    else setMsg({ ok: false, text: "Could not reset." });
  };

  const printPdf = async () => {
    if (!detail) return;
    const { buildQuizPdf } = await import("@/lib/quiz-pdf");
    const e = detail.exam;
    const doc = await buildQuizPdf({
      title: e.title, tag: e.kind === "exam" ? "Exam" : "Quiz", points: e.points_per_question,
      questions: e.questions.map((q) => ({ q: q.q, options: q.options })),
    });
    doc.save(`${e.title.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "exam"}.pdf`);
  };

  const toggleClass = (c: string) => {
    if (!form) return;
    const has = form.classes.includes(c);
    upd("classes", has ? form.classes.filter((x) => x !== c) : [...form.classes.filter((x) => x !== "*"), c]);
  };

  const stats = useMemo(() => {
    const done = (detail?.attempts ?? []).filter((a) => a.submitted_at);
    const best = new Map<string, Attempt>();
    for (const a of done) {
      const cur = best.get(a.student_uuid);
      if (!cur || (a.score ?? 0) > (cur.score ?? 0)) best.set(a.student_uuid, a);
    }
    const scores = [...best.values()].map((a) => a.score ?? 0);
    const started = new Set((detail?.attempts ?? []).map((a) => a.student_uuid));
    return {
      submittedStudents: best.size,
      inProgress: (detail?.attempts ?? []).filter((a) => !a.submitted_at).length,
      avg: scores.length ? scores.reduce((x, y) => x + y, 0) / scores.length : null,
      hi: scores.length ? Math.max(...scores) : null,
      lo: scores.length ? Math.min(...scores) : null,
      notStarted: (detail?.roster ?? []).filter((p) => !started.has(p.student_uuid)),
    };
  }, [detail]);

  if (!detail || !form) {
    return msg ? <p className="text-[13px] text-rose-300">{msg.text}</p> : <Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />;
  }
  const e = detail.exam;
  const maxScore = form.questions.length * form.points;
  const all = form.classes.includes("*");
  // Classes beyond the first four teams: show those that have students (or are already picked).
  const otherClasses = [...new Set([...Object.keys(classCounts), ...form.classes])]
    .filter((c) => /^T[1-9]-S[1-3]$/.test(c) && Number(c[1]) > 4)
    .sort();

  return (
    <>
      <Link href={`${base}/exams`} className="inline-flex items-center gap-1 text-[12.5px] text-neutral-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" /> All quizzes &amp; exams
      </Link>

      {/* ── Control bar ─────────────────────────────────────────── */}
      <Card className="sticky top-[88px] z-20 !bg-[#0d111a]/95 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          <KindPill kind={e.kind} />
          <StatusPill status={e.status} />
          <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-white">{form.title || "Untitled"}</span>
          {dirty && (
            <button onClick={save} disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/60 bg-violet-500/30 px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-violet-500/45 disabled:opacity-50">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Save changes
            </button>
          )}
          {e.status !== "open" && (
            <button onClick={() => setStatus("open", e.status === "closed" ? "Reopened — students can take it again." : "It's open. Students in the chosen classes can now start it.")} disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-4 py-1.5 text-[12.5px] font-semibold text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-50">
              <Play className="h-3.5 w-3.5" /> {e.status === "closed" ? "Reopen" : "Open for students"}
            </button>
          )}
          {e.status === "open" && (
            <button onClick={() => confirm("Close it now?\n\nAnyone still taking it is handed in with the answers they have saved. No one can start it.") && setStatus("closed", "Closed. Unfinished attempts were handed in.")} disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/50 bg-rose-500/20 px-4 py-1.5 text-[12.5px] font-semibold text-rose-100 hover:bg-rose-500/30 disabled:opacity-50">
              <Square className="h-3.5 w-3.5" /> Close now
            </button>
          )}
        </div>
        {msg && <p className={`mt-2 text-[12.5px] ${msg.ok ? "text-emerald-300" : "text-rose-300"}`}>{msg.text}</p>}
        {e.status === "open" && <p className="mt-2 text-[12px] text-neutral-400">Live: {stats.inProgress} taking it now · {stats.submittedStudents} of {detail.roster.length} students have handed in.</p>}
      </Card>

      {/* ── Details & rules ─────────────────────────────────────── */}
      <Card>
        <h2 className="mb-3 text-[14px] font-semibold text-white">Details &amp; rules</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-[12px] font-medium text-neutral-300 sm:col-span-2">Title
            <input value={form.title} onChange={(ev) => upd("title", ev.target.value)} maxLength={200} className={`${inputCls} mt-1`} />
          </label>
          <label className="block text-[12px] font-medium text-neutral-300">Type
            <select value={form.kind} onChange={(ev) => upd("kind", ev.target.value as "quiz" | "exam")} className={`${inputCls} mt-1`}>
              <option value="quiz">Quiz</option><option value="exam">Exam</option>
            </select>
          </label>
          <label className="block text-[12px] font-medium text-neutral-300">Points per question
            <input type="number" min={1} max={100} value={form.points} onChange={(ev) => upd("points", Number(ev.target.value) || 1)} disabled={locked} className={`${inputCls} mt-1 disabled:opacity-50`} />
          </label>
          <label className="block text-[12px] font-medium text-neutral-300 sm:col-span-2">Instructions shown to students <span className="text-neutral-500">(optional)</span>
            <textarea value={form.instructions} onChange={(ev) => upd("instructions", ev.target.value)} rows={2} maxLength={4000} className={`${inputCls} mt-1`} placeholder="e.g. Closed book. One attempt. Answer every question." />
          </label>
          <label className="block text-[12px] font-medium text-neutral-300">Time limit (minutes)
            <input type="number" min={1} max={600} value={form.timeLimit} placeholder="No limit" onChange={(ev) => upd("timeLimit", ev.target.value)} className={`${inputCls} mt-1`} />
          </label>
          <label className="block text-[12px] font-medium text-neutral-300">Attempts allowed per student
            <input type="number" min={1} max={20} value={form.maxAttempts} onChange={(ev) => upd("maxAttempts", Number(ev.target.value) || 1)} className={`${inputCls} mt-1`} />
          </label>
          <label className="block text-[12px] font-medium text-neutral-300">Opens at <span className="text-neutral-500">(blank = when you open it)</span>
            <input type="datetime-local" value={form.opensAt} onChange={(ev) => upd("opensAt", ev.target.value)} className={`${inputCls} mt-1`} />
          </label>
          <label className="block text-[12px] font-medium text-neutral-300">Closes at <span className="text-neutral-500">(blank = until you close it)</span>
            <input type="datetime-local" value={form.closesAt} onChange={(ev) => upd("closesAt", ev.target.value)} className={`${inputCls} mt-1`} />
          </label>
          <label className="flex items-start gap-2 text-[12.5px] text-neutral-200 sm:col-span-2">
            <input type="checkbox" checked={form.shuffle} onChange={(ev) => upd("shuffle", ev.target.checked)} className="mt-0.5" />
            <span>Shuffle questions and answer choices for each student <span className="text-neutral-500">— neighbours see different orders.</span></span>
          </label>
          <label className="block text-[12px] font-medium text-neutral-300 sm:col-span-2">Results
            <select value={form.resultsMode} onChange={(ev) => upd("resultsMode", ev.target.value as "immediate" | "manual")} className={`${inputCls} mt-1`}>
              <option value="manual">Hide scores until I release them</option>
              <option value="immediate">Show each student their score right after they hand in</option>
            </select>
          </label>
          <label className="block text-[12px] font-medium text-neutral-300 sm:col-span-2">After handing in, students can
            <select value={form.reviewMode} onChange={(ev) => upd("reviewMode", ev.target.value as "none" | "marked" | "answers")} className={`${inputCls} mt-1`}>
              <option value="none">Not open their paper (score only, once released)</option>
              <option value="marked">Open their own paper right away. Marks and score appear once you release scores; correct answers stay hidden</option>
              <option value="answers">Same, and see the correct answers (only after you close it and release scores)</option>
            </select>
            <span className="mt-1 block text-[11.5px] font-normal text-neutral-500">
              Classes sit on different days, so correct answers are never shown while it&rsquo;s still open.
            </span>
          </label>
        </div>
        <p className="mt-3 text-[12px] text-neutral-500">
          The time limit and the closing time both apply: an attempt ends at whichever comes first, and is handed in automatically with the answers saved so far.
        </p>
      </Card>

      {/* ── Distribute ──────────────────────────────────────────── */}
      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[14px] font-semibold text-white">Hand out to</h2>
          <span className="text-[12px] text-neutral-400">{all ? "Every student" : form.classes.length ? `${form.classes.length} class${form.classes.length === 1 ? "" : "es"} · ${form.classes.reduce((n, c) => n + (classCounts[c] ?? 0), 0)} students` : "Nobody yet"}</span>
        </div>
        <label className="mb-3 flex items-center gap-2 text-[13px] text-neutral-200">
          <input type="checkbox" checked={all} onChange={(ev) => upd("classes", ev.target.checked ? ["*"] : [])} /> All students
        </label>
        <div className={`grid gap-2 ${all ? "pointer-events-none opacity-40" : ""}`}>
          {TEAMS.slice(0, 4).map((t) => (
            <div key={t} className="flex flex-wrap items-center gap-2">
              <span className="w-14 text-[12px] text-neutral-500">Team {t}</span>
              {SHIFTS.map((sh) => {
                const c = classCode(t, sh.n);
                const on = form.classes.includes(c);
                return (
                  <button key={c} type="button" onClick={() => toggleClass(c)} title={`${sh.day} ${sh.time}`}
                    className={`rounded-full border px-3 py-1 font-mono text-[12px] transition-colors ${
                      on ? "border-violet-400/60 bg-violet-500/25 text-white" : "border-white/10 text-neutral-400 hover:text-white"
                    }`}>
                    {c} <span className="font-sans text-[11px] text-neutral-500">· {classCounts[c] ?? 0}</span>
                  </button>
                );
              })}
            </div>
          ))}
          {otherClasses.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-14 text-[12px] text-neutral-500">More</span>
              {otherClasses.map((c) => (
                <button key={c} type="button" onClick={() => toggleClass(c)}
                  className={`rounded-full border px-3 py-1 font-mono text-[12px] ${form.classes.includes(c) ? "border-violet-400/60 bg-violet-500/25 text-white" : "border-white/10 text-neutral-400"}`}>
                  {c} <span className="font-sans text-[11px] text-neutral-500">· {classCounts[c] ?? 0}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <p className="mt-3 text-[12px] text-neutral-500">The number is how many registered students are in that class. Students only see it while it&rsquo;s Open.</p>
      </Card>

      {/* ── Questions ───────────────────────────────────────────── */}
      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="text-[14px] font-semibold text-white">Questions <span className="font-normal text-neutral-400">· {form.questions.length} · {maxScore} pts</span></h2>
          <span className="flex-1" />
          <button onClick={() => setPaperOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1.5 text-[12px] font-semibold text-amber-100 hover:bg-amber-400/25">
            <Eye className="h-3.5 w-3.5" /> Preview paper
          </button>
          <button onClick={printPdf} disabled={!form.questions.length || dirty} title={dirty ? "Save first" : "Printable paper copy"}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[12px] text-neutral-200 hover:bg-white/10 disabled:opacity-40">
            <FileText className="h-3.5 w-3.5" /> Print / PDF
          </button>
          {!locked && (
            <>
              <button onClick={() => setBankOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-[12px] font-semibold text-sky-100 hover:bg-sky-500/25">
                <BookOpen className="h-3.5 w-3.5" /> From question bank
              </button>
              <button onClick={() => setForm((f) => f && { ...f, questions: [...f.questions, blankQ()] })}
                className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/20 px-3 py-1.5 text-[12px] font-semibold text-violet-100 hover:bg-violet-500/30">
                <Plus className="h-3.5 w-3.5" /> Write a question
              </button>
            </>
          )}
        </div>
        {locked && (
          <p className="mb-3 flex items-start gap-2 rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[12.5px] text-amber-200">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Students have started this, so the questions and points are locked to keep every score fair. To change them, duplicate it and hand out the copy.
          </p>
        )}
        <ol className="space-y-3">
          {form.questions.map((q, i) => (
            <li key={i} id={`exam-q-${i}`} className={`rounded-xl border bg-black/20 p-3 ${badQ === i ? "border-rose-400/70" : "border-white/10"}`}>
              <div className="flex items-start gap-2">
                <span className="mt-1.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/10 font-mono text-[11px] text-neutral-300">{i + 1}</span>
                <textarea value={q.q} disabled={locked} rows={2} placeholder="Question"
                  onChange={(ev) => { setBadQ(null); setQ(i, (x) => ({ ...x, q: ev.target.value })); }} className={`${inputCls} disabled:opacity-60`} />
                {!locked && (
                  <button onClick={() => setForm((f) => f && { ...f, questions: f.questions.filter((_, j) => j !== i) })}
                    className="mt-1 text-neutral-500 hover:text-rose-300" aria-label="Remove question"><Trash2 className="h-4 w-4" /></button>
                )}
              </div>
              <div className="mt-2 space-y-1.5 pl-8">
                {q.options.map((o, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <button type="button" disabled={locked} onClick={() => setQ(i, (x) => ({ ...x, answer: oi }))}
                      title="Mark as the correct answer"
                      className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10.5px] font-bold ${
                        q.answer === oi ? "border-emerald-400 bg-emerald-400/25 text-emerald-100" : "border-white/20 text-neutral-400 hover:border-white/40"
                      }`}>
                      {"ABCDEF"[oi]}
                    </button>
                    <input value={o} disabled={locked} placeholder={`Option ${"ABCDEF"[oi]}`}
                      onChange={(ev) => setQ(i, (x) => ({ ...x, options: x.options.map((y, k) => (k === oi ? ev.target.value : y)) }))}
                      className={`${inputCls} py-1.5 disabled:opacity-60`} />
                    {!locked && q.options.length > 2 && (
                      <button onClick={() => setQ(i, (x) => ({ ...x, options: x.options.filter((_, k) => k !== oi), answer: x.answer === oi ? 0 : x.answer > oi ? x.answer - 1 : x.answer }))}
                        className="text-neutral-600 hover:text-rose-300" aria-label="Remove option"><X className="h-3.5 w-3.5" /></button>
                    )}
                  </div>
                ))}
                {!locked && q.options.length < 6 && (
                  <button onClick={() => setQ(i, (x) => ({ ...x, options: [...x.options, ""] }))} className="text-[11.5px] text-violet-300 hover:text-violet-200">+ Add option</button>
                )}
                <p className="text-[11px] text-neutral-500">Click a letter to mark the correct answer (green).</p>
              </div>
            </li>
          ))}
          {form.questions.length === 0 && <p className="py-4 text-center text-[13px] text-neutral-500">No questions yet.</p>}
        </ol>
      </Card>

      {/* ── Results ─────────────────────────────────────────────── */}
      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="text-[14px] font-semibold text-white">Results</h2>
          <span className="flex-1" />
          {e.results_mode === "manual" && (
            <button onClick={async () => { if (await patch({ resultsReleased: !e.results_released }, e.results_released ? "Scores hidden from students." : "Scores released to students.")) await load(false); }} disabled={busy}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold disabled:opacity-50 ${
                e.results_released ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-100" : "border-amber-400/50 bg-amber-400/15 text-amber-100"
              }`}>
              {e.results_released ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              {e.results_released ? "Scores released — hide" : "Release scores to students"}
            </button>
          )}
          <button onClick={() => setShowScores((v) => !v)} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[12px] text-neutral-200 hover:bg-white/10">
            {showScores ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} {showScores ? "Hide scores" : "Show scores"}
          </button>
          <ResultsExport examId={id} hidden={!showScores} />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Handed in" value={`${stats.submittedStudents}/${detail.roster.length}`} />
          <Stat label="Average" value={stats.avg === null ? "—" : showScores ? `${stats.avg.toFixed(1)}` : "**"} sub={`of ${e.questions.length * e.points_per_question}`} />
          <Stat label="Highest" value={stats.hi === null ? "—" : showScores ? String(stats.hi) : "**"} />
          <Stat label="Lowest" value={stats.lo === null ? "—" : showScores ? String(stats.lo) : "**"} />
        </div>

        {detail.attempts.length > 0 && (
          <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[620px] text-[13px]">
              <thead className="bg-white/[0.04] text-left text-[11px] uppercase tracking-widest text-neutral-500">
                <tr><th className="px-3 py-2">Student</th><th className="px-3 py-2">Class</th><th className="px-3 py-2">Attempt</th><th className="px-3 py-2">Status</th><th className="px-3 py-2 text-right">Score</th><th className="px-3 py-2" /></tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {detail.attempts.map((a) => (
                  <tr key={a.id} className="bg-white/[0.015]">
                    <td className="px-3 py-2 text-white">{a.first_name} {a.last_name} <span className="ml-1 font-mono text-[11px] text-neutral-500">{a.student_id}</span></td>
                    <td className="px-3 py-2 font-mono text-[12px] text-neutral-300">{a.class_section}</td>
                    <td className="px-3 py-2 text-neutral-400">#{a.attempt_no}</td>
                    <td className="px-3 py-2 text-[12px]">
                      {a.submitted_at
                        ? <span className="text-emerald-300">Handed in {fmtDate(a.submitted_at)}{a.auto_submitted ? " (auto)" : ""}</span>
                        : <span className="text-amber-300">In progress · {a.answered}/{e.questions.length} answered</span>}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-violet-200">{a.submitted_at ? <>{showScores ? a.score : <span className="tracking-widest">**</span>}<span className="text-neutral-500">/{a.max_score}</span></> : "—"}</td>
                    <td className="px-3 py-2 text-right">
                      <button onClick={() => resetAttempt(a)} title="Delete this attempt so the student can retake" className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11.5px] text-neutral-300 hover:bg-white/10">
                        <RotateCcw className="h-3 w-3" /> Reset
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {stats.notStarted.length > 0 && (
          <details className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3">
            <summary className="cursor-pointer text-[13px] text-neutral-300">{stats.notStarted.length} assigned student{stats.notStarted.length === 1 ? " hasn't" : "s haven't"} started</summary>
            <ul className="mt-2 grid gap-x-4 gap-y-1 text-[12.5px] text-neutral-400 sm:grid-cols-2">
              {stats.notStarted.map((p) => <li key={p.student_uuid}>{p.first_name} {p.last_name} <span className="font-mono text-[11px] text-neutral-600">{p.class_section}</span></li>)}
            </ul>
          </details>
        )}
        {detail.attempts.length === 0 && stats.notStarted.length === 0 && <p className="mt-4 text-[13px] text-neutral-500">No attempts yet.</p>}
      </Card>

      {/* ── Danger zone ─────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2">
        <button onClick={duplicate} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[12px] text-neutral-200 hover:bg-white/10">
          <Copy className="h-3.5 w-3.5" /> Duplicate
        </button>
        {e.status === "open" && !hasAttempts && (
          <button onClick={() => setStatus("draft", "Back to draft. Students no longer see it.")} className="rounded-full border border-white/15 px-3 py-1.5 text-[12px] text-neutral-200 hover:bg-white/10">Unpublish (back to draft)</button>
        )}
        <button onClick={remove} className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 px-3 py-1.5 text-[12px] text-rose-300 hover:bg-rose-500/10">
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
      </div>

      {paperOpen && (
        <ExamPaperPreview
          title={form.title}
          kind={form.kind}
          questions={form.questions}
          points={form.points}
          timeLimit={form.timeLimit === "" ? null : Number(form.timeLimit)}
          instructions={form.instructions}
          defaultClass={form.classes.length === 1 && form.classes[0] !== "*" ? form.classes[0] : ""}
          onClose={() => setPaperOpen(false)}
        />
      )}

      {bankOpen && (
        <BankDialog
          onClose={() => setBankOpen(false)}
          onAdd={(qs) => { setForm((f) => f && { ...f, questions: [...f.questions, ...qs] }); setBankOpen(false); }}
        />
      )}
    </>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2">
      <div className="text-[10.5px] uppercase tracking-widest text-neutral-500">{label}</div>
      <div className="text-lg font-bold text-white">{value} {sub && <span className="text-[11.5px] font-normal text-neutral-500">{sub}</span>}</div>
    </div>
  );
}

type Chapter = { key: string; number: string; title: string; questions: Q[] };

function BankDialog({ onClose, onAdd }: { onClose: () => void; onAdd: (qs: Q[]) => void }) {
  const [chapters, setChapters] = useState<Chapter[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [openKey, setOpenKey] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/teacher/question-bank", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setChapters(j.chapters ?? []))
      .catch(() => setChapters([]));
  }, []);

  const id = (c: Chapter, i: number) => `${c.key}:${i}`;
  const toggle = (k: string) => setPicked((p) => { const n = new Set(p); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const toggleChapter = (c: Chapter) => setPicked((p) => {
    const n = new Set(p);
    const all = c.questions.every((_, i) => n.has(id(c, i)));
    c.questions.forEach((_, i) => (all ? n.delete(id(c, i)) : n.add(id(c, i))));
    return n;
  });
  const add = () => {
    const out: Q[] = [];
    for (const c of chapters ?? []) c.questions.forEach((q, i) => picked.has(id(c, i)) && out.push({ q: q.q, options: [...q.options], answer: q.answer }));
    onAdd(out);
  };

  return (
    <div className="fixed inset-0 z-[200] grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <div onClick={(ev) => ev.stopPropagation()} className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-white/10 bg-[#0d111a] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <h3 className="text-[15px] font-semibold text-white">Question bank</h3>
          <button onClick={onClose} className="text-neutral-400 hover:text-white" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {!chapters ? <Loader2 className="mx-auto h-5 w-5 animate-spin text-neutral-400" /> : chapters.map((c) => {
            const n = c.questions.filter((_, i) => picked.has(id(c, i))).length;
            return (
              <div key={c.key} className="rounded-xl border border-white/10 bg-white/[0.02]">
                <div className="flex items-center gap-2 px-3 py-2">
                  <input type="checkbox" checked={n === c.questions.length} ref={(el) => { if (el) el.indeterminate = n > 0 && n < c.questions.length; }} onChange={() => toggleChapter(c)} aria-label={`Select all of chapter ${c.number}`} />
                  <button onClick={() => setOpenKey(openKey === c.key ? null : c.key)} className="flex-1 text-left text-[13px] text-white">
                    <span className="font-mono text-[11px] text-neutral-500">Ch {c.number}</span> {c.title}
                    <span className="ml-2 text-[11.5px] text-neutral-500">{n ? `${n} selected · ` : ""}{c.questions.length} questions</span>
                  </button>
                </div>
                {openKey === c.key && (
                  <ul className="divide-y divide-white/5 border-t border-white/10">
                    {c.questions.map((q, i) => (
                      <li key={i} className="flex items-start gap-2 px-3 py-2 text-[12.5px] text-neutral-300">
                        <input type="checkbox" className="mt-0.5" checked={picked.has(id(c, i))} onChange={() => toggle(id(c, i))} />
                        <span>{q.q}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/10 px-5 py-3">
          <span className="text-[12.5px] text-neutral-400">{picked.size} selected</span>
          <button onClick={add} disabled={!picked.size}
            className="rounded-full border border-violet-400/50 bg-violet-500/25 px-4 py-1.5 text-[13px] font-semibold text-violet-100 hover:bg-violet-500/35 disabled:opacity-50">
            Add to this exam
          </button>
        </div>
      </div>
    </div>
  );
}
