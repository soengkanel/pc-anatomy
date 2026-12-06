"use client";

// Small shared bits for the teacher and student exam screens.

export type ExamStatus = "draft" | "open" | "closed";

export const STATUS_STYLE: Record<ExamStatus, string> = {
  draft: "border-white/15 bg-white/[0.06] text-neutral-300",
  open: "border-emerald-400/40 bg-emerald-400/15 text-emerald-200",
  closed: "border-rose-400/40 bg-rose-400/10 text-rose-200",
};

export const STATUS_LABEL: Record<ExamStatus, string> = { draft: "Draft", open: "Open", closed: "Closed" };

export function StatusPill({ status }: { status: ExamStatus }) {
  return (
    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function KindPill({ kind }: { kind: "quiz" | "exam" }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-widest ${
        kind === "exam" ? "bg-amber-400/15 text-amber-300" : "bg-sky-400/15 text-sky-300"
      }`}
    >
      {kind}
    </span>
  );
}

export const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "—";

/** ISO → value for <input type="datetime-local"> (local time). */
export function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** <input type="datetime-local"> value → ISO (or null when empty). */
export const fromLocalInput = (v: string): string | null => (v ? new Date(v).toISOString() : null);

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 ${className}`}>{children}</section>;
}

export const inputCls =
  "w-full rounded-md border border-white/10 bg-black/30 px-3 py-2 text-[13px] text-white outline-none focus:border-violet-400/60";
