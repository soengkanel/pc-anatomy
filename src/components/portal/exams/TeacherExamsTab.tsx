"use client";

// Teacher portal → Exams: every quiz/exam the teacher has made, with how far
// along each one is, and a quick way to make a new one.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, Loader2, Plus, Trash2, Users } from "lucide-react";
import { useKickOut } from "../PortalShell";
import { Card, KindPill, StatusPill, fmtDate, inputCls, type ExamStatus } from "./examUi";

type Row = {
  id: string;
  kind: "quiz" | "exam";
  title: string;
  status: ExamStatus;
  opens_at: string | null;
  closes_at: string | null;
  time_limit_minutes: number | null;
  results_mode: "immediate" | "manual";
  results_released: boolean;
  updated_at: string;
  question_count: number;
  max_score: number;
  classes: string[];
  submitted: number;
  in_progress: number;
  avg_score: string | null;
};

export function TeacherExamsTab({ base }: { base: string }) {
  const kick = useKickOut();
  const router = useRouter();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<"quiz" | "exam">("quiz");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | ExamStatus>("all");

  useEffect(() => {
    let alive = true;
    fetch("/api/teacher/exams", { cache: "no-store" }).then(async (r) => {
      if (r.status === 401) return kick();
      const j = await r.json();
      if (alive) setRows(j.exams ?? []);
    });
    return () => {
      alive = false;
    };
  }, [kick]);

  const remove = async (r: Row) => {
    const n = r.submitted + r.in_progress;
    if (!confirm(`Delete “${r.title}”?${n ? `\n\nThis also deletes ${n} student attempt${n === 1 ? "" : "s"} and their scores.` : ""}\n\nThis can't be undone.`)) return;
    setError(null);
    const res = await fetch(`/api/teacher/exams/${r.id}`, { method: "DELETE" });
    if (res.status === 401) return kick();
    if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? "Could not delete it.");
    setRows((cur) => cur?.filter((x) => x.id !== r.id) ?? null);
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || busy) return;
    setBusy(true);
    setError(null);
    const r = await fetch("/api/teacher/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, kind }),
    });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setError(j.error ?? "Could not create it.");
    router.push(`${base}/exams/${j.id}`);
  };

  if (!rows) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />;
  const shown = rows.filter((r) => filter === "all" || r.status === filter);

  return (
    <>
      <Card>
        <h2 className="text-[15px] font-semibold text-white">New quiz or exam</h2>
        <p className="mt-0.5 text-[12.5px] text-neutral-400">
          Start it as a draft, add questions (write your own or copy from the chapter question bank), choose the
          classes, then open it when you&rsquo;re ready.
        </p>
        <form onSubmit={create} className="mt-3 flex flex-wrap gap-2">
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200}
            placeholder="e.g. Chapter 2 quiz — Hardware" className={`${inputCls} min-w-[220px] flex-1`} />
          <select value={kind} onChange={(e) => setKind(e.target.value as "quiz" | "exam")}
            className="rounded-md border border-white/10 bg-black/40 px-3 py-2 text-[13px] text-white">
            <option value="quiz">Quiz</option>
            <option value="exam">Exam (timed, 60 min)</option>
          </select>
          <button disabled={busy || !title.trim()}
            className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/50 bg-violet-500/25 px-4 py-2 text-[13px] font-semibold text-violet-100 hover:bg-violet-500/35 disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Create
          </button>
        </form>
        {error && <p className="mt-2 text-[12.5px] text-rose-300">{error}</p>}
      </Card>

      <div className="flex flex-wrap gap-1.5">
        {(["all", "draft", "open", "closed"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`rounded-full border px-3 py-1 text-[12px] capitalize ${
              filter === f ? "border-violet-400/50 bg-violet-500/20 text-white" : "border-white/10 text-neutral-400 hover:text-white"
            }`}>
            {f} {f === "all" ? rows.length : rows.filter((r) => r.status === f).length}
          </button>
        ))}
      </div>

      <div className="grid gap-3">
        {shown.map((r) => (
          <Link key={r.id} href={`${base}/exams/${r.id}`}
            className="group rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-violet-400/40 hover:bg-white/[0.05]">
            <div className="flex flex-wrap items-center gap-2">
              <KindPill kind={r.kind} />
              <StatusPill status={r.status} />
              <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-white">{r.title}</span>
              <span className="text-[12px] text-violet-300 group-hover:text-violet-200">Manage →</span>
              <button type="button" aria-label={`Delete ${r.title}`} title="Delete"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); void remove(r); }}
                className="inline-flex items-center rounded-full border border-rose-400/30 p-1.5 text-rose-300 hover:bg-rose-500/15">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-neutral-400">
              <span>{r.question_count} questions · {r.max_score} pts</span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {r.classes.length === 0 ? <span className="text-amber-300">No classes yet</span> : r.classes.includes("*") ? "All students" : r.classes.join(", ")}
              </span>
              {r.time_limit_minutes && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{r.time_limit_minutes} min</span>}
              {(r.opens_at || r.closes_at) && <span>{r.opens_at ? `Opens ${fmtDate(r.opens_at)}` : ""}{r.opens_at && r.closes_at ? " · " : ""}{r.closes_at ? `Closes ${fmtDate(r.closes_at)}` : ""}</span>}
              <span>
                {r.submitted} submitted{r.in_progress ? ` · ${r.in_progress} in progress` : ""}
                {r.avg_score !== null ? ` · avg ${r.avg_score}/${r.max_score}` : ""}
              </span>
              {r.submitted > 0 && r.results_mode === "manual" && !r.results_released && <span className="text-amber-300">Results not released</span>}
            </div>
          </Link>
        ))}
        {shown.length === 0 && (
          <p className="py-6 text-center text-[13px] text-neutral-500">
            {rows.length === 0 ? "No quizzes or exams yet. Create the first one above." : "Nothing here."}
          </p>
        )}
      </div>
    </>
  );
}
