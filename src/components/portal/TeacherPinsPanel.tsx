"use client";

// Teacher → Students → PINs: one compact table (username + PIN) and bulk tools to
// set a PIN for many students at once, either the same PIN for everyone or a
// random PIN for each. PINs are stored hashed, so a PIN is only visible here
// right after it has been set; the table keeps it for this visit and can export it.
import { useMemo, useState } from "react";
import { Check, Copy, Dices, Download, KeyRound, Loader2 } from "lucide-react";
import { parseClass } from "@/lib/classes";
import { copyText } from "@/lib/clipboard";

export type PinRow = { id: string; student_id: string; first_name: string; last_name: string; class_section: string; has_pin: boolean };

const inputCls = "rounded-md border border-white/10 bg-black/30 px-3 py-1.5 text-[13px] text-white outline-none focus:border-brand-400/60";

const randomPin = () => String(100000 + Math.floor(Math.random() * 900000));

export function TeacherPinsPanel({ rows, onPinsSet }: { rows: PinRow[]; onPinsSet: (ids: string[]) => void }) {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [mode, setMode] = useState<"same" | "random">("same");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [known, setKnown] = useState<Map<string, string>>(new Map());
  const [copied, setCopied] = useState<string | null>(null);

  // Team order, then class, then ID: matches how the class is called out.
  const sorted = useMemo(
    () =>
      [...rows].sort(
        (a, b) =>
          (parseClass(a.class_section)?.team ?? 99) - (parseClass(b.class_section)?.team ?? 99) ||
          a.class_section.localeCompare(b.class_section) ||
          a.student_id.localeCompare(b.student_id, undefined, { numeric: true }),
      ),
    [rows],
  );
  const target = picked.size ? sorted.filter((r) => picked.has(r.id)) : sorted;
  const allPicked = sorted.length > 0 && sorted.every((r) => picked.has(r.id));

  const toggle = (id: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const apply = async () => {
    if (busy || !target.length) return;
    if (mode === "same" && !/^[A-Za-z0-9]{4,12}$/.test(pin)) return setMsg({ ok: false, text: "PIN must be 4–12 letters or digits." });
    const who = picked.size ? `${target.length} selected student${target.length === 1 ? "" : "s"}` : `all ${target.length} students shown`;
    const what = mode === "same" ? `the PIN ${pin}` : "a new random PIN each";
    if (!confirm(`Set ${what} for ${who}?\n\nTheir current PINs stop working straight away.`)) return;
    setBusy(true);
    setMsg(null);
    const r = await fetch("/api/teacher/students/pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, pin: mode === "same" ? pin : undefined, ids: target.map((t) => t.id) }),
    });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: j.error ?? "Could not set the PINs." });
    setKnown((k) => {
      const n = new Map(k);
      if (mode === "same") target.forEach((t) => n.set(t.id, pin));
      else (j.pins as { id: string; pin: string }[]).forEach((p) => n.set(p.id, p.pin));
      return n;
    });
    onPinsSet(target.map((t) => t.id));
    setMsg({
      ok: true,
      text:
        mode === "same"
          ? `${j.updated} students can now sign in with their Student ID and PIN ${pin}.`
          : `${j.updated} random PINs set. They're shown below only now. Download the list before you leave this page.`,
    });
  };

  const csv = () => {
    const lines = ["username,pin,first_name,last_name,class"].concat(
      sorted.filter((r) => known.has(r.id)).map((r) => [r.student_id, known.get(r.id), r.first_name, r.last_name, r.class_section].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")),
    );
    const url = URL.createObjectURL(new Blob([lines.join("\n") + "\n"], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "student-pins.csv" });
    a.click();
    URL.revokeObjectURL(url);
  };

  const copy = async (id: string, text: string) => {
    await copyText(text);
    setCopied(id);
    setTimeout(() => setCopied((c) => (c === id ? null : c)), 1200);
  };

  return (
    <>
      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 className="flex items-center gap-1.5 text-[14px] font-semibold text-white"><KeyRound className="h-4 w-4 text-brand-300" /> Set PINs</h2>
          <label className="flex items-center gap-1.5 text-[12.5px] text-neutral-200">
            <input type="radio" checked={mode === "same"} onChange={() => setMode("same")} /> Same PIN for everyone
          </label>
          <label className="flex items-center gap-1.5 text-[12.5px] text-neutral-200">
            <input type="radio" checked={mode === "random"} onChange={() => setMode("random")} /> Random PIN for each
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {mode === "same" && (
            <>
              <input value={pin} onChange={(e) => setPin(e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 12))} placeholder="PIN (4–12)"
                inputMode="text" autoComplete="off" className={`${inputCls} w-36 font-mono tracking-widest`} />
              <button onClick={() => setPin(randomPin())} title="Make one up" className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-[12px] text-neutral-200 hover:bg-white/10">
                <Dices className="h-3.5 w-3.5" /> Generate
              </button>
            </>
          )}
          <button onClick={apply} disabled={busy || !target.length || (mode === "same" && !pin)}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/60 bg-brand-500/30 px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-brand-500/45 disabled:opacity-50">
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Apply to {picked.size ? `${target.length} selected` : `all ${target.length} shown`}
          </button>
          {known.size > 0 && (
            <button onClick={csv} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[12px] text-neutral-200 hover:bg-white/10">
              <Download className="h-3.5 w-3.5" /> Download username + PIN CSV
            </button>
          )}
        </div>
        <p className="mt-2 text-[11.5px] text-neutral-500">
          Tick students to change only them; with none ticked it applies to everyone in the list (use search or the class filter to narrow it).
          {mode === "same" && " Everyone sharing a PIN means a student who knows a classmate's ID could sign in as them."}
        </p>
        {msg && <p className={`mt-2 text-[12.5px] ${msg.ok ? "text-emerald-300" : "text-rose-300"}`}>{msg.text}</p>}
      </section>

      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[520px] text-[12.5px]">
          <thead className="bg-white/[0.04] text-left text-[10.5px] uppercase tracking-widest text-neutral-500">
            <tr>
              <th className="w-8 px-2 py-1.5"><input type="checkbox" checked={allPicked} onChange={() => setPicked(allPicked ? new Set() : new Set(sorted.map((r) => r.id)))} aria-label="Select all shown" /></th>
              <th className="px-2 py-1.5">Username</th>
              <th className="px-2 py-1.5">Name</th>
              <th className="px-2 py-1.5">Class</th>
              <th className="px-2 py-1.5">PIN</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {sorted.map((r) => {
              const k = known.get(r.id);
              return (
                <tr key={r.id} className={picked.has(r.id) ? "bg-brand-500/10" : "bg-white/[0.01]"}>
                  <td className="px-2 py-1"><input type="checkbox" checked={picked.has(r.id)} onChange={() => toggle(r.id)} aria-label={`Select ${r.student_id}`} /></td>
                  <td className="px-2 py-1 font-mono text-white">{r.student_id}</td>
                  <td className="px-2 py-1 text-neutral-300">{r.first_name} {r.last_name}</td>
                  <td className="px-2 py-1 font-mono text-[11.5px] text-neutral-400">{r.class_section}</td>
                  <td className="px-2 py-1">
                    {k ? (
                      <button onClick={() => copy(r.id, k)} title="Copy" className="inline-flex items-center gap-1.5 font-mono font-bold tracking-widest text-emerald-300 hover:text-emerald-200">
                        {k} {copied === r.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3 opacity-50" />}
                      </button>
                    ) : r.has_pin ? (
                      <span className="font-mono text-neutral-500" title="Set, but stored hashed so it can't be shown">••••••</span>
                    ) : (
                      <span className="text-amber-300/80">not set</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-center text-neutral-500">No students match.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="text-[11.5px] text-neutral-500">
        PINs are stored scrambled, so an older PIN can&rsquo;t be shown here. Set a new one to see and share it. A PIN set here is visible only until you leave this page.
      </p>
    </>
  );
}
