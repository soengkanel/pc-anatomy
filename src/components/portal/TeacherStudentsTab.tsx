"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { useKickOut } from "./PortalShell";
import { TeacherPinsPanel } from "./TeacherPinsPanel";
import { StudentsReport } from "./StudentsReport";
import { ResetPinDialog } from "./ResetPinDialog";
import { useHash } from "@/lib/use-hash";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Copy, Download, Eye, FileText, LayoutGrid, Link2, List, KeyRound, Loader2, Trash2, UserMinus, UserPlus } from "lucide-react";
import { formatPhone } from "@/lib/phone";
import { SHIFTS, TEAMS, classCode, describeClass, isClassCode, parseClass } from "@/lib/classes";

type S = {
  id: string; student_id: string; first_name: string; last_name: string; class_section: string;
  has_pin: boolean; has_photo?: boolean; photo_v?: number | null; quiz_pts: number; quiz_max: number; submissions: number;
  last_activity: string | null; dropped_at: string | null; pin_reset_requested_at?: string | null;
};

export function TeacherStudentsTab() {
  const onUnauthorized = useKickOut();
  const [rows, setRows] = useState<S[] | null>(null);
  const [q, setQ] = useState("");
  const [cls, setCls] = useState("");
  const [status, setStatus] = useState<"active" | "dropped" | "all">("active");
  const [msg, setMsg] = useState<string | null>(null);
  const [report, setReport] = useState(false);
  const [pinFor, setPinFor] = useState<S | null>(null);
  const [onlyAsks, setOnlyAsks] = useState(false);
  const [layout, setLayoutState] = useState<"list" | "grid">("list");
  useEffect(() => {
    const t = setTimeout(() => { if (localStorage.getItem("idic_students_layout") === "grid") setLayoutState("grid"); }, 0);
    return () => clearTimeout(t);
  }, []);
  const setLayout = (l: "list" | "grid") => { setLayoutState(l); localStorage.setItem("idic_students_layout", l); };
  const [copied, setCopied] = useState<string | null>(null);
  const copyLink = (hash: string) => {
    const url = `${window.location.origin}/#${hash}`;
    void navigator.clipboard?.writeText(url);
    setCopied(hash);
    setTimeout(() => setCopied((c) => (c === hash ? null : c)), 1800);
  };
  const [view, setView] = useHash(["students", "pins"] as const, "students"); // #students · #pins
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
      (!onlyAsks || !!r.pin_reset_requested_at) &&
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
      setRows((cur) => cur?.map((x) => (x.id === s.id ? { ...x, has_pin: false, pin_reset_requested_at: null } : x)) ?? null);
      setMsg(`PIN reset for ${s.student_id}. Ask them to register again with the same ID.`);
    } else setMsg((await r.json().catch(() => ({}))).error ?? "Reset failed.");
  };

  const askCount = (rows ?? []).filter((r) => r.pin_reset_requested_at && !r.dropped_at).length;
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

  const classSelect = (s: S) => (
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
  );

  const avatar = (s: S, cls: string) => (
    <span className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-white/10 font-bold text-violet-200 ${cls}`}>
      {s.has_photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- private, authenticated image
        <img src={`/api/teacher/students/${s.id}/photo?v=${s.photo_v ?? 0}`} alt="" className="h-full w-full object-cover" loading="lazy" />
      ) : (s.first_name[0] ?? "?").toUpperCase()}
    </span>
  );

  const actions = (s: S) => (
    <>
    <button onClick={() => viewAs(s)} title="View the student portal as this student (read-only)"
      className="mr-1.5 inline-flex items-center gap-1 rounded-full border border-violet-400/40 bg-violet-500/15 px-2.5 py-1 text-[11.5px] text-violet-100 hover:bg-violet-500/25">
      <Eye className="h-3 w-3" /> View as
    </button>
    <button onClick={() => setPinFor(s)} title="Set a new PIN for this student"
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
    </>
  );

  const badges = (s: S) => (
    <>
      {s.dropped_at && <span className="rounded bg-rose-400/15 px-1.5 py-0.5 text-[10.5px] text-rose-300">Dropped out</span>}
      {s.pin_reset_requested_at && <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10.5px] font-semibold text-amber-200">Asked for PIN reset</span>}
      {!s.has_pin && <span className="rounded bg-amber-400/15 px-1.5 py-0.5 text-[10.5px] text-amber-300">PIN reset</span>}
    </>
  );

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
        <div role="group" aria-label="Layout" className="inline-flex rounded-full border border-white/15 p-0.5">
          {([["list", List, "List view"], ["grid", LayoutGrid, "Grid view"]] as const).map(([l, Icon, label]) => (
            <button key={l} onClick={() => setLayout(l)} aria-pressed={layout === l} title={label}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] ${layout === l ? "bg-violet-500/30 text-white" : "text-neutral-400 hover:text-white"}`}>
              <Icon className="h-3.5 w-3.5" /> <span className="hidden sm:inline">{label.split(" ")[0]}</span>
            </button>
          ))}
        </div>
        <button onClick={() => setReport(true)} disabled={shown.length === 0}
          className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/50 bg-violet-500/20 px-3 py-2 text-[12px] font-medium text-violet-100 hover:bg-violet-500/30 disabled:opacity-50">
          <FileText className="h-3.5 w-3.5" /> Export PDF
        </button>
      </div>
      {pinFor && (
        <ResetPinDialog
          student={pinFor}
          onClose={() => setPinFor(null)}
          onDone={() => {
            setRows((cur) => cur?.map((x) => (x.id === pinFor.id ? { ...x, has_pin: true, pin_reset_requested_at: null } : x)) ?? null);
            setMsg(`New PIN set for ${pinFor.first_name} ${pinFor.last_name}.`);
          }}
          onClearInstead={() => { const t = pinFor; setPinFor(null); void reset(t); }}
        />
      )}
      {report && (
        <StudentsReport
          students={shown}
          fileParts={[cls || "All_classes", status === "dropped" ? "Dropped_out" : status === "all" ? "Everyone" : ""]}
          filterLabel={`${status === "active" ? "Active students" : status === "dropped" ? "Dropped out" : "All students"} · ${cls || "All classes"}${q ? ` · “${q}”` : ""}`}
          onClose={() => setReport(false)}
        />
      )}
      <div className="flex flex-wrap items-center gap-2 text-[12px] text-neutral-400">
        <span className="inline-flex items-center gap-1.5"><Link2 className="h-3.5 w-3.5" /> Links for students:</span>
        {([["signin", "Sign in"], ["register", "Create account"], ["forgot", "Forgot PIN"]] as const).map(([h, label]) => (
          <button key={h} onClick={() => copyLink(h)} title={`Copy the link to “${label}”`}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-neutral-200 hover:bg-white/10">
            {copied === h ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />} {copied === h ? "Copied" : label}
          </button>
        ))}
      </div>
      {(askCount > 0 || onlyAsks) && (
        <button onClick={() => { setOnlyAsks((v) => !v); setStatus("all"); }}
          className={`flex w-full items-center gap-2 rounded-xl border px-4 py-3 text-left text-[13px] ${onlyAsks ? "border-amber-400/60 bg-amber-400/20 text-amber-100" : "border-amber-400/40 bg-amber-400/10 text-amber-200 hover:bg-amber-400/15"}`}>
          <KeyRound className="h-4 w-4 shrink-0" />
          <span className="flex-1"><b>{askCount}</b> student{askCount === 1 ? " has" : "s have"} asked for a PIN reset.</span>
          <span className="font-semibold underline underline-offset-2">{onlyAsks ? "Show everyone" : "Show them"}</span>
        </button>
      )}
      {msg && <p className="rounded-md border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-[12.5px] text-emerald-200">{msg}</p>}
      {/* Always mounted (just hidden) so PINs set this visit survive switching views. */}
      <div className={view === "pins" ? "space-y-5" : "hidden"}>
        <TeacherPinsPanel rows={shown} onPinsSet={(ids) => setRows((cur) => cur?.map((x) => (ids.includes(x.id) ? { ...x, has_pin: true } : x)) ?? null)} />
      </div>
      {layout === "grid" && (
        <div className={`space-y-5 ${view === "pins" ? "hidden" : ""}`}>
          {groups.map((g) => (
            <section key={g.team}>
              <button onClick={() => toggleTeam(g.team)} className="mb-2 flex w-full items-center gap-2 rounded-lg bg-violet-500/10 px-3 py-2 text-left">
                <ChevronDown className={`h-4 w-4 text-violet-300 transition-transform ${collapsed.has(g.team) ? "-rotate-90" : ""}`} />
                <span className="text-[13px] font-semibold text-white">{g.team ? `Team ${g.team}` : "No team yet"}</span>
                <span className="text-[12px] text-neutral-400">
                  {g.items.length} student{g.items.length === 1 ? "" : "s"}
                  {g.team > 0 && " · " + SHIFTS.map((sh) => `S${sh.n}: ${g.items.filter((x) => x.class_section === classCode(g.team, sh.n)).length}`).join("  ")}
                </span>
              </button>
              {!collapsed.has(g.team) && (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,350px),1fr))] gap-3">
                  {g.items.map((s) => (
                    <article key={s.id} className={`relative overflow-hidden rounded-2xl border border-white/15 bg-[#10131c] shadow-lg shadow-black/30 ${s.dropped_at ? "opacity-60 grayscale-[40%]" : ""}`}>
                      {/* ID card header */}
                      <header className="flex items-center gap-2.5 bg-gradient-to-r from-[#3b2a8c] to-[#6d4fd6] px-4 py-2.5">
                        {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
                        <img src="/idic-logo.jpg" alt="" className="h-8 w-8 rounded-full border border-white/40 object-cover" />
                        <div className="min-w-0 flex-1 leading-tight">
                          <div className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/70">IDIC</div>
                          <div className="truncate text-[12px] font-bold uppercase tracking-wider text-white">Student ID card</div>
                        </div>
                        <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-[11px] font-bold text-white">{s.class_section}</span>
                      </header>

                      {/* Photo + details */}
                      <div className="flex gap-4 p-4">
                        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border-2 border-white/20 bg-white/[0.06]">
                          <span className="grid h-full w-full place-items-center bg-gradient-to-b from-white/[0.06] to-white/[0.02]">
                            <span className="text-5xl font-bold text-violet-300/80">{(s.first_name[0] ?? "?").toUpperCase()}</span>
                          </span>
                          {s.has_photo && (
                            // eslint-disable-next-line @next/next/no-img-element -- private, authenticated image; falls back to the initial if it can't load
                            <img src={`/api/teacher/students/${s.id}/photo?v=${s.photo_v ?? 0}`} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }}
                              className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] uppercase tracking-widest text-neutral-500">Name</div>
                          <div className="truncate text-[17px] font-bold leading-tight text-white">{s.first_name}</div>
                          <div className="truncate text-[15px] font-semibold leading-tight text-neutral-300">{s.last_name}</div>
                          <div className="mt-2 text-[10px] uppercase tracking-widest text-neutral-500">ID (mobile)</div>
                          <div className="font-mono text-[13px] text-neutral-100">{formatPhone(s.student_id)}</div>
                          <div className="mt-2 text-[11.5px] text-neutral-400">{describeClass(s.class_section) ?? "Class not set"}</div>
                        </div>
                      </div>

                      {/* Badges + barcode */}
                      <div className="px-4 pb-3">
                        <div className="flex min-h-[20px] flex-wrap gap-1">{badges(s)}</div>
                        <div className="mt-2 flex h-6 items-stretch gap-[2px] overflow-hidden opacity-70" aria-hidden="true">
                          {`${s.student_id}${s.student_id}`.split("").map((ch, i) => (
                            <span key={i} className="bg-white" style={{ width: `${(Number(ch) % 3) + 1}px`, marginRight: `${(Number(ch) % 2) + 1}px` }} />
                          ))}
                        </div>
                      </div>

                      {/* Management strip */}
                      <div className="space-y-2.5 border-t border-dashed border-white/15 bg-white/[0.03] px-4 py-3">
                        {classSelect(s)}
                        <dl className="grid grid-cols-3 gap-2 text-center">
                          <div className="rounded-lg bg-black/25 px-2 py-1"><dt className="text-[9.5px] uppercase tracking-wider text-neutral-500">Quiz</dt><dd className="font-mono text-[12.5px] text-violet-200">{s.quiz_pts}<span className="text-neutral-500">/{s.quiz_max}</span></dd></div>
                          <div className="rounded-lg bg-black/25 px-2 py-1"><dt className="text-[9.5px] uppercase tracking-wider text-neutral-500">Subs</dt><dd className="text-[12.5px] text-neutral-200">{s.submissions}</dd></div>
                          <div className="rounded-lg bg-black/25 px-2 py-1"><dt className="text-[9.5px] uppercase tracking-wider text-neutral-500">Active</dt><dd className="text-[11.5px] text-neutral-300">{s.last_activity ? new Date(s.last_activity).toLocaleDateString() : "—"}</dd></div>
                        </dl>
                        <div className="flex flex-wrap gap-1.5 [&>button]:!m-0">{actions(s)}</div>
                      </div>
                      {s.dropped_at && (
                        <span className="pointer-events-none absolute right-[-34px] top-[58px] rotate-[35deg] bg-rose-600/90 px-10 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white">Dropped out</span>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          ))}
          {shown.length === 0 && <p className="py-8 text-center text-[13px] text-neutral-500">No students match.</p>}
        </div>
      )}
      <div className={`overflow-x-auto rounded-2xl border border-white/10 ${view === "pins" || layout === "grid" ? "hidden" : ""}`}>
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
                  {avatar(s, "mr-2 h-6 w-6 align-middle text-[10px]")}
                  {s.first_name} {s.last_name}
                  <span className="ml-2 font-mono text-[11.5px] text-neutral-500">{s.student_id}</span>
                  {s.dropped_at && <span className="ml-2 rounded bg-rose-400/15 px-1.5 py-0.5 text-[10.5px] text-rose-300">Dropped out</span>}
                  {s.pin_reset_requested_at && <span className="ml-2 rounded bg-amber-400/20 px-1.5 py-0.5 text-[10.5px] font-semibold text-amber-200">Asked for PIN reset</span>}
                  {!s.has_pin && <span className="ml-2 rounded bg-amber-400/15 px-1.5 py-0.5 text-[10.5px] text-amber-300">PIN reset</span>}
                </td>
                <td className="px-3 py-2">
                  {classSelect(s)}
                </td>
                <td className="px-3 py-2 text-right font-mono text-violet-200">{s.quiz_pts}<span className="text-neutral-500">/{s.quiz_max}</span></td>
                <td className="px-3 py-2 text-right text-neutral-300">{s.submissions}</td>
                <td className="px-3 py-2 text-[12px] text-neutral-500">{s.last_activity ? new Date(s.last_activity).toLocaleDateString() : "—"}</td>
                <td className="whitespace-nowrap px-3 py-2 text-right">
                  {actions(s)}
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
