"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { useKickOut } from "./PortalShell";
import { TeacherPinsPanel } from "./TeacherPinsPanel";
import { StudentsReport } from "./StudentsReport";
import { useRouter } from "next/navigation";
import { ChevronDown, Download, Eye, FileText, KeyRound, Loader2, Trash2, UserMinus, UserPlus } from "lucide-react";
import { SHIFTS, TEAMS, classCode, describeClass, isClassCode, parseClass } from "@/lib/classes";

type S = {
  id: string; student_id: string; first_name: string; last_name: string; class_section: string;
  has_pin: boolean; has_photo?: boolean; photo_v?: number | null; quiz_pts: number; quiz_max: number; submissions: number;
  last_activity: string | null; dropped_at: string | null;
};

export function TeacherStudentsTab() {
  const onUnauthorized = useKickOut();
  const [rows, setRows] = useState<S[] | null>(null);
  const [q, setQ] = useState("");
  const [cls, setCls] = useState("");
  const [status, setStatus] = useState<"active" | "dropped" | "all">("active");
  const [msg, setMsg] = useState<string | null>(null);
  const [report, setReport] = useState(false);
  const [view, setView] = useState<"students" | "pins">("students");
  const router = useRouter();

  useEffect(() => {
    let alive = true;
    fetch("/api/teacher/students", { cache: "no-store" }).then(async (r) => {
      if (r.status === 401) return onUnauthorized();
      const j = await r.json();
      if (alive) setRows(j.students ?? []);
    });
    return () => {
      alive = false;
    };
  }, [onUnauthorized]);

  const classes = useMemo(() => [...new Set((rows ?? []).map((r) => r.class_section))].sort(), [rows]);
  const shown = (rows ?? []).filter(
    (r) =>
      (status === "all" || (status === "dropped") === !!r.dropped_at) &&
      (!cls || r.class_section === cls) &&
      (!q || `${r.student_id} ${r.first_name} ${r.last_name}`.toLowerCase().includes(q.toLowerCase())),
  );

  // Group by team (T1-S2 → Team 1); anything that isn't a team/shift code goes last.
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  const groups = useMemo(() => {
    const by = new Map<number, S[]>();
    for (const r of shown) {
      const t = parseClass(r.class_section)?.team ?? 0;
      by.set(t, [...(by.get(t) ?? []), r]);
    }
    return [...by.entries()]
      .sort(([a], [b]) => (a || 99) - (b || 99))
      .map(([team, items]) => ({
        team,
        items: items.sort(
          (x, y) =>
            x.class_section.localeCompare(y.class_section) ||
            x.last_name.localeCompare(y.last_name) ||
            x.first_name.localeCompare(y.first_name),
        ),
      }));
  }, [shown]);
  const toggleTeam = (t: number) =>
    setCollapsed((c) => {
      const n = new Set(c);
      if (n.has(t)) n.delete(t);
      else n.add(t);
      return n;
    });

  const reset = async (s: S) => {
    if (!confirm(`Reset the PIN for ${s.first_name} ${s.last_name} (${s.student_id})?\n\nThey will re-register with the same mobile number and choose a new PIN. Their scores are kept.`)) return;
    const r = await fetch(`/api/teacher/students/${s.id}`, { method: "POST" });
    if (r.ok) {
      setRows((cur) => cur?.map((x) => (x.id === s.id ? { ...x, has_pin: false } : x)) ?? null);
      setMsg(`PIN reset for ${s.student_id}. Ask them to register again with the same ID.`);
    } else setMsg((await r.json().catch(() => ({}))).error ?? "Reset failed.");
  };

  const droppedCount = (rows ?? []).filter((r) => r.dropped_at).length;

  const dropOut = async (s: S, dropped: boolean) => {
    if (dropped && !confirm(`Mark ${s.first_name} ${s.last_name} (${s.student_id}) as dropped out?\n\nThey can no longer sign in and won't appear in exam rosters. Their scores and history are kept, and you can reinstate them any time.`)) return;
    setMsg(null);
    const r = await fetch(`/api/teacher/students/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dropped }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return setMsg(j.error ?? "Could not update the student.");
    setRows((cur) => cur?.map((x) => (x.id === s.id ? { ...x, dropped_at: j.droppedAt } : x)) ?? null);
    setMsg(dropped ? `${s.first_name} ${s.last_name} is marked as dropped out.` : `${s.first_name} ${s.last_name} is active again.`);
  };

  const remove = async (s: S) => {
    const typed = prompt(
      `PERMANENTLY delete ${s.first_name} ${s.last_name}?\n\nThis erases their account, ${s.submissions} submission(s), exam attempts and photo. It cannot be undone. (To keep their history, use Drop out instead.)\n\nType their mobile number to confirm: ${s.student_id}`,
    );
    if (typed === null) return;
    setMsg(null);
    const r = await fetch(`/api/teacher/students/${s.id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: typed.trim() }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return setMsg(j.error ?? "Could not delete the student.");
    setRows((cur) => cur?.filter((x) => x.id !== s.id) ?? null);
    setMsg(`${s.first_name} ${s.last_name} was deleted.`);
  };

  const setClass = async (s: S, value: string) => {
    setMsg(null);
    const r = await fetch(`/api/teacher/students/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classSection: value }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) {
      setRows((cur) => cur?.map((x) => (x.id === s.id ? { ...x, class_section: j.classSection } : x)) ?? null);
      setMsg(`${s.first_name} ${s.last_name} is now in ${j.classSection}.`);
    } else setMsg(j.error ?? "Could not change the class.");
  };

  const viewAs = async (s: S) => {
    setMsg(null);
    const r = await fetch(`/api/teacher/students/${s.id}/view-as`, { method: "POST" });
    const j = await r.json().catch(() => ({}));
    if (r.ok) router.push(j.redirect ?? "/student");
    else setMsg(j.error ?? "Could not open the student view.");
  };

  if (!rows) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-neutral-400" />;

  return (
    <>
      <div className="flex gap-1.5">
        {([["students", "Students"], ["pins", "Usernames & PINs"]] as const).map(([v, label]) => (
          <button key={v} onClick={() => setView(v)}
            className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium ${view === v ? "border-violet-400/50 bg-violet-500/20 text-white" : "border-white/10 text-neutral-400 hover:text-white"}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or ID…"
          className="min-w-[180px] flex-1 rounded-md border border-white/10 bg-black/30 px-3 py-2 text-[13px] text-white outline-none focus:border-violet-400/60" />
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Show"
          className="rounded-md border border-white/10 bg-black/40 px-3 py-2 text-[13px] text-white">
          <option value="active">Active</option>
          <option value="dropped">Dropped out{droppedCount ? ` (${droppedCount})` : ""}</option>
          <option value="all">Everyone</option>
        </select>
        <select value={cls} onChange={(e) => setCls(e.target.value)}
          className="rounded-md border border-white/10 bg-black/40 px-3 py-2 text-[13px] text-white">
          <option value="">All classes</option>
          {classes.map((c) => <option key={c}>{c}</option>)}
        </select>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- file download, not page navigation */}
        <a href="/api/teacher/export?type=scores"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-[12px] text-neutral-200 hover:bg-white/10">
          <Download className="h-3.5 w-3.5" /> Scores CSV
        </a>
        <button onClick={() => setReport(true)} disabled={shown.length === 0}
          className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/50 bg-violet-500/20 px-3 py-2 text-[12px] font-medium text-violet-100 hover:bg-violet-500/30 disabled:opacity-50">
          <FileText className="h-3.5 w-3.5" /> Export PDF
        </button>
      </div>
      {report && (
        <StudentsReport
          students={shown}
          filterLabel={`${status === "active" ? "Active students" : status === "dropped" ? "Dropped out" : "All students"} · ${cls || "All classes"}${q ? ` · “${q}”` : ""}`}
          onClose={() => setReport(false)}
        />
      )}
      {msg && <p className="rounded-md border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-[12.5px] text-emerald-200">{msg}</p>}
      {/* Always mounted (just hidden) so PINs set this visit survive switching views. */}
      <div className={view === "pins" ? "space-y-5" : "hidden"}>
        <TeacherPinsPanel rows={shown} onPinsSet={(ids) => setRows((cur) => cur?.map((x) => (ids.includes(x.id) ? { ...x, has_pin: true } : x)) ?? null)} />
      </div>
      <div className={`overflow-x-auto rounded-2xl border border-white/10 ${view === "pins" ? "hidden" : ""}`}>
        <table className="w-full min-w-[640px] text-[13px]">
          <thead className="bg-white/[0.04] text-left text-[11px] uppercase tracking-widest text-neutral-500">
            <tr>
              <th className="px-3 py-2.5">Student</th><th className="px-3 py-2.5">Class</th>
              <th className="px-3 py-2.5 text-right">Quiz</th>
              <th className="px-3 py-2.5 text-right">Subs</th><th className="px-3 py-2.5">Last active</th>
              <th className="px-3 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {groups.map((g) => (
              <Fragment key={g.team}>
                <tr className="bg-violet-500/10">
                  <td colSpan={7} className="px-3 py-2">
                    <button onClick={() => toggleTeam(g.team)} className="flex w-full items-center gap-2 text-left">
                      <ChevronDown className={`h-4 w-4 text-violet-300 transition-transform ${collapsed.has(g.team) ? "-rotate-90" : ""}`} />
                      <span className="text-[13px] font-semibold text-white">{g.team ? `Team ${g.team}` : "No team yet"}</span>
                      <span className="text-[12px] text-neutral-400">
                        {g.items.length} student{g.items.length === 1 ? "" : "s"}
                        {g.team > 0 && " · " + SHIFTS.map((sh) => `S${sh.n}: ${g.items.filter((x) => x.class_section === classCode(g.team, sh.n)).length}`).join("  ")}
                      </span>
                    </button>
                  </td>
                </tr>
                {!collapsed.has(g.team) && g.items.map((s) => (
              <tr key={s.id} className="bg-white/[0.015]">
                <td className="px-3 py-2 text-white">
                  <span className="mr-2 inline-grid h-6 w-6 place-items-center overflow-hidden rounded-full bg-white/10 align-middle text-[10px] font-bold text-violet-200">
                    {s.has_photo ? (
                      // eslint-disable-next-line @next/next/no-img-element -- private, authenticated image
                      <img src={`/api/teacher/students/${s.id}/photo?v=${s.photo_v ?? 0}`} alt="" className="h-full w-full object-cover" loading="lazy" />
                    ) : (s.first_name[0] ?? "?").toUpperCase()}
                  </span>
                  {s.first_name} {s.last_name}
                  <span className="ml-2 font-mono text-[11.5px] text-neutral-500">{s.student_id}</span>
                  {s.dropped_at && <span className="ml-2 rounded bg-rose-400/15 px-1.5 py-0.5 text-[10.5px] text-rose-300">Dropped out</span>}
                  {!s.has_pin && <span className="ml-2 rounded bg-amber-400/15 px-1.5 py-0.5 text-[10.5px] text-amber-300">PIN reset</span>}
                </td>
                <td className="px-3 py-2">
                  <select
                    value={isClassCode(s.class_section) ? s.class_section : ""}
                    onChange={(e) => setClass(s, e.target.value)}
                    title={describeClass(s.class_section) ?? "Not a team/shift class yet — pick one"}
                    aria-label={`Class for ${s.first_name} ${s.last_name}`}
                    className={`rounded-md border bg-black/40 px-2 py-1 font-mono text-[12px] outline-none focus:border-violet-400/60 ${
                      isClassCode(s.class_section) ? "border-white/10 text-neutral-200" : "border-amber-400/50 text-amber-200"
                    }`}
                  >
                    {!isClassCode(s.class_section) && (
                      <option value="" disabled>
                        {s.class_section || "—"} · set class
                      </option>
                    )}
                    {isClassCode(s.class_section) && !(parseClass(s.class_section)!.team <= TEAMS.length) && (
                      <option value={s.class_section}>{s.class_section} · older team</option>
                    )}
                    {TEAMS.map((t) => (
                      <optgroup key={t} label={`Team ${t}`}>
                        {SHIFTS.map((sh) => (
                          <option key={sh.n} value={classCode(t, sh.n)}>
                            {classCode(t, sh.n)} · {sh.short} {sh.time}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2 text-right font-mono text-violet-200">{s.quiz_pts}<span className="text-neutral-500">/{s.quiz_max}</span></td>
                <td className="px-3 py-2 text-right text-neutral-300">{s.submissions}</td>
                <td className="px-3 py-2 text-[12px] text-neutral-500">{s.last_activity ? new Date(s.last_activity).toLocaleDateString() : "—"}</td>
                <td className="whitespace-nowrap px-3 py-2 text-right">
                  <button onClick={() => viewAs(s)} title="View the student portal as this student (read-only)"
                    className="mr-1.5 inline-flex items-center gap-1 rounded-full border border-violet-400/40 bg-violet-500/15 px-2.5 py-1 text-[11.5px] text-violet-100 hover:bg-violet-500/25">
                    <Eye className="h-3 w-3" /> View as
                  </button>
                  <button onClick={() => reset(s)} title="Reset PIN"
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11.5px] text-neutral-300 hover:bg-white/10">
                    <KeyRound className="h-3 w-3" /> Reset PIN
                  </button>
                  <button onClick={() => dropOut(s, !s.dropped_at)} title={s.dropped_at ? "Let this student sign in again" : "Drop out: block sign-in, keep their history"}
                    className="ml-1.5 inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11.5px] text-neutral-300 hover:bg-white/10">
                    {s.dropped_at ? <><UserPlus className="h-3 w-3" /> Reinstate</> : <><UserMinus className="h-3 w-3" /> Drop out</>}
                  </button>
                  <button onClick={() => remove(s)} title="Delete this student permanently" aria-label={`Delete ${s.first_name} ${s.last_name}`}
                    className="ml-1.5 inline-flex items-center rounded-full border border-rose-400/30 p-1.5 text-rose-300 hover:bg-rose-500/15">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </td>
              </tr>
                ))}
              </Fragment>
            ))}
            {shown.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-neutral-500">No students match.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className={`text-[12px] text-neutral-500 ${view === "pins" ? "hidden" : ""}`}>{shown.length} of {rows.length} students</p>
    </>
  );
}
