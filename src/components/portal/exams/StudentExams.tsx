"use client";

// Student portal → Exams: the quizzes and exams my teacher handed out to my class.
import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Loader2 } from "lucide-react";
import { KindPill, fmtDate } from "./examUi";

type Item = {
  id: string; kind: "quiz" | "exam"; title: string; status: "open" | "closed";
  opensAt: string | null; closesAt: string | null; timeLimitMinutes: number | null; maxAttempts: number;
  questionCount: number; used: number; inProgress: boolean; submitted: number;
  best: number | null; maxScore: number; resultsPending: boolean; blocker: string | null;
};

export function StudentExams() {
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/student/exams", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => alive && setItems(j.exams ?? []))
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, []);

  if (!items) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />;

  return (
    <>
      <h1 className="text-xl font-bold text-white">Quizzes &amp; exams</h1>
      <div className="grid gap-3">
        {items.map((x) => {
          const can = x.inProgress || !x.blocker;
          return (
            <Link key={x.id} href={`/student/exams/${x.id}`}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-violet-400/40 hover:bg-white/[0.05]">
              <div className="flex items-center gap-2">
                <KindPill kind={x.kind} />
                <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-white">{x.title}</span>
                <span className={`shrink-0 text-[12px] font-semibold ${can ? "text-emerald-300" : "text-neutral-500"}`}>
                  {x.inProgress ? "Resume →" : can ? (x.used ? "Retake →" : "Start →") : x.submitted ? "Done" : x.status === "closed" ? "Closed" : "Not available"}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-neutral-400">
                <span>{x.questionCount} questions · {x.maxScore} pts</span>
                {x.timeLimitMinutes && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{x.timeLimitMinutes} min</span>}
                {x.closesAt && x.status === "open" && <span>Due {fmtDate(x.closesAt)}</span>}
                {x.opensAt && new Date(x.opensAt) > new Date() && <span>Opens {fmtDate(x.opensAt)}</span>}
                {x.best !== null && <span className="font-semibold text-violet-200">Score {x.best}/{x.maxScore}</span>}
                {x.resultsPending && <span className="text-amber-300">Handed in · score coming from your teacher</span>}
                {!can && !x.submitted && x.blocker && <span className="text-neutral-500">{x.blocker}</span>}
              </div>
            </Link>
          );
        })}
        {items.length === 0 && <p className="py-6 text-center text-[13px] text-neutral-500">Nothing has been handed out to your class yet.</p>}
      </div>
    </>
  );
}
