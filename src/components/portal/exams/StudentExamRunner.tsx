"use client";

// Take one quiz/exam. The server owns the clock and the answer key: this page
// just shows the questions, autosaves what the student picks, and hands in.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Clock, Loader2, Send } from "lucide-react";
import { PortalShell } from "../PortalShell";
import { useStudentIdentity } from "@/lib/lms-client";
import { Card, KindPill, fmtDate } from "./examUi";
import { ExamPaperPreview, type Answered } from "./ExamPaperPreview";

type View = {
  exam: {
    id: string; kind: "quiz" | "exam"; title: string; instructions: string; status: string;
    opensAt: string | null; closesAt: string | null; timeLimitMinutes: number | null; maxAttempts: number;
    questionCount: number; pointsPerQuestion: number; maxScore: number;
  };
  attempts: { attemptNo: number; submittedAt: string; autoSubmitted: boolean; reviewable: boolean; score: number | null; maxScore: number | null }[];
  resultsPending: boolean;
  blocker: string | null;
  serverNow: string;
  active: null | {
    attemptNo: number; startedAt: string; deadlineAt: string | null;
    questions: { q: string; options: string[] }[]; answers: (number | null)[];
  };
};

const fmtClock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return `${h ? `${h}:` : ""}${String(m).padStart(h ? 2 : 1, "0")}:${String(x).padStart(2, "0")}`;
};

export function StudentExamRunner({ id }: { id: string }) {
  const { student, viewAs } = useStudentIdentity();
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [busy, setBusy] = useState(false);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [left, setLeft] = useState<number | null>(null);
  const offset = useRef(0); // serverNow − clientNow
  const answersRef = useRef<(number | null)[]>([]);
  const dirtyRef = useRef(false);
  const submitting = useRef(false);
  const [paper, setPaper] = useState<null | {
    title: string; kind: "quiz" | "exam"; points: number; timeLimit: number | null; instructions: string;
    questions: { q: string; options: string[]; answer: number }[]; revealKey: boolean; unmarked: boolean; correct: Record<string, boolean>;
    student: { id: string; name: string; className: string };
    attempt: { attemptNo: number; answers: Record<string, number>; startedAt: string; submittedAt: string | null; auto: boolean; score: number | null; maxScore: number | null };
  }>(null);
  const [opening, setOpening] = useState<number | null>(null);

  const openPaper = async (no: number) => {
    setOpening(no);
    setError(null);
    const r = await fetch(`/api/student/exams/${id}/paper?attempt=${no}`, { cache: "no-store" });
    const j = await r.json().catch(() => ({}));
    setOpening(null);
    if (!r.ok) return setError(j.error ?? "Could not open your paper.");
    setPaper(j);
  };

  const apply = useCallback((v: View) => {
    offset.current = new Date(v.serverNow).getTime() - Date.now();
    setView(v);
    const a = v.active?.answers ?? [];
    setAnswers(a);
    answersRef.current = a;
    dirtyRef.current = false;
  }, []);

  useEffect(() => {
    let alive = true;
    fetch(`/api/student/exams/${id}`, { cache: "no-store" })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!alive) return;
        if (!r.ok) return setError(r.status === 404 ? "This isn't available to you." : j.error ?? "Could not load it.");
        apply(j);
      })
      .catch(() => alive && setError("Could not load it."));
    return () => {
      alive = false;
    };
  }, [id, apply]);

  const post = useCallback(async (body: Record<string, unknown>) => {
    const r = await fetch(`/api/student/exams/${id}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    return { ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) };
  }, [id]);

  const start = async () => {
    if (viewAs && !confirm(`You are acting as ${student ? `${student.firstName} ${student.lastName}` : "this student"}. Starting uses one of their attempts. Start now?`)) return;
    setBusy(true);
    setError(null);
    const r = await post({ action: "start" });
    setBusy(false);
    if (r.ok) apply(r.j);
    else setError(r.j.error ?? "Could not start.");
  };

  const reload = useCallback(async () => {
    const r = await fetch(`/api/student/exams/${id}`, { cache: "no-store" });
    if (r.ok) apply(await r.json());
  }, [id, apply]);

  const submit = useCallback(async (auto = false) => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    const r = await post({ action: "submit", answers: answersRef.current });
    setBusy(false);
    submitting.current = false;
    if (r.ok) apply(r.j);
    else if (r.status === 409) { setError(r.j.error ?? "Time is up."); await reload(); }
    else setError(auto ? "Time is up but your answers couldn't be sent. Check your connection." : r.j.error ?? "Could not hand in. Try again.");
  }, [post, apply, reload]);

  // Pick an answer → autosave shortly after.
  const pick = (qi: number, oi: number) => {
    setAnswers((cur) => {
      const n = [...cur];
      while (n.length <= qi) n.push(null);
      n[qi] = oi;
      answersRef.current = n;
      return n;
    });
    dirtyRef.current = true;
    setSaveState("saving");
  };
  useEffect(() => {
    if (!view?.active) return;
    const t = setInterval(async () => {
      if (!dirtyRef.current) return;
      dirtyRef.current = false;
      const r = await post({ action: "save", answers: answersRef.current });
      if (r.ok) setSaveState("saved");
      else { dirtyRef.current = true; setSaveState("error"); }
    }, 1500);
    return () => clearInterval(t);
  }, [view?.active, post]);

  // Countdown from the server's clock; hand in automatically at zero.
  const deadline = view?.active?.deadlineAt ?? null;
  useEffect(() => {
    if (!deadline) return;
    const end = new Date(deadline).getTime();
    const tick = () => {
      const ms = end - (Date.now() + offset.current);
      setLeft(ms);
      if (ms <= 0) submit(true);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [deadline, submit]);

  const label = student ? `${student.firstName} ${student.lastName}` : undefined;
  const Back = (
    <Link href="/student#exams" className="inline-flex items-center gap-1 text-[12.5px] text-neutral-400 hover:text-white">
      <ArrowLeft className="h-3.5 w-3.5" /> Back to my exams
    </Link>
  );

  if (error && !view) return <PortalShell kind="student" userLabel={label}>{Back}<p className="text-[13px] text-rose-300">{error}</p></PortalShell>;
  if (!view) return <PortalShell kind="student" userLabel={label}><Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" /></PortalShell>;

  const { exam, active } = view;
  const total = exam.questionCount;
  const answered = answers.filter((a) => a !== null && a !== undefined).length;

  return (
    <PortalShell kind="student" userLabel={label}>
      {Back}
      <div className="flex flex-wrap items-center gap-2">
        <KindPill kind={exam.kind} />
        <h1 className="text-xl font-bold text-white">{exam.title}</h1>
      </div>
      {viewAs && <p className="rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[12.5px] text-amber-200">You are acting as this student. Starting, answering and handing in are saved on their account.</p>}
      {error && <p className="rounded-md border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-[12.5px] text-rose-200">{error}</p>}

      {active ? (
        <>
          <div className="sticky top-[52px] z-20 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0d111a]/95 px-4 py-2.5 backdrop-blur">
            <span className="text-[13px] text-neutral-300">{answered}/{total} answered
              <span className={`ml-3 text-[11.5px] ${saveState === "error" ? "text-rose-300" : "text-neutral-500"}`}>
                {saveState === "saving" ? "Saving…" : saveState === "error" ? "Not saved — check your connection" : "Saved"}
              </span>
            </span>
            {left !== null && (
              <span className={`inline-flex items-center gap-1.5 font-mono text-[15px] font-bold ${left < 60_000 ? "text-rose-300" : "text-white"}`}>
                <Clock className="h-4 w-4" /> {fmtClock(left)}
              </span>
            )}
          </div>
          {exam.instructions && <p className="whitespace-pre-line text-[13px] text-neutral-300">{exam.instructions}</p>}
          <ol className="space-y-4">
            {active.questions.map((q, qi) => (
              <li key={qi} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex gap-3">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/10 font-mono text-[12px] text-neutral-300">{qi + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14.5px] font-medium leading-snug text-white">{q.q}</p>
                    <div className="mt-3 grid gap-2">
                      {q.options.map((o, oi) => {
                        const on = answers[qi] === oi;
                        return (
                          <button key={oi} type="button" onClick={() => pick(qi, oi)}
                            className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-left text-[13.5px] transition-colors ${
                              on ? "border-brand-400/60 bg-brand-500/20 text-white" : "border-white/10 bg-white/[0.02] text-neutral-300 hover:border-white/25"
                            }`}>
                            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-current text-[10px] font-bold">{"ABCDEF"[oi]}</span>
                            <span className="flex-1">{o}</span>
                            {on && <Check className="h-4 w-4 shrink-0 text-brand-200" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          {(
            <button
              disabled={busy}
              onClick={() => {
                const blank = total - answered;
                if (blank > 0 && !confirm(`${blank} question${blank === 1 ? " is" : "s are"} still blank. Hand in anyway?`)) return;
                if (blank === 0 && !confirm("Hand in your answers? You can't change them after this.")) return;
                submit();
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-brand-400/60 bg-brand-500/30 px-5 py-3 text-[14px] font-semibold text-white hover:bg-brand-500/45 disabled:opacity-50">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Hand in
            </button>
          )}
        </>
      ) : (
        <>
          <Card>
            <dl className="grid gap-x-6 gap-y-1.5 text-[13px] sm:grid-cols-2">
              <Row k="Questions" v={`${total} · ${exam.maxScore} points`} />
              <Row k="Time limit" v={exam.timeLimitMinutes ? `${exam.timeLimitMinutes} minutes` : "None"} />
              <Row k="Attempts" v={`${view.attempts.length} of ${exam.maxAttempts} used`} />
              {exam.closesAt && <Row k="Closes" v={fmtDate(exam.closesAt)} />}
            </dl>
            {exam.instructions && <p className="mt-3 whitespace-pre-line text-[13px] text-neutral-300">{exam.instructions}</p>}
            {exam.timeLimitMinutes && <p className="mt-3 text-[12px] text-amber-300">The clock starts when you press Start and keeps running even if you leave the page.</p>}
          </Card>

          {view.attempts.length > 0 && (
            <Card>
              <h2 className="mb-2 text-[14px] font-semibold text-white">Your attempts</h2>
              <ul className="divide-y divide-white/10 text-[13px]">
                {view.attempts.map((a) => (
                  <li key={a.attemptNo} className="flex items-center justify-between py-2">
                    <span className="text-neutral-300">Attempt {a.attemptNo} <span className="text-[11.5px] text-neutral-500">· {fmtDate(a.submittedAt)}{a.autoSubmitted ? " · handed in automatically" : ""}</span></span>
                    <span className="flex items-center gap-3">
                      {a.reviewable && (
                        <button onClick={() => openPaper(a.attemptNo)} disabled={opening !== null}
                          className="rounded-full border border-brand-400/40 bg-brand-500/15 px-3 py-1 text-[12px] font-semibold text-brand-100 hover:bg-brand-500/25 disabled:opacity-50">
                          {opening === a.attemptNo ? "Opening…" : "View my paper"}
                        </button>
                      )}
                      <span className="font-mono font-semibold text-brand-200">{a.score !== null ? `${a.score}/${a.maxScore}` : "Handed in"}</span>
                    </span>
                  </li>
                ))}
              </ul>
              {view.resultsPending && <p className="mt-2 text-[12.5px] text-amber-300">Your teacher will release the scores later.</p>}
            </Card>
          )}

          {!view.blocker && (
            <button onClick={start} disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/25 px-5 py-3 text-[14px] font-semibold text-emerald-50 hover:bg-emerald-500/35 disabled:opacity-50">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {view.attempts.length ? "Start another attempt" : "Start"}
            </button>
          )}
          {view.blocker && <p className="text-[13px] text-neutral-400">{view.blocker}</p>}
        </>
      )}
      {paper && (
        <ExamPaperPreview
          title={paper.title} kind={paper.kind} questions={paper.questions} points={paper.points}
          timeLimit={paper.timeLimit} instructions={paper.instructions} defaultClass={paper.student.className}
          answered={{
            studentName: paper.student.name, studentId: paper.student.id, className: paper.student.className,
            answers: paper.attempt.answers, startedAt: paper.attempt.startedAt, submittedAt: paper.attempt.submittedAt,
            auto: paper.attempt.auto, score: paper.attempt.score, maxScore: paper.attempt.maxScore,
            attemptNo: paper.attempt.attemptNo, correct: paper.correct, revealKey: paper.revealKey, unmarked: paper.unmarked, self: true,
          } satisfies Answered}
          onClose={() => setPaper(null)}
        />
      )}
    </PortalShell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between gap-3"><dt className="text-neutral-500">{k}</dt><dd className="text-neutral-200">{v}</dd></div>;
}
