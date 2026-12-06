"use client";

// Teacher → Students → Reset PIN for one student: set a new PIN right away (a random 6-digit one
// is suggested), then read it to the student. PINs are stored hashed, so this is the only time it's visible.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, KeyRound, Loader2, RefreshCw, X } from "lucide-react";
import { formatPhone } from "@/lib/phone";
import { copyText } from "@/lib/clipboard";

const randomPin = () => String(100000 + Math.floor(Math.random() * 900000));

export function ResetPinDialog({
  student,
  onDone,
  onClearInstead,
  onClose,
}: {
  student: { id: string; student_id: string; first_name: string; last_name: string };
  onDone: () => void;
  /** Fall back to the old reset: clear the PIN so the student registers again. */
  onClearInstead: () => void;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [pin, setPin] = useState(randomPin);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- portal needs the browser
    setMounted(true);
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  const valid = /^[A-Za-z0-9]{4,12}$/.test(pin);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    const r = await fetch("/api/teacher/students/pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "same", pin, ids: [student.id] }),
    });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setError(j.error ?? "Could not set the PIN.");
    setSaved(pin);
    onDone();
  };

  if (!mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-[300] grid place-items-end bg-black/70 p-0 backdrop-blur-sm sm:place-items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Reset PIN" onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-2xl border border-white/10 bg-[#0d111a] p-5 shadow-2xl sm:rounded-2xl">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-500/20 text-brand-200"><KeyRound className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[16px] font-semibold text-white">{saved ? "PIN is set" : "Reset PIN"}</h2>
            <p className="truncate text-[13px] text-neutral-400">
              {student.first_name} {student.last_name} · <span className="font-mono">{formatPhone(student.student_id)}</span>
            </p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
        </div>

        {saved ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-center">
              <div className="text-[12px] uppercase tracking-widest text-emerald-300">New PIN</div>
              <div className="mt-1 font-mono text-3xl font-bold tracking-[0.25em] text-white">{saved}</div>
            </div>
            <p className="text-[13px] text-neutral-400">
              Tell {student.first_name} now: it&rsquo;s stored scrambled, so you won&rsquo;t be able to see it again. They can change it themselves in their Profile.
            </p>
            <div className="flex gap-2">
              <button onClick={() => { void copyText(saved); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 text-[14px] text-neutral-200 hover:bg-white/10">
                {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />} {copied ? "Copied" : "Copy PIN"}
              </button>
              <button onClick={onClose} className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-brand-400/60 bg-brand-500/40 text-[14px] font-semibold text-white hover:bg-brand-500/55">Done</button>
            </div>
          </div>
        ) : (
          <form onSubmit={save} className="mt-4 space-y-4">
            <label className="block text-[13px] font-medium text-neutral-300">New PIN
              <span className="mt-1.5 flex gap-2">
                <input value={pin} onChange={(e) => setPin(e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 12))} autoFocus
                  inputMode="text" autoComplete="off" spellCheck={false}
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-4 py-3 font-mono text-lg tracking-widest text-white outline-none focus:border-brand-400/70" />
                <button type="button" onClick={() => setPin(randomPin())} title="Make a new random PIN" aria-label="Make a new random PIN"
                  className="grid w-12 place-items-center rounded-xl border border-white/15 text-neutral-300 hover:bg-white/10"><RefreshCw className="h-4 w-4" /></button>
              </span>
              <span className={`mt-1.5 block text-[12px] ${valid ? "text-neutral-500" : "text-rose-300"}`}>4–12 letters or digits. The signed-in student isn&rsquo;t logged out.</span>
            </label>
            {error && <p role="alert" className="rounded-lg border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-[13px] text-rose-200">{error}</p>}
            <button disabled={!valid || busy}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-brand-400/60 bg-brand-500/40 text-[15px] font-semibold text-white hover:bg-brand-500/55 disabled:opacity-50">
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <KeyRound className="h-5 w-5" />} Set this PIN
            </button>
            <button type="button" onClick={onClearInstead} className="block w-full text-center text-[12.5px] text-neutral-400 underline-offset-2 hover:text-white hover:underline">
              Or clear their PIN so they register again
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
